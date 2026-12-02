"use client";

import { useId, useMemo, useState, type CSSProperties, type PointerEvent } from "react";
import type { NavHistory } from "@/lib/history";
import { usd } from "@/lib/format";
import styles from "./NavChart.module.css";

const W = 900;

/** NAV per share over a window: an area under a line, green if up, red if down, with a hover readout. */
export function NavChart({ history, height = 132 }: { history: NavHistory; height?: number }) {
  const { points, change, loading } = history;
  const [hover, setHover] = useState<number | null>(null);
  const gradient = `nav-${useId().replaceAll(":", "")}`;

  const geo = useMemo(() => {
    if (points.length < 2) return null;
    const values = points.map(([, v]) => v);
    const min = Math.min(...values);
    const span = Math.max(...values) - min || 1;
    const pad = 4;
    const step = W / (values.length - 1);
    const xy = values.map((v, i) => ({ x: i * step, y: pad + (1 - (v - min) / span) * (height - 2 * pad) }));
    const line = xy.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    return { xy, line, area: `${line} L${W} ${height} L0 ${height} Z` };
  }, [points, height]);

  if (loading) return <span className={`skel ${styles.plot}`} style={{ height }} aria-hidden />;
  if (!geo) return <div className={styles.empty} style={{ height }}>Price history unavailable.</div>;

  const up = (change ?? 0) >= 0;
  const stroke = up ? "var(--pos)" : "var(--neg)";
  const track = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width <= 0) return;
    setHover(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (points.length - 1)));
  };
  const at = hover === null ? null : { p: points[hover], c: geo.xy[hover] };

  return (
    <div className={styles.plot} style={{ height }}>
      <svg
        className={styles.svg}
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`NAV per share, ${up ? "up" : "down"} ${Math.abs((change ?? 0) * 100).toFixed(2)}% over 30 days`}
        onPointerMove={track}
        onPointerDown={track}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={stroke} stopOpacity=".16" />
            <stop offset="1" stopColor={stroke} stopOpacity=".02" />
          </linearGradient>
        </defs>
        <path d={geo.area} fill={`url(#${gradient})`} />
        <path d={geo.line} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {at && (
        <div
          className={styles.inspect}
          style={{ "--x": `${(at.c.x / W) * 100}%`, "--y": `${(at.c.y / height) * 100}%`, "--c": stroke } as CSSProperties}
          aria-hidden
        >
          <span className={styles.rule} />
          <span className={styles.dot} />
          <span className={styles.readout}>
            <span>{new Date(at.p[0]).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
            <strong className="num">{usd(at.p[1])}</strong>
          </span>
        </div>
      )}
    </div>
  );
}

export function Change({ value }: { value: number | null }) {
  if (value === null) return <span className="muted">—</span>;
  return (
    <span className={`num ${value >= 0 ? "pos" : "neg"}`} style={{ fontWeight: 650 }}>
      {value >= 0 ? "+" : ""}
      {(value * 100).toFixed(2)}%
    </span>
  );
}
