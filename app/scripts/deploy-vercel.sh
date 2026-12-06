#!/bin/bash
# Deploy the app to the Vercel project darwin-xlayer (served at app.darwin.market/xlayer).
# Builds from a git-less copy holding only the X Layer mainnet deployment.
set -e
APP=$(cd "$(dirname "$0")/.." && pwd)
D=/tmp/darwin-xlayer-deploy
cd "$APP" && npm run sync >/dev/null
mkdir -p $D && rsync -a --delete --exclude node_modules --exclude '.next*' --exclude test-results \
  --exclude playwright-report --exclude tsconfig.tsbuildinfo --exclude '.env*' --exclude .vercel --exclude .gitignore ./ $D/
cd $D
python3 - "$APP/../deployments/xlayer.json" <<'PY'
import json, sys
p = "package.json"; d = json.load(open(p)); d["scripts"]["build"] = "next build"; json.dump(d, open(p, "w"), indent=2)
x = json.load(open(sys.argv[1]))
open("src/config/deployments.ts", "w").write('import type { DeploymentFile } from "@/lib/deployment-types";\n\nexport const DEPLOYMENTS: Record<string, DeploymentFile> = ' + json.dumps({"xlayer": x}, indent=2) + ";\n")
PY
printf '{"framework":"nextjs"}\n' > vercel.json
[ -d .vercel ] || vercel link --yes --project darwin-xlayer --scope darwin-d523
# a stale or missing link makes `vercel deploy` create a new project named after the folder
grep -q '"projectName":"darwin-xlayer"' .vercel/project.json || { echo "not linked to darwin-xlayer: rm -rf $D/.vercel and rerun" >&2; exit 1; }
vercel deploy --prod --yes --scope darwin-d523 --build-env NEXT_PUBLIC_DEPLOYMENT=xlayer --env NEXT_PUBLIC_DEPLOYMENT=xlayer
