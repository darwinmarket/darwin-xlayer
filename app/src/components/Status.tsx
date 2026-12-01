"use client";

import { useEffect, useRef } from "react";
import type { BasketInfo } from "@/lib/data";
import { countdown, nextChange, usOpen, utcMoment } from "@/lib/session";
import { useNow } from "./ui";

/**
 * Chain time, ticking: the last block's timestamp plus the wall-clock seconds since it was read.
 * On a local fork the chain clock can be far from the wall clock, and the contracts only know it.
 */
export function useChainNow(chainTime: number | undefined): number {
  const now = useNow();
  const ref = useRef<{ chain: number; wall: number } | null>(null);
  useEffect(() => {
    if (chainTime) ref.current = { chain: chainTime, wall: Math.floor(Date.now() / 1000) };
  }, [chainTime]);
  if (!chainTime) return now;
  const base = ref.current ?? { chain: chainTime, wall: now };
  return base.chain + Math.max(0, now - base.wall);
}

/** Every basket trades around the clock: stocks on Chainlink on weekdays and on their own Uniswap
 * pool on weekends, crypto on Chainlink. */
export function SessionBadge({ label = "Open" }: { chainTime?: number | undefined; compact?: boolean; label?: string }) {
  return (
    <span
      className="tag tag-pos"
      title="Open 24/7. Stocks: Chainlink prices on weekdays, each stock's own Uniswap price on weekends. Crypto: Chainlink."
      data-testid="session"
    >
      <span className="dot dot-live" />
      {label} 24/7
    </span>
  );
}

/** The basket's market-risk breaker: armed (watching, buys open) or tripped (buying paused). */
export function BreakerBadge({ b }: { b: BasketInfo }) {
  if (b.breaker.tripped || b.preview?.tripped)
    return (
      <span className="tag tag-neg" title="The market-risk circuit paused buying; selling and redeeming stay open" data-testid="breaker">
        <span className="dot" /> Buying paused
      </span>
    );
  return (
    <span
      className="tag tag-pos"
      title="A TapeOut circuit watches prices, the sequencer, the USDG peg and the pools; if anything goes wrong it pauses buying"
      data-testid="breaker"
    >
      <span className="dot dot-live" /> Breaker armed
    </span>
  );
}

/** Darwin's own strategies, or a community creator's (names are chosen by their creator). */
export function OriginTag({ b }: { b: Pick<BasketInfo, "official" | "creator"> }) {
  return b.official ? (
    <span className="tag tag-stocks" title="Launched by Darwin">Darwin</span>
  ) : (
    <span className="tag" title={`Community strategy by ${b.creator}: its name and rules are its creator's`}>
      Community · {b.creator.slice(0, 6)}…{b.creator.slice(-4)}
    </span>
  );
}

export function KindTag({ kind }: { kind: BasketInfo["kind"] }) {
  return <span className={`tag tag-${kind}`}>{kind === "stocks" ? "Stocks" : kind === "crypto" ? "Crypto" : "Mixed"}</span>;
}
