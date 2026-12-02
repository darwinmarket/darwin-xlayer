"use client";

import { BASE_PATH } from "./basePath";
import type { BasketInfo } from "./data";
import { useQuery } from "./useQuery";

const DAY = 864e5;

export type NavHistory = { points: [number, number][]; change: number | null; loading: boolean };

type Closes = { timestamps: number[]; closes: Record<string, number[]> };

/** The public market each coin follows: a stock's own ticker, a coin's USD pair; stablecoins are flat. */
export function yahooTicker(meta: BasketInfo["holdings"][number]["meta"]): string | null {
  if (meta.kind === "stable") return null;
  return meta.kind === "stock" ? meta.ticker : `${meta.ticker}-USD`;
}

async function fetchCloses(tickers: string[]): Promise<Closes> {
  const res = await fetch(`${BASE_PATH}/api/history?symbols=${tickers.join(",")}&range=3mo&interval=1d`);
  if (!res.ok) throw new Error(`history ${res.status}`);
  return res.json();
}

/**
 * A basket's NAV per share over the last `days`, as if it had held what it holds now: units per
 * share are fixed between trades, so the past value is each coin's weight times how far its market
 * has moved since. The last point is the live on-chain NAV.
 */
export function useNavHistory(b: BasketInfo, days = 30): NavHistory {
  const legs = b.holdings.map((h) => ({ ticker: yahooTicker(h.meta), w: b.navUsd > 0 ? h.weight : h.target }));
  const tickers = [...new Set(legs.map((l) => l.ticker).filter((t): t is string => !!t))].sort();
  const q = useQuery(tickers.length ? `history:${tickers.join(",")}` : null, () => fetchCloses(tickers), { staleMs: 15 * 60_000 });
  const nav = b.supply > 0n ? b.navPerShare : 1;
  if (!tickers.length) return { points: [], change: null, loading: false };
  if (!q.data) return { points: [], change: null, loading: !q.error };
  const { timestamps, closes } = q.data;
  if (timestamps.length < 2 || tickers.some((t) => !closes[t]?.length)) return { points: [], change: null, loading: false };
  const last = timestamps.length - 1;
  const from = Date.now() - days * DAY;
  const points: [number, number][] = [];
  timestamps.forEach((t, i) => {
    if (t * 1000 < from) return;
    const rel = legs.reduce((s, l) => s + l.w * (l.ticker ? closes[l.ticker][i] / closes[l.ticker][last] : 1), 0);
    points.push([t * 1000, nav * rel]);
  });
  points.push([Date.now(), nav]);
  return { points, change: points.length > 1 ? nav / points[0][1] - 1 : null, loading: false };
}
