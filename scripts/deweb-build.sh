#!/usr/bin/env bash
# Build a fully static copy of the app for TapeOut DeWEB (served from the root of <id>-2-466.tapekit.org).
# Works on a temporary copy of app/; the Vercel app is untouched.
#   - no basePath, output: 'export', trailingSlash
#   - /basket/<addr> -> /basket/?a=<addr>, /tx/<hash> -> /tx/?hash=<hash> (dynamic paths can't be pre-built)
#   - /api/history (a server route) -> price history snapshots baked into the site at build time
#   - no off-site logo fallback (the gateway blocks other hosts)
# Output: $OUT (default /tmp/darwin-deweb/out)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="${WORK:-/tmp/darwin-deweb}"
HIST_SRC="${HIST_SRC:-https://darwin-xlayer.vercel.app/xlayer/api/history}"
rm -rf "$WORK" && mkdir -p "$WORK"
rsync -a --exclude node_modules --exclude .next --exclude out "$ROOT/app/" "$WORK/app/"
ln -s "$ROOT/app/node_modules" "$WORK/app/node_modules"
mkdir -p "$WORK/deployments" && cp "$ROOT"/deployments/*.json "$WORK/deployments/" 2>/dev/null || true
cd "$WORK/app"

cat > next.config.mjs <<'EOF'
/** @type {import('next').NextConfig} */
export default { output: "export", trailingSlash: true, images: { unoptimized: true }, reactStrictMode: true };
EOF
sed -i '' 's#^export const BASE_PATH = "/xlayer";#export const BASE_PATH = "";#' src/lib/basePath.ts

# dynamic routes -> query parameters
for f in $(grep -rl '/basket/\${\|/tx/\${' src --include='*.tsx'); do
  sed -i '' -e 's#href={`/basket/\${\([^}]*\)}`}#href={`/basket/?a=${\1}`}#g' -e 's#href={`/tx/\${\([^}]*\)}`}#href={`/tx/?hash=${\1}`}#g' "$f"
done
sed -i '' 's#const href = `/basket/\${b.address}`;#const href = `/basket/?a=${b.address}`;#' src/components/BasketCard.tsx
rm "src/app/basket/[address]/page.tsx" && mv "src/app/basket/[address]"/* src/app/basket/ && rmdir "src/app/basket/[address]"
rm "src/app/tx/[hash]/page.tsx" && mv "src/app/tx/[hash]"/* src/app/tx/ && rmdir "src/app/tx/[hash]"
cat > src/app/basket/page.tsx <<'EOF'
"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BasketView } from "./BasketView";

function Inner() {
  const a = useSearchParams().get("a") ?? "";
  return <BasketView key={a} address={a} />;
}
export default function Page() {
  return (
    <div className="container page">
      <Suspense>
        <Inner />
      </Suspense>
    </div>
  );
}
EOF
cat > src/app/tx/page.tsx <<'EOF'
"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ProofView } from "./ProofView";

function Inner() {
  const h = useSearchParams().get("hash") ?? "";
  return <ProofView key={h} hash={h} />;
}
export default function Page() {
  return (
    <div className="container page">
      <Suspense>
        <Inner />
      </Suspense>
    </div>
  );
}
EOF

# price history: per-symbol snapshots, aligned in the browser like the server route does
rm -r src/app/api
python3 - <<'EOF'
import re
p = "src/lib/history.ts"
s = open(p).read()
new = '''async function fetchCloses(tickers: string[], range: Range): Promise<Closes> {
  const q = QUERY[range];
  const interval = q.includes("1h") ? "1h" : "1d";
  const series = await Promise.all(tickers.map(async (t) => {
    const r = await fetch(`/hist/${q.replace(/[=&]/g, "_")}/${t}.json`);
    if (!r.ok) throw new Error(`history ${r.status}`);
    const j = await r.json();
    return { timestamps: j.timestamps as number[], closes: j.closes[t] as number[] };
  }));
  const bucket = (t: number) => (interval === "1d" ? Math.floor(t / 86400) * 86400 + 72000 : Math.floor(t / 3600) * 3600);
  const byBar = new Map<number, Record<string, number>>();
  tickers.forEach((sym, k) => series[k].timestamps.forEach((t, i) => {
    const key = bucket(t);
    const row = byBar.get(key) ?? {};
    row[sym] = series[k].closes[i];
    byBar.set(key, row);
  }));
  const timestamps = [...byBar.keys()].filter((t) => tickers.every((s) => byBar.get(t)![s] != null)).sort((a, b) => a - b);
  const closes: Record<string, number[]> = {};
  for (const s of tickers) closes[s] = timestamps.map((t) => byBar.get(t)![s]);
  return { timestamps, closes };
}'''
s = re.sub(r"async function fetchCloses\(.*?\n}\n", new + "\n", s, flags=re.S)
s = s.replace('import { BASE_PATH } from "./basePath";\n', "")
open(p, "w").write(s)
EOF
for q in "range=1mo&interval=1h" "range=3mo&interval=1d" "range=6mo&interval=1d" "range=1y&interval=1d"; do
  d="public/hist/$(echo "$q" | tr '=&' '__')"; mkdir -p "$d"
  for t in AAPL CRCL GOOGL MSTR NVDA QQQ SPCX SPY TSLA BTC-USD ETH-USD OKB-USD SOL-USD; do
    curl -sf "$HIST_SRC?symbols=$t&$q" -o "$d/$t.json" || echo "history missing: $t $q"
  done
done

# off-site logo fallback
sed -i '' '/assets.parqet.com/d' src/components/ui.tsx

NEXT_PUBLIC_DEPLOYMENT=xlayer npx next build
echo "static site: $WORK/app/out ($(du -sh out | cut -f1), $(find out -type f | wc -l | tr -d ' ') files)"
