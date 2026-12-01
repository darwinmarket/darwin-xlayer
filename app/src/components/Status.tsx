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

export function SessionBadge({ chainTime, compact = false }: { chainTime: number | undefined; compact?: boolean }) {
  const t = useChainNow(chainTime);
  if (!chainTime) return <span className="tag">US market</span>;
  const open = usOpen(t);
  const left = nextChange(t) - t;
  return (
    <span
      className="tag tag-pos"
      title={`Stocks trade around the clock. Weekdays: Chainlink prices. Weekends: each stock's own Uniswap price. Next switch ${utcMoment(nextChange(t))}`}
      data-testid="session"
    >
      <span className="dot dot-live" />
      {open ? "Stocks 24/7 · Chainlink" : "Stocks 24/7 · pool prices"}
      {!compact && <span style={{ fontWeight: 500, textTransform: "none", letterSpacing: 0 }}>· {open ? "pool prices" : "Chainlink"} in {countdown(left)}</span>}
    </span>
  );
}

export function BreakerBadge({ b }: { b: BasketInfo }) {
  if (b.breaker.tripped)
    return (
      <span className="tag tag-neg" title="Breaker tripped: sell and redeem only" data-testid="breaker">
        <span className="dot" /> Breaker tripped
      </span>
    );
  if (b.preview?.tripped)
    return (
      <span className="tag tag-neg" title="The next beat trips the breaker: buying is closed already" data-testid="breaker">
        <span className="dot" /> Breaker tripping
      </span>
    );
  return (
    <span className="tag tag-pos" title="Market-risk breaker healthy" data-testid="breaker">
      <span className="dot" /> Breaker armed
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
