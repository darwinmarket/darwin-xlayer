"use client";

import Link from "next/link";
import { useMemo } from "react";
import { BasketCard, BasketCardSkeleton } from "@/components/BasketCard";
import { HeroShader } from "@/components/darwin/HeroShader";
import { usOpen } from "@/lib/session";
import { ErrorBox, LogoStack, NotDeployed } from "@/components/ui";
import type { BasketInfo } from "@/lib/data";
import { DEPLOYMENT } from "@/lib/deployment";
import { usd } from "@/lib/format";
import { useBaskets } from "@/lib/hooks";
import styles from "./Home.module.css";

const EXPLORE_ID = "explore-baskets";

export function Home() {
  const q = useBaskets();
  const data = q.data;
  const stocks = data?.baskets.filter((b) => b.kind !== "crypto") ?? [];
  const crypto = data?.baskets.filter((b) => b.kind === "crypto") ?? [];
  const volume = data?.baskets.reduce((s, b) => s + b.volumeUsd, 0) ?? 0;
  const stockCount = data?.markets.list.filter((m) => m.meta.kind === "stock").length ?? 0;
  // the hero's shortcuts: Darwin's own baskets first, largest first
  const shortcuts = useMemo(
    () => (data ? [...data.baskets].sort((a, b) => Number(b.official) - Number(a.official) || b.navUsd - a.navUsd).slice(0, 4) : []),
    [data],
  );

  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <HeroShader className={styles.shader} palette="sunset" />
        <div className={styles.copy}>
          <h1>One token, a whole strategy.</h1>
          <p>
            Tokenized US stocks and crypto in one trade on X Layer, every leg judged on chain by public TapeOut circuits.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className="btn btn-l"
              onClick={() => document.getElementById(EXPLORE_ID)?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              Explore baskets
            </button>
            <Link href="/studio" className={`btn btn-l ${styles.secondary}`}>
              Design your strategy
            </Link>
          </div>
        </div>
        <div className={styles.slot}>
          <div className={styles.row}>
            {shortcuts.length > 0
              ? shortcuts.map((b) => <Chip key={b.address} b={b} />)
              : [0, 1, 2, 3].map((i) => <span key={i} className={styles.chipSkeleton} aria-hidden />)}
          </div>
        </div>
      </section>

      <ul className={styles.facts} aria-label="Darwin on X Layer at a glance">
        <li className={styles.fact}>
          <FactIcon kind="volume" />
          <span><strong className="num">{data ? usd(volume, { compact: true }) : "—"}</strong> traded</span>
        </li>
        <li className={styles.fact}>
          <FactIcon kind="baskets" />
          <span><strong className="num">{data ? data.baskets.length : "—"}</strong> baskets live</span>
        </li>
        <li className={styles.fact}>
          <FactIcon kind="stocks" />
          <span><strong className="num">{data ? stockCount : "—"}</strong> tokenized US stocks</span>
        </li>
        <li
          className={styles.fact}
          data-testid="session"
          data-us-session={data ? (usOpen(data.markets.chainTime) ? "open" : "closed") : undefined}
        >
          <FactIcon kind="market" />
          <span><strong>Open</strong> 24/7</span>
        </li>
      </ul>

      {!DEPLOYMENT ? (
        <div className={styles.section}>
          <NotDeployed />
        </div>
      ) : q.error ? (
        <div className={styles.section}>
          <ErrorBox error={q.error} retry={q.refresh} />
        </div>
      ) : (
        <>
          <section id={EXPLORE_ID} className={styles.section} aria-labelledby="stock-baskets">
            <div className={styles.sectionHeader}>
              <h2 className="h2" id="stock-baskets">
                Tokenized stock baskets
              </h2>
              <p>Open 24/7, priced by Chainlink on weekdays and Uniswap on weekends.</p>
            </div>
            <div className={styles.grid}>
              {!data && [0, 1].map((i) => <BasketCardSkeleton key={i} />)}
              {stocks.map((b) => (
                <BasketCard key={b.address} b={b} chainTime={data!.markets.chainTime} />
              ))}
            </div>
            {data && stocks.length === 0 && <p className={styles.empty}>No stock basket yet. Be the first in the Studio.</p>}
          </section>

          <section className={styles.section} aria-labelledby="crypto-baskets">
            <div className={styles.sectionHeader}>
              <h2 className="h2" id="crypto-baskets">
                Crypto baskets
              </h2>
              <p>Open 24/7.</p>
            </div>
            <div className={styles.grid}>
              {!data && [0, 1].map((i) => <BasketCardSkeleton key={i} />)}
              {crypto.map((b) => (
                <BasketCard key={b.address} b={b} chainTime={data!.markets.chainTime} />
              ))}
            </div>
            {data && crypto.length === 0 && <p className={styles.empty}>No crypto basket yet.</p>}
          </section>

          <section className={`${styles.section} ${styles.how}`}>
            <div>
              <span className="eyebrow">How a trade works</span>
              <h2 className="h2" style={{ marginTop: 8 }}>
                Circuits decide. Solidity only carries the facts.
              </h2>
              <p className="lead">
                Darwin runs on X Layer for the TapeOut programme: each basket&apos;s rules are NAND circuits, evaluated on chain by the TapeOut
                processor.
              </p>
            </div>
            <ol className={styles.steps}>
              <li>
                <strong>One transaction</strong>
                <p>Your stablecoin goes in, the router buys every coin on Uniswap v3, the coins land in the basket vault, shares are minted to you.</p>
              </li>
              <li>
                <strong>Every leg judged by TapeOut</strong>
                <p>
                  The trade-policy circuit sees the real execution price against Chainlink, the feed&apos;s age, the sequencer, the market session
                  and the basket&apos;s drift. One refused leg reverts the whole trade.
                </p>
              </li>
              <li>
                <strong>A breaker nobody can reset by hand</strong>
                <p>A stateful LATCH circuit trips the basket to sell-only on stale feeds, depegs or broken pools, and only reopens after eight healthy beats.</p>
              </li>
              <li>
                <strong>Replay any decision</strong>
                <p>
                  Each trade links to a proof page that re-runs every verdict in your browser and on chain.{" "}
                  <Link className="link" href="/circuits">
                    See the circuits
                  </Link>
                </p>
              </li>
            </ol>
          </section>
        </>
      )}
    </div>
  );
}

/** A basket shortcut in the hero: logos, NAV per share, volume and how many assets it holds. */
function Chip({ b }: { b: BasketInfo }) {
  const metas = [...b.holdings].sort((x, y) => y.target - x.target).map((h) => h.meta);
  return (
    <Link href={`/basket/${b.address}`} className={styles.chip} aria-label={`Open ${b.name}, ${b.symbol}`}>
      <span className={styles.identity}>
        <LogoStack metas={metas} size={26} max={4} />
        <span className={styles.name}>
          <strong>{b.name}</strong>
          <small>{b.symbol}</small>
        </span>
      </span>
      <span className={styles.values}>
        <span className={`${styles.nav} num`}>{b.supply > 0n ? usd(b.navPerShare) : "—"}</span>
        <span className={styles.change}>Vol. {usd(b.volumeUsd, { compact: true })}</span>
      </span>
      <span className={styles.meta}>
        {b.holdings.length} assets · {b.kind === "stocks" ? "Stocks" : b.kind === "crypto" ? "Crypto" : "Stocks + crypto"}
      </span>
    </Link>
  );
}

/** Small gold glyphs for the facts pills: drawn in the Darwin gold, lit from the top left. */
function FactIcon({ kind }: { kind: "volume" | "baskets" | "stocks" | "market" }) {
  const g = `fact-${kind}`;
  const defs = (
    <defs>
      <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e7cf9c" />
        <stop offset="0.55" stopColor="#b8914c" />
        <stop offset="1" stopColor="#7a5c2b" />
      </linearGradient>
      <linearGradient id={`${g}-d`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#9c7a3e" />
        <stop offset="1" stopColor="#4a3a1e" />
      </linearGradient>
    </defs>
  );
  return (
    <svg className={styles.factIcon} width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      {defs}
      {kind === "volume" && (
        <>
          <ellipse cx="11" cy="15" rx="7.5" ry="3.2" fill={`url(#${g}-d)`} />
          <rect x="3.5" y="11.6" width="15" height="3.4" fill={`url(#${g}-d)`} />
          <ellipse cx="11" cy="11.6" rx="7.5" ry="3.2" fill={`url(#${g})`} />
          <ellipse cx="11" cy="9" rx="7.5" ry="3.2" fill={`url(#${g}-d)`} />
          <rect x="3.5" y="5.6" width="15" height="3.4" fill={`url(#${g}-d)`} />
          <ellipse cx="11" cy="5.6" rx="7.5" ry="3.2" fill={`url(#${g})`} />
          <ellipse cx="9" cy="4.9" rx="3" ry="0.9" fill="#fff" opacity="0.45" />
        </>
      )}
      {kind === "baskets" && (
        <>
          <path d="M11 13.2l8 3.6-8 3.6-8-3.6z" fill={`url(#${g}-d)`} />
          <path d="M11 9.2l8 3.6-8 3.6-8-3.6z" fill={`url(#${g}-d)`} opacity="0.85" />
          <path d="M11 9.2l8 3.6-8 3.6-8-3.6z" fill={`url(#${g})`} opacity="0.55" />
          <path d="M11 5.2l8 3.6-8 3.6-8-3.6z" fill={`url(#${g})`} />
          <path d="M11 6.2l5 2.2-5 2.2-5-2.2z" fill="#fff" opacity="0.28" />
        </>
      )}
      {kind === "stocks" && (
        <>
          <rect x="3" y="11" width="4.2" height="8" rx="1.4" fill={`url(#${g}-d)`} />
          <rect x="8.9" y="7" width="4.2" height="12" rx="1.4" fill={`url(#${g})`} />
          <rect x="14.8" y="3" width="4.2" height="16" rx="1.4" fill={`url(#${g})`} />
          <rect x="15.6" y="3.8" width="1.2" height="6" rx="0.6" fill="#fff" opacity="0.45" />
        </>
      )}
      {kind === "market" && (
        <>
          <circle cx="11" cy="11" r="8.5" fill={`url(#${g})`} />
          <circle cx="11" cy="11" r="6" fill="#fbf6ea" />
          <path d="M11 7.4V11l2.6 1.7" stroke={`url(#${g}-d)`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="11" cy="11" r="1.1" fill="#4a3a1e" />
          <path d="M5.6 7.2a6.6 6.6 0 0 1 3-2.4" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" fill="none" />
        </>
      )}
    </svg>
  );
}
