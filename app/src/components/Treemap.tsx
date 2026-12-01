"use client";

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { AssetMeta } from "@/lib/assets";
import { AssetLogo } from "./ui";
import styles from "./Treemap.module.css";

export type TreemapItem = { id: string; meta: AssetMeta; weight: number; label?: string };

type Rect = { x: number; y: number; width: number; height: number };
type Tile = TreemapItem & Rect;
type Sized = { item: TreemapItem; area: number };

const PAPER = [246, 245, 242];
const mix = (rgb: number[], a: number) => rgb.map((c, i) => Math.round(c * a + PAPER[i] * (1 - a)));
const hex = (rgb: number[]) => `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
const lum = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** A soft brand gradient and a legible ink for a tile, from the asset's colour (as production does). */
export function assetSurface(color: string): { background: string; foreground: string } {
  const m = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color);
  if (!m) return { background: "#dfe1df", foreground: "#000" };
  const base = m.slice(1).map((h) => parseInt(h, 16));
  const a = mix(base, 0.68);
  const b = mix(base, 0.34);
  const dark = Math.min(lum(a), lum(b)) > 0.18;
  return { background: `linear-gradient(135deg, ${hex(a)} 0%, ${hex(b)} 100%)`, foreground: dark ? "#000" : "#fff" };
}

function worst(row: Sized[], side: number) {
  if (row.length === 0 || side <= 0) return Infinity;
  const sum = row.reduce((s, r) => s + r.area, 0);
  const max = Math.max(...row.map((r) => r.area));
  const min = Math.min(...row.map((r) => r.area));
  return sum <= 0 || min <= 0 ? Infinity : Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
}

function layoutRow(row: Sized[], rect: Rect, out: Tile[]) {
  const sum = row.reduce((s, r) => s + r.area, 0);
  if (rect.width >= rect.height) {
    const width = rect.height > 0 ? sum / rect.height : 0;
    let y = rect.y;
    for (const r of row) {
      const height = width > 0 ? r.area / width : 0;
      out.push({ ...r.item, x: rect.x, y, width, height });
      y += height;
    }
    rect.x += width;
    rect.width = Math.max(0, rect.width - width);
    return;
  }
  const height = rect.width > 0 ? sum / rect.width : 0;
  let x = rect.x;
  for (const r of row) {
    const width = height > 0 ? r.area / height : 0;
    out.push({ ...r.item, x, y: rect.y, width, height });
    x += width;
  }
  rect.y += height;
  rect.height = Math.max(0, rect.height - height);
}

function squarify(items: TreemapItem[], rect: Rect): Tile[] {
  if (items.length === 0) return [];
  if (items.length === 1) return [{ ...items[0], ...rect }];
  const total = items.reduce((s, i) => s + i.weight, 0);
  if (total <= 0 || rect.width <= 0 || rect.height <= 0) return [];
  const scale = (rect.width * rect.height) / total;
  const queue: Sized[] = items.map((item) => ({ item, area: item.weight * scale })).sort((a, b) => b.area - a.area);
  const free = { ...rect };
  const out: Tile[] = [];
  let row: Sized[] = [];
  while (queue.length > 0) {
    const next = queue[0];
    const side = Math.min(free.width, free.height);
    if (row.length === 0 || worst([...row, next], side) <= worst(row, side)) row.push(queue.shift()!);
    else {
      layoutRow(row, free, out);
      row = [];
    }
  }
  if (row.length > 0) layoutRow(row, free, out);
  return out;
}

/** Weights as a squarified treemap, tinted by each asset's brand colour. */
export function Treemap({
  items,
  compact = false,
  className = "",
  style,
  label = "Basket composition",
}: {
  items: TreemapItem[];
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 100, height: 100 });

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => {
      const r = node.getBoundingClientRect();
      if (r.width > 0 && r.height > 0)
        setSize((p) => (Math.abs(p.width - r.width) < 0.5 && Math.abs(p.height - r.height) < 0.5 ? p : { width: r.width, height: r.height }));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const { tiles, total } = useMemo(() => {
    const weighted = items.filter((i) => Number.isFinite(i.weight) && i.weight > 0);
    const laid = squarify(weighted.length > 0 ? weighted : items.map((i) => ({ ...i, weight: 1 })), { x: 0, y: 0, ...size });
    return { tiles: laid, total: laid.reduce((s, t) => s + t.weight, 0) || 1 };
  }, [items, size]);

  const valueOf = (t: Tile) => t.label ?? `${Math.round((t.weight / total) * 100)}%`;

  return (
    <div
      ref={ref}
      className={`${styles.root} ${compact ? styles.compact : ""} ${className}`.trim()}
      style={style}
      role="img"
      aria-label={`${label}: ${tiles.map((t) => `${t.meta.ticker} ${valueOf(t)}`).join(", ")}`}
    >
      {tiles.map((t) => {
        const surface = assetSurface(t.meta.color);
        return (
          <div
            key={t.id}
            className={styles.tile}
            aria-hidden
            style={
              {
                left: `${(t.x / size.width) * 100}%`,
                top: `${(t.y / size.height) * 100}%`,
                width: `${(t.width / size.width) * 100}%`,
                height: `${(t.height / size.height) * 100}%`,
                "--tile-color": surface.background,
                "--tile-ink": surface.foreground,
              } as CSSProperties
            }
          >
            <div className={styles.inner}>
              <span className={styles.logo}>
                <AssetLogo meta={t.meta} size={compact ? 24 : 30} />
              </span>
              <span className={styles.symbol}>{t.meta.ticker}</span>
              <span className={styles.value}>{valueOf(t)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
