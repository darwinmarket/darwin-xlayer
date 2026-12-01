"use client";

import Link from "next/link";
import type { BasketInfo } from "@/lib/data";
import { usd } from "@/lib/format";
import { BreakerBadge } from "./Status";
import { Treemap } from "./Treemap";
import { AssetLogo, LogoStack, Skeleton } from "./ui";
import styles from "./BasketCard.module.css";

/** Target weights when the basket is empty or a coin is ineligible; actual weights otherwise. */
export function displayWeights(b: BasketInfo) {
  const hasValue = b.navUsd > 0;
  return b.holdings.map((h) => ({ ...h, shown: hasValue ? h.weight : h.target }));
}

export function AllocationBar({ b, height = 10 }: { b: BasketInfo; height?: number }) {
  const ws = displayWeights(b);
  return (
    <div className="alloc" style={{ height }} aria-hidden>
      {ws.map((h) => (
        <span key={h.coin} style={{ width: `${Math.max(h.shown * 100, 0.5)}%`, background: h.meta.color }} title={`${h.meta.ticker} ${(h.shown * 100).toFixed(1)}%`} />
      ))}
    </div>
  );
}

export function BasketCard({ b, chainTime }: { b: BasketInfo; chainTime: number }) {
  const ws = displayWeights(b).sort((x, y) => y.shown - x.shown);
  const items = ws.map((h) => ({ id: h.coin, meta: h.meta, weight: h.shown }));
  return (
    <Link href={`/basket/${b.address}`} className={styles.card} data-testid="basket-card" aria-label={`Open ${b.name} (${b.symbol})`}>
      <header className={styles.head}>
        <LogoStack metas={ws.map((h) => h.meta)} size={30} max={4} />
        <span className={styles.name}>
          <strong>{b.name}</strong>
          <small>
            {b.symbol} · {KIND[b.kind]} · {b.official ? "Darwin" : `Community · ${b.creator.slice(0, 6)}…${b.creator.slice(-4)}`}
          </small>
        </span>
        <span className={styles.value}>
          <strong className="num">{b.supply > 0n ? usd(b.navPerShare) : "—"}</strong>
          <small>NAV per share</small>
        </span>
      </header>

      <div className={styles.body}>
        <Treemap items={items} compact className={styles.treemap} />
        <ul className={styles.legs}>
          {ws.slice(0, 5).map((h) => (
            <li key={h.coin}>
              <AssetLogo meta={h.meta} size={18} />
              <span className={styles.ticker}>{h.meta.ticker}</span>
              <span className={styles.weight}>{(h.shown * 100).toFixed(h.shown * 100 >= 10 ? 0 : 1)}%</span>
            </li>
          ))}
          {ws.length > 5 && <li className={styles.more}>+{ws.length - 5} more</li>}
        </ul>
      </div>

      <footer className={styles.foot}>
        <span className={styles.badges}>
          <BreakerBadge b={b} />
        </span>
        <span>
          Volume <strong className="num" style={{ color: "var(--ink)" }}>{usd(b.volumeUsd, { compact: true })}</strong> · {b.holdings.length} assets
        </span>
        <span className={styles.actions}>
          <span className={styles.ghost}>Details</span>
          <span className={styles.buy}>Buy</span>
        </span>
      </footer>
    </Link>
  );
}

const KIND: Record<BasketInfo["kind"], string> = { stocks: "Stocks", crypto: "Crypto", mixed: "Stocks + crypto" };

export function BasketCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden>
      <div className={styles.head}>
        <Skeleton w={80} h={30} r={999} />
        <div className={styles.name} style={{ gap: 6 }}>
          <Skeleton w={140} h={16} />
          <Skeleton w={60} h={12} />
        </div>
        <Skeleton w={70} h={26} />
      </div>
      <div className={styles.body}>
        <Skeleton h={150} />
        <Skeleton h={150} />
      </div>
      <Skeleton h={20} />
    </div>
  );
}
