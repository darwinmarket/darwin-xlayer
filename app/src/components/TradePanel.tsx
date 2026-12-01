"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatUnits, parseUnits, type Address, type Hash } from "viem";
import { darwinBasketAbi } from "@/abi/DarwinBasket";
import { darwinRouterAbi } from "@/abi/DarwinRouter";
import { erc20Abi } from "@/abi/ERC20";
import type { BasketInfo, Markets } from "@/lib/data";
import { DEPLOYMENT, explorerTx, IS_LOCAL } from "@/lib/deployment";
import { balance, errorText, qty, usd } from "@/lib/format";
import { useBalances } from "@/lib/hooks";
import { countdown, nextChange, usOpen, utcMoment } from "@/lib/session";
import {
  applySlippage,
  chainDeadline,
  estimateBuy,
  estimateSell,
  FEE,
  simulateBuy,
  simulateSell,
  type Quote,
} from "@/lib/trade";
import { send } from "@/lib/tx";
import { invalidate } from "@/lib/useQuery";
import { useWallet } from "@/lib/wallet";
import { useChainNow } from "./Status";
import { AssetLogo } from "./ui";
import styles from "./TradePanel.module.css";

const PAY_SYMBOLS = ["USDG", "USDC", "USD₮0", "USDT0"];
type Step = { label: string; hash?: Hash; done?: boolean };

export function TradePanel({ b, markets, onTraded }: { b: BasketInfo; markets: Markets; onTraded?: () => void }) {
  const w = useWallet();
  const router = DEPLOYMENT!.router;
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const payTokens = useMemo(
    () => markets.list.filter((m) => m.meta.kind === "stable" && PAY_SYMBOLS.includes(m.symbol) && m.decimals > 0),
    [markets.list],
  );
  const [payAddr, setPayAddr] = useState<Address | null>(null);
  const pay = payTokens.find((m) => m.address === payAddr) ?? payTokens[0];
  const [amount, setAmount] = useState("");
  const [slippage, setSlippage] = useState(1);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ hash: Hash; kind: "buy" | "sell" | "redeem" } | null>(null);

  const bal = useBalances(w.account, pay ? [pay.address, b.address] : [b.address], router);
  const payBal = pay ? bal.data?.[pay.address.toLowerCase()] : undefined;
  const shareBal = bal.data?.[b.address.toLowerCase()];

  const decimals = side === "buy" ? (pay?.decimals ?? 6) : 18;
  const parsed = useMemo(() => {
    try {
      return amount && Number(amount) > 0 ? parseUnits(amount as `${number}`, decimals) : 0n;
    } catch {
      return 0n;
    }
  }, [amount, decimals]);

  // ---- market states -------------------------------------------------------------------------
  const t = useChainNow(markets.chainTime);
  const stocksClosed = b.hasStocks && !usOpen(t);
  const tripped = b.breaker.tripped || !!b.preview?.tripped || !b.buyOpen;
  const noEligible = b.holdings.every((h) => !h.eligible);
  // outside the session a stock is priced by its own pool (spot price, within 1% of its 1-hour TWAP); the router
  // refuses any buy while the basket holds a coin with no live price at all (MarketClosed), and
  // the policy refuses to sell such a coin
  const heldStockClosed = b.closedHolding !== null;
  const poolPriced = b.holdings.some((h) => h.meta.kind === "stock" && h.market?.poolPriced);
  const buyBlocked = tripped || noEligible || heldStockClosed;
  const sellBlocked = heldStockClosed;

  // ---- quote ---------------------------------------------------------------------------------
  useEffect(() => {
    setQuote(null);
    if (!pay || parsed === 0n) return;
    const est = side === "buy" ? estimateBuy(b, pay, parsed) : estimateSell(b, pay, parsed);
    setQuote({ out: est, simulated: false });
    const allowance = side === "buy" ? payBal?.allowance : shareBal?.allowance;
    const have = side === "buy" ? payBal?.balance : shareBal?.balance;
    if (!w.account || allowance === undefined || have === undefined || allowance < parsed || have < parsed) return;
    if (side === "buy" && buyBlocked) return;
    let stale = false;
    setQuoting(true);
    const id = setTimeout(async () => {
      try {
        const out =
          side === "buy" ? await simulateBuy(w.account!, b.address, pay.address, parsed) : await simulateSell(w.account!, b.address, parsed, pay.address);
        if (!stale) setQuote({ out, simulated: true });
      } catch (e) {
        if (!stale) setQuote({ out: est, simulated: false, error: e });
      } finally {
        if (!stale) setQuoting(false);
      }
    }, 350);
    return () => {
      stale = true;
      clearTimeout(id);
      setQuoting(false);
    };
  }, [side, pay, parsed, b, w.account, payBal?.allowance, payBal?.balance, shareBal?.allowance, shareBal?.balance, buyBlocked]);

  const needsApproval =
    !!w.account && parsed > 0n && (side === "buy" ? (payBal?.allowance ?? 0n) < parsed : (shareBal?.allowance ?? 0n) < parsed);
  const insufficient = !!w.account && parsed > 0n && (side === "buy" ? (payBal?.balance ?? 0n) < parsed : (shareBal?.balance ?? 0n) < parsed);

  const refresh = () => {
    bal.refresh();
    invalidate(`basket:${b.address.toLowerCase()}`);
    invalidate("baskets");
    onTraded?.();
  };

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label);
    setError(null);
    try {
      await w.ensureChain();
      await fn();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  const approve = () =>
    run("approve", async () => {
      const token = side === "buy" ? pay!.address : b.address;
      setSteps([{ label: `Approve ${side === "buy" ? pay!.symbol : b.symbol}` }]);
      await send(w.walletClient(), { address: token, abi: erc20Abi, functionName: "approve", args: [router, parsed] }, (h) =>
        setSteps([{ label: `Approve ${side === "buy" ? pay!.symbol : b.symbol}`, hash: h }]),
      );
      setSteps((s) => s.map((x) => ({ ...x, done: true })));
      bal.refresh();
    });

  const trade = () =>
    run("trade", async () => {
      const deadline = await chainDeadline();
      const min = quote ? applySlippage(quote.out, slippage) : 0n;
      const label = side === "buy" ? `Buy ${b.symbol}` : `Sell ${b.symbol}`;
      setSteps([{ label }]);
      const receipt = await send(
        w.walletClient(),
        side === "buy"
          ? { address: router, abi: darwinRouterAbi, functionName: "buy", args: [b.address, pay!.address, parsed, min, deadline, w.account!] }
          : { address: router, abi: darwinRouterAbi, functionName: "sell", args: [b.address, parsed, pay!.address, min, deadline, w.account!] },
        (h) => setSteps([{ label, hash: h }]),
      );
      setSteps([{ label, hash: receipt.transactionHash, done: true }]);
      setDone({ hash: receipt.transactionHash, kind: side });
      setAmount("");
      refresh();
    });

  const redeem = () =>
    run("redeem", async () => {
      const shares = parsed > 0n && side === "sell" ? parsed : (shareBal?.balance ?? 0n);
      if (shares === 0n) throw new Error("No shares to redeem");
      setSteps([{ label: "Redeem in kind" }]);
      const receipt = await send(
        w.walletClient(),
        { address: b.address, abi: darwinBasketAbi, functionName: "redeem", args: [shares, w.account!] },
        (h) => setSteps([{ label: "Redeem in kind", hash: h }]),
      );
      setDone({ hash: receipt.transactionHash, kind: "redeem" });
      setAmount("");
      refresh();
    });

  const outLabel =
    quote && pay
      ? side === "buy"
        ? `${qty(Number(formatUnits(quote.out, 18)))} ${b.symbol}`
        : `${qty(Number(formatUnits(quote.out, pay.decimals)))} ${pay.symbol}`
      : "—";
  const outUsd = quote && pay ? (side === "buy" ? (Number(quote.out) / 1e18) * b.navPerShare : (Number(quote.out) / 10 ** pay.decimals) * pay.priceUsd) : 0;
  const inUsd = pay ? (side === "buy" ? (Number(parsed) / 10 ** pay.decimals) * pay.priceUsd : (Number(parsed) / 1e18) * b.navPerShare) : 0;
  const reopen = nextChange(t);

  const shares = shareBal?.balance ?? 0n;
  const sharesN = Number(formatUnits(shares, 18));
  const maxValue = side === "buy" ? payBal?.balance : shareBal?.balance;
  const balText = side === "buy" ? `${balance(Number(formatUnits(payBal?.balance ?? 0n, decimals)))} ${pay?.symbol ?? ""}` : `${balance(sharesN)} ${b.symbol}`;
  const setSideTo = (next: "buy" | "sell") => {
    setSide(next);
    setAmount("");
    setDone(null);
  };
  const preset = (v: string) => {
    setAmount(v);
    setDone(null);
  };
  const fraction = (pct: bigint) => formatUnits((shares * pct) / 100n, 18);
  const cta = `btn btn-cta ${styles.cta}`;

  return (
    <div className={styles.card} data-testid="trade-panel">
      <div className={styles.position}>
        <span className={styles.positionLabel}>Your position</span>
        <span className={styles.positionValue} data-empty={!w.account || shares === 0n}>
          {w.account && shares > 0n ? `${balance(sharesN)} ${b.symbol}` : "—"}
        </span>
        {w.account && shares > 0n && <span className={styles.positionUsd}>≈ {usd(sharesN * b.navPerShare)}</span>}
      </div>

      <div className={styles.sides} role="group" aria-label="Side">
        <button className={styles.side} aria-pressed={side === "buy"} onClick={() => setSideTo("buy")}>
          Buy
        </button>
        <button className={styles.side} aria-pressed={side === "sell"} onClick={() => setSideTo("sell")}>
          Sell
        </button>
      </div>

      {side === "buy" && tripped && (
        <div className="notice notice-neg" data-testid="state-tripped">
          <strong>Breaker tripped — sell only.</strong>{" "}
          {b.breaker.tripped
            ? "The market-risk circuit closed buying for this basket. It reopens by itself after eight healthy beats; selling and redeeming stay open."
            : "The market-risk circuit sees an unhealthy market now (see the breaker facts below): its next beat trips the basket, so buying is closed. Selling and redeeming stay open."}
        </div>
      )}
      {side === "buy" && heldStockClosed && (
        <div className="notice notice-warn" data-testid="state-closed">
          <strong>{stocksClosed ? "US market closed" : "Stock price unavailable"} — no live price for a stock this basket holds.</strong>{" "}
          Outside the session, xStocks are priced by their own Uniswap pools, but only while a pool trades steadily near its last
          Chainlink price. Until then nobody can buy in, so no one takes the reopening gap from the holders
          {stocksClosed ? <> (the session reopens in {countdown(reopen - t)})</> : null}. Redeeming in kind stays open.
        </div>
      )}
      {!tripped && !heldStockClosed && poolPriced && (
        <div className="notice notice-info" data-testid="state-pool-priced">
          <strong>{stocksClosed ? "Weekend pricing." : "Pool pricing."}</strong> Chainlink&apos;s stock prices rest outside the US
          session, but the xStocks pools keep trading: they are priced at their own pool&apos;s current price (accepted within 1% of its one-hour average), and the trade-policy
          circuit holds each leg to 1.5% of it on a buy, 2% on a sell.
        </div>
      )}
      {side === "buy" && !tripped && stocksClosed && !heldStockClosed && !poolPriced && !noEligible && (
        <div className="notice notice-info">
          <strong>US market closed.</strong> New money goes to the coins that trade now; the stocks catch up when they have a price.
        </div>
      )}
      {side === "buy" && !tripped && noEligible && !heldStockClosed && (
        <div className="notice notice-warn">
          <strong>No coin is eligible for new money right now</strong> (stale feeds or pools away from their oracle).
        </div>
      )}
      {side === "sell" && sellBlocked && (
        <div className="notice notice-warn" data-testid="state-closed-sell">
          <strong>No live price for a stock this basket holds{stocksClosed ? ` (US market closed until ${utcMoment(reopen)})` : ""}.</strong>{" "}
          Its legs cannot be sold until its pool prices it again. You can always redeem in kind: your shares become the underlying
          xStocks, pro rata.
        </div>
      )}

      <div className={styles.fieldLabel}>
        <span>{side === "buy" ? "You spend" : "You sell"}</span>
        <span className={styles.labelRight}>
          {w.account && <span className={`${styles.bal} num`}>{balText}</span>}
          <button
            className={styles.max}
            disabled={!w.account || !maxValue}
            onClick={() => maxValue !== undefined && preset(formatUnits(maxValue, decimals))}
            title={w.account ? `Use your whole balance (${balText})` : "Connect a wallet to use your balance"}
          >
            Max
          </button>
        </span>
      </div>
      <div className={styles.field} data-over={insufficient || undefined}>
        <input
          className={`${styles.input} num`}
          inputMode="decimal"
          placeholder="0.0"
          value={amount}
          onChange={(e) => {
            const v = e.target.value.replace(",", ".");
            if (/^\d*\.?\d*$/.test(v)) setAmount(v);
            setDone(null);
          }}
          aria-label="Amount"
          data-testid="amount"
        />
        {side === "buy" ? (
          <PaySelect payTokens={payTokens} value={pay?.address} onChange={setPayAddr} />
        ) : (
          <span className={styles.unit}>{b.symbol}</span>
        )}
      </div>
      <div className={styles.chips}>
        {/* dollar presets on the buy side: every pay token is a dollar stablecoin */}
        {side === "buy"
          ? [25, 50, 100].map((n) => (
              <button key={n} className={styles.chip} onClick={() => preset(String(n))}>
                ${n}
              </button>
            ))
          : ([25n, 50n, 100n] as const).map((pct) => (
              <button key={pct.toString()} className={styles.chip} disabled={shares === 0n} onClick={() => preset(fraction(pct))}>
                {pct === 100n ? "All" : `${pct}%`}
              </button>
            ))}
      </div>
      <div className={styles.fieldLabel}>
        <span>You receive</span>
        {side === "buy" && inUsd > 0 && <span className={`${styles.bal} num`}>for ≈ {usd(inUsd)}</span>}
        {side === "sell" && <PaySelect payTokens={payTokens} value={pay?.address} onChange={setPayAddr} small />}
      </div>
      <div className={styles.receive}>
        <span className={styles.receiveValue} data-empty={!quote} data-testid="quote">
          {quoting ? <span className="spin" /> : quote ? <>≈ {outLabel}</> : "—"}
        </span>
        <span className={styles.unit}>{quote ? usd(outUsd) : side === "buy" ? `of ${b.name}` : pay?.symbol}</span>
      </div>
      {quote && (
        <div className={styles.status}>
          {quote.simulated ? (
            <span className="pos">● Simulated on chain: router.{side}() via eth_call, every circuit verdict included</span>
          ) : quote.error ? (
            <span className="neg">Simulation reverted: {errorText(quote.error)}</span>
          ) : (
            <span className="muted">Estimate from NAV less 0.30%. {w.account ? "Approve to simulate the exact trade." : "Connect to simulate the exact trade."}</span>
          )}
        </div>
      )}

      <div className={styles.settings}>
        <span>Slippage limit</span>
        <div className="seg">
          {[0.5, 1, 2].map((sl) => (
            <button key={sl} aria-pressed={slippage === sl} onClick={() => setSlippage(sl)}>
              {sl}%
            </button>
          ))}
        </div>
      </div>
      {quote && (
        <dl className={`kv xsmall ${styles.details}`}>
          <dt>{side === "buy" ? "Minimum shares" : "Minimum out"}</dt>
          <dd className="num">
            {side === "buy"
              ? qty(Number(formatUnits(applySlippage(quote.out, slippage), 18)))
              : qty(Number(formatUnits(applySlippage(quote.out, slippage), pay?.decimals ?? 6)))}
          </dd>
          <dt>Protocol fee</dt>
          <dd className="num">{usd(inUsd * FEE)}</dd>
        </dl>
      )}
      <p className={styles.note}>Includes the 0.30% fee, a third of it to the strategy&apos;s creator.</p>

      {!w.account ? (
        <button className={cta} onClick={() => w.setPickerOpen(true)}>
          Connect wallet
        </button>
      ) : side === "buy" && buyBlocked ? (
        <button className={cta} disabled>
          {tripped ? "Buying closed" : heldStockClosed || stocksClosed ? "Market closed" : "No eligible coin"}
        </button>
      ) : parsed === 0n ? (
        <button className={cta} disabled>
          Enter an amount
        </button>
      ) : insufficient ? (
        <button className={cta} disabled>
          Insufficient {side === "buy" ? pay?.symbol : b.symbol}
        </button>
      ) : needsApproval ? (
        <button className={cta} onClick={approve} disabled={!!busy} data-testid="approve">
          {busy === "approve" && <span className="spin" />} Approve {side === "buy" ? pay?.symbol : b.symbol}
        </button>
      ) : (
        <button
          className={cta}
          onClick={trade}
          disabled={!!busy || quoting || (side === "sell" && sellBlocked) || !!quote?.error}
          data-testid="submit"
        >
          {busy === "trade" && <span className="spin" />}
          {side === "buy" ? `Buy ${b.symbol}` : `Sell for ${pay?.symbol}`}
        </button>
      )}

      {w.account && (shareBal?.balance ?? 0n) > 0n && (side === "sell" || tripped) && (
        <button className={`btn btn-ghost btn-block ${styles.redeem}`} onClick={redeem} disabled={!!busy} data-testid="redeem">
          {busy === "redeem" && <span className="spin" />}
          Redeem in kind{side === "sell" && parsed > 0n ? "" : " (all shares)"}
        </button>
      )}

      {steps.length > 0 && busy && (
        <div className="notice notice-info">
          {steps.map((s) => (
            <div key={s.label} className="row">
              {s.done ? "✓" : <span className="spin" />} {s.label}
              {s.hash ? <span className="mono xsmall muted">{s.hash.slice(0, 10)}…</span> : <span className="muted">confirm in your wallet</span>}
            </div>
          ))}
        </div>
      )}
      {error && (
        <div className="notice notice-neg" role="alert" data-testid="trade-error">
          {error}
        </div>
      )}
      {done && (
        <div className="notice notice-pos" data-testid="trade-done">
          <strong>{done.kind === "buy" ? "Bought." : done.kind === "sell" ? "Sold." : "Redeemed in kind."}</strong>{" "}
          {done.kind !== "redeem" ? (
            <>
              Every leg was judged by the TapeOut trade-policy circuit.{" "}
              <Link className="link" href={`/tx/${done.hash}`} data-testid="proof-link">
                See the proof →
              </Link>
            </>
          ) : (
            <>The coins are in your wallet.</>
          )}
          {!IS_LOCAL && (
            <>
              {" "}
              <a className="link" href={explorerTx(done.hash)} target="_blank" rel="noreferrer">
                OKLink
              </a>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function PaySelect({
  payTokens,
  value,
  onChange,
  small,
}: {
  payTokens: Markets["list"];
  value?: Address;
  onChange: (a: Address) => void;
  small?: boolean;
}) {
  const cur = payTokens.find((p) => p.address === value);
  return (
    <span className={styles.unit} style={small ? { textTransform: "none", letterSpacing: 0 } : undefined}>
      {cur && !small && <AssetLogo meta={cur.meta} size={18} />}
      <select value={value} onChange={(e) => onChange(e.target.value as Address)} aria-label="Pay token" data-testid="pay-token">
        {payTokens.map((p) => (
          <option key={p.address} value={p.address}>
            {p.symbol}
          </option>
        ))}
      </select>
    </span>
  );
}
