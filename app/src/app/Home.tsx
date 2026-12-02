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

      <div className={`stats ${styles.facts}`}>
        <div className="stat">
          <span className="label">Volume</span>
          <div className="v num">{data ? usd(volume, { compact: true }) : "—"}</div>
        </div>
        <div className="stat">
          <span className="label">Baskets</span>
          <div className="v num">{data ? data.baskets.length : "—"}</div>
        </div>
        <div className="stat">
          <span className="label">Tokenized US stocks</span>
          <div className="v num">{data ? stockCount : "—"}</div>
        </div>
        <div className="stat">
          <span className="label">Market</span>
          <div
            className="v"
            data-testid="session"
            data-us-session={data ? (usOpen(data.markets.chainTime) ? "open" : "closed") : undefined}
          >
            Open 24/7
          </div>
        </div>
      </div>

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
              <p>Open 24/7. On weekdays stocks are priced by Chainlink; on weekends, when Chainlink rests, by their own Uniswap pool. A stock whose pool looks wrong pauses buys for a while; selling and redeeming in kind never close.</p>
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
            <div className={`${styles.grid} ${crypto.length === 1 ? styles.single : ""}`}>
              {!data && [0, 1].map((i) => <BasketCardSkeleton key={i} />)}
              {crypto.map((b) => (
                <BasketCard key={b.address} b={b} chainTime={data!.markets.chainTime} wide={crypto.length === 1} />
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
