"use client";

import Link from "next/link";
import { useState } from "react";
import { formatUnits, isAddress, type Address } from "viem";
import { AllocationBar } from "@/components/BasketCard";
import styles from "./BasketView.module.css";
import { usOpen } from "@/lib/session";
import { TradePanel } from "@/components/TradePanel";
import { Treemap } from "@/components/Treemap";
import { Change, NavChart } from "@/components/NavChart";
import { RANGES, useNavHistory, type Range } from "@/lib/history";
import { AssetLogo, ErrorBox, LogoStack, RequireDeployment, Skeleton } from "@/components/ui";
import { FACTS, type BasketInfo } from "@/lib/data";
import { DEPLOYMENT, explorerAddress } from "@/lib/deployment";
import { ago, balance, int, qty, short, usd, utc } from "@/lib/format";
import { useBalances, useBasket } from "@/lib/hooks";
import { recentTrades } from "@/lib/trade";
import { basketDescription } from "@/lib/descriptions";
import { useQuery } from "@/lib/useQuery";
import { useWallet } from "@/lib/wallet";

export function BasketView({ address }: { address: string }) {
  return <RequireDeployment>{isAddress(address) ? <Inner address={address} /> : <ErrorBox title="Not a basket address" error={address} />}</RequireDeployment>;
}

function Inner({ address }: { address: Address }) {
  const q = useBasket(address);
  if (q.error) return <ErrorBox error={q.error} retry={q.refresh} />;
  if (!q.data) return <BasketSkeleton />;
  const { basket: b, markets } = q.data;
  if (!b.genuine)
    return (
      <ErrorBox
        title="Not a Darwin basket"
        error={`${address} was not launched by Darwin's studio (${DEPLOYMENT?.studio}). Do not send it funds: a look-alike contract could keep them.`}
      />
    );
  return (
    <>
      <Header b={b} chainTime={markets.chainTime} />
      <div className={styles.grid}>
        <div className={styles.column}>
          <PriceCard b={b} />
          <Stats b={b} />
          <WeightsCard b={b} />
          <Composition b={b} />
          <Position b={b} />
          <Rules b={b} />
          <Trades b={b} />
          <p className={styles.footnote}>
            NAV is the basket&apos;s holdings priced by Chainlink (or, outside the US session, by each xStock&apos;s own pool), divided by the
            shares outstanding. The chart replays what a share holds today at each day&apos;s market close, ending on the live NAV: a
            simulation at today&apos;s holdings, not realised performance.
          </p>
        </div>
        <div className={styles.rail}>
          <TradePanel b={b} markets={markets} onTraded={q.refresh} />
        </div>
      </div>
    </>
  );
}

function Header({ b, chainTime }: { b: BasketInfo; chainTime: number }) {
  const month = useNavHistory(b, "30D");
  return (
    <>
      <Link href="/" className={styles.back}>
        <span aria-hidden>←</span> All baskets
      </Link>
      <div className={styles.head}>
        <div className={styles.identity}>
          <LogoStack metas={[...b.holdings].sort((x, y) => y.target - x.target).map((h) => h.meta)} size={40} max={5} />
          <div className={styles.names}>
            <h1 className="h1" data-testid="basket-name">
              {b.name}
            </h1>
            <small>{b.symbol}</small>
          </div>
        </div>
        <div className={styles.quote}>
          <strong className={`${styles.quoteValue} num`}>{b.supply > 0n ? usd(b.navPerShare) : "—"}</strong>
          <span className={styles.quoteMeta}>
            {month.change !== null && (
              <span className={styles.quoteChange}>
                <Change value={month.change} /> 30D
              </span>
            )}
            NAV per share
          </span>
        </div>
      </div>
      <p className={styles.description}>{basketDescription(b)}</p>
      <span hidden data-testid="session" data-us-session={usOpen(chainTime) ? "open" : "closed"} />
    </>
  );
}

/** The share's price over a range, with production's 7D / 30D / 90D / 1Y switch. */
function PriceCard({ b }: { b: BasketInfo }) {
  const [range, setRange] = useState<Range>("30D");
  const history = useNavHistory(b, range);
  return (
    <section className="card" data-testid="price-chart">
      <div className="card-title">
        <span className={styles.cardTitle}>
          Price <Change value={history.change} />
        </span>
        <div className={styles.ranges} role="group" aria-label="Range">
          {RANGES.map((r) => (
            <button key={r} className={styles.range} aria-pressed={range === r} onClick={() => setRange(r)}>
              {r}
            </button>
          ))}
        </div>
      </div>
      {b.supply > 0n ? (
        <NavChart history={history} height={380} axis />
      ) : (
        <p className={styles.unbought}>No share bought yet. The first buy (from $5) opens the basket at $1.00 a share; its price starts from there.</p>
      )}
    </section>
  );
}

/** The weights, as a treemap: what the vault holds, or what the methodology circuit targets. */
function WeightsCard({ b }: { b: BasketInfo }) {
  const empty = b.navUsd === 0;
  const [view, setView] = useState<"actual" | "target">(empty ? "target" : "actual");
  const items = b.holdings.map((h) => ({ id: h.coin, meta: h.meta, weight: view === "actual" ? h.weight : h.target }));
  const drift = Math.max(...b.holdings.map((h) => Math.abs(h.weight - h.target) * 100));
  return (
    <section className="card">
      <div className="card-title">
        <span className={styles.cardTitle}>Composition</span>
        <div className={styles.ranges} role="group" aria-label="Weights shown">
          <button className={styles.range} aria-pressed={view === "actual"} onClick={() => setView("actual")} disabled={empty}>
            Actual
          </button>
          <button className={styles.range} aria-pressed={view === "target"} onClick={() => setView("target")}>
            Target
          </button>
        </div>
      </div>
      <Treemap items={items} className={styles.chart} label={view === "actual" ? "Actual weights" : "Target weights"} />
      <div className={styles.chartFoot}>
        <span>
          {view === "actual" ? "Value held in the vault, priced by Chainlink" : "Targets from the methodology circuit (basket.targets())"}
        </span>
        <span className="num">{empty ? "No holdings yet" : `Largest drift ${drift.toFixed(1)} pp · band ±${b.band} pp`}</span>
      </div>
    </section>
  );
}

function Stats({ b }: { b: BasketInfo }) {
  return (
    <div className="stats">
      <div className="stat">
        <span className="label">NAV per share</span>
        <div className="v" data-testid="nav">
          {b.supply > 0n ? usd(b.navPerShare) : "—"}
        </div>
      </div>
      <div className="stat">
        <span className="label">TVL (Chainlink)</span>
        <div className="v">{usd(b.navUsd)}</div>
      </div>
      <div className="stat">
        <span className="label">Shares outstanding</span>
        <div className="v">{qty(Number(formatUnits(b.supply, 18)))}</div>
      </div>
      <div className="stat">
        <span className="label">Since launch</span>
        <div className="v">
          <Change value={b.supply > 0n ? b.navPerShare - 1 : null} />
        </div>
      </div>
    </div>
  );
}

function Composition({ b }: { b: BasketInfo }) {
  const empty = b.navUsd === 0;
  return (
    <section className="card">
      <div className="card-title">
        <div>
          <h2 className={styles.cardTitle}>Holdings against targets</h2>
          <p className="xsmall muted" style={{ marginTop: 4 }}>
            Targets come from the basket&apos;s methodology circuit, evaluated on chain (basket.targets()).
          </p>
        </div>
      </div>
      <AllocationBar b={b} height={12} />
      <div className="table-wrap" style={{ marginTop: 14 }}>
        <table className="table" data-testid="composition">
          <thead>
            <tr>
              <th>Asset</th>
              <th className="r">Price</th>
              <th className="r">Holdings</th>
              <th className="r">Value</th>
              <th style={{ width: "28%" }}>Actual vs target</th>
              <th className="r">Target</th>
            </tr>
          </thead>
          <tbody>
            {b.holdings.map((h) => {
              const drift = (h.weight - h.target) * 100;
              const lo = Math.max(0, h.target * 100 - b.band);
              const hi = Math.min(100, h.target * 100 + b.band);
              return (
                <tr key={h.coin}>
                  <td>
                    <div className="row">
                      <AssetLogo meta={h.meta} size={28} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>
                          {h.meta.ticker}{" "}
                          {!h.eligible && (
                            <span className="tag tag-warn" title="No new money until its market opens and its feed and pool are healthy">
                              paused
                            </span>
                          )}
                        </div>
                        <div className="xsmall muted">
                          {h.meta.name} · <span className="mono">{h.symbol}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="r num">{h.market ? usd(h.market.priceUsd) : "—"}</td>
                  <td className="r num">{qty(Number(formatUnits(h.balance, h.market?.decimals ?? 18)))}</td>
                  <td className="r num">{usd(h.valueUsd)}</td>
                  <td>
                    <div className="wbar" title={`band ${lo.toFixed(0)}–${hi.toFixed(0)}%`}>
                      <span className="band" style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
                      <span className="fill" style={{ width: `${(empty ? 0 : h.weight) * 100}%`, background: h.meta.color }} />
                      <span className="target" style={{ left: `calc(${h.target * 100}% - 1px)` }} />
                    </div>
                    <div className="xsmall muted num" style={{ marginTop: 4 }}>
                      {empty ? "no holdings yet" : `${(h.weight * 100).toFixed(1)}% (${drift >= 0 ? "+" : ""}${drift.toFixed(1)} pp)`}
                    </div>
                  </td>
                  <td className="r num" style={{ fontWeight: 600 }}>
                    {(h.target * 100).toFixed(h.target * 100 % 1 ? 2 : 0)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="xsmall muted" style={{ marginTop: 10 }}>
        No keeper trades the vault: every buy sends new money to the coins furthest under target, every sell exits pro rata. A paused coin gets a
        0% target until its market is in session and its feed and pool are healthy.
      </p>
    </section>
  );
}

function Position({ b }: { b: BasketInfo }) {
  const w = useWallet();
  const bal = useBalances(w.account, [b.address]);
  const shares = bal.data?.[b.address.toLowerCase()]?.balance ?? 0n;
  if (!w.account || shares === 0n) return null;
  const n = Number(formatUnits(shares, 18));
  const supply = Number(formatUnits(b.supply, 18));
  return (
    <section className="card" data-testid="position">
      <div className="card-title">
        <h2 className={styles.cardTitle}>Your position</h2>
        <strong className="num" style={{ fontSize: 20 }}>
          {usd(n * b.navPerShare)}
        </strong>
      </div>
      <dl className="kv">
        <dt>Shares</dt>
        <dd>
          {balance(n)} {b.symbol}
        </dd>
        <dt>Share of the basket</dt>
        <dd>{supply > 0 ? ((100 * n) / supply).toFixed(3) : "0"}%</dd>
        {b.holdings.map((h) => (
          <FragmentRow key={h.coin} label={`Backed by ${h.meta.ticker}`} value={`${qty((Number(formatUnits(h.balance, h.market?.decimals ?? 18)) * n) / (supply || 1))} ${h.symbol}`} />
        ))}
      </dl>
    </section>
  );
}

function FragmentRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt>{label}</dt>
      <dd className="num">{value}</dd>
    </>
  );
}

function Rules({ b }: { b: BasketInfo }) {
  const facts = b.preview?.facts ?? 0;
  const tripped = b.breaker.tripped || !!b.preview?.tripped;
  return (
    <section className="card">
      <div className="card-title">
        <h2 className={styles.cardTitle}>Rules, on TapeOut</h2>
        <Link href="/circuits" className="link xsmall">
          All circuits →
        </Link>
      </div>
      <div className="grid-2">
        <div className="card-flat stack-s">
          <span className="eyebrow">Methodology circuit</span>
          <div className="row">
            <strong className="num" style={{ fontSize: 18 }}>
              #{b.methodologyId.toString()}
            </strong>
            <a className="link xsmall" href={explorerAddress(DEPLOYMENT!.processor)} target="_blank" rel="noreferrer">
              processor {short(DEPLOYMENT!.processor)}
            </a>
          </div>
          <p className="xsmall muted">
            Weights and band are a NAND netlist pinned by hash (<span className="mono">{short(b.methodologyHash, 6)}</span>). The creator can
            propose a new one; it applies only after a public 3-day timelock.
          </p>
          {b.pendingEta > 0 && <div className="notice notice-warn xsmall">A new methodology is pending, applicable from {utc(b.pendingEta)}.</div>}
          <p className="xsmall">
            Creator <a className="mono link" href={explorerAddress(b.creator)} target="_blank" rel="noreferrer">{short(b.creator)}</a> earns a
            third of the 0.30% fees.
          </p>
        </div>
        <div className="card-flat stack-s">
          <span className="eyebrow">Market-risk breaker</span>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }} className="xsmall stack-s">
            <li className="row" data-testid="breaker">
              <span className={`check ${tripped ? "ko" : "ok"}`}>{tripped ? "✕" : "✓"}</span>
              {tripped ? "Buying paused" : "Breaker armed"}
              <span className="muted">
                {b.breaker.lastBeat ? `last beat ${ago(b.breaker.lastBeat)}` : "never beaten"}
                {b.breaker.tripped ? ` · ${b.breaker.counter}/8 healthy beats` : ""}
              </span>
            </li>
            {FACTS.map((f) => {
              const ok = ((facts >> f.bit) & 1) === 1;
              return (
                <li key={f.bit} className="row" title={f.hint}>
                  <span className={`check ${ok ? "ok" : "ko"}`}>{ok ? "✓" : "✕"}</span>
                  {f.label}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Trades({ b }: { b: BasketInfo }) {
  const q = useQuery(`trades:${b.address.toLowerCase()}`, () => recentTrades({ basket: b.address }), { refreshMs: 20_000 });
  return (
    <section className="card">
      <div className="card-title">
        <h2 className={styles.cardTitle}>Recent trades</h2>
        <span className="xsmall muted">each one links to its circuit proof</span>
      </div>
      {q.error ? (
        <ErrorBox error={q.error} retry={q.refresh} />
      ) : !q.data ? (
        <Skeleton h={60} />
      ) : q.data.length === 0 ? (
        <p className="small muted">No trade yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Side</th>
                <th>Account</th>
                <th className="r">Shares</th>
                <th className="r">Block</th>
                <th className="r">Proof</th>
              </tr>
            </thead>
            <tbody>
              {q.data.slice(0, 12).map((t) => (
                <tr key={`${t.block}-${t.shares}-${t.kind}`}>
                  <td>
                    <span className={`tag ${t.kind === "buy" ? "tag-pos" : "tag-neg"}`}>{t.kind}</span>
                  </td>
                  <td className="mono xsmall">{short(t.who)}</td>
                  <td className="r num">{qty(Number(formatUnits(t.shares, 18)))}</td>
                  <td className="r num xsmall muted">{int(t.block)}</td>
                  <td className="r">
                    {t.hash !== "0x" && <Link className="link small" href={`/tx/${t.hash}`}>
                      Verdicts →
                    </Link>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function BasketSkeleton() {
  return (
    <div aria-busy>
      <Skeleton w={110} h={20} />
      <Skeleton w={260} h={36} style={{ marginTop: 18 }} />
      <div className={styles.grid}>
        <div className={styles.column}>
          <Skeleton h={380} r={14} />
          <Skeleton h={70} r={14} />
        </div>
        <Skeleton h={500} r={14} />
      </div>
    </div>
  );
}
