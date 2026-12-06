"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/basePath";
import { IS_LOCAL, xLayer } from "@/lib/deployment";
import { short } from "@/lib/format";
import { useWallet } from "@/lib/wallet";

export function WalletButton() {
  const w = useWallet();
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  if (!w.account) {
    return (
      <ConnectButton testId="connect" />
    );
  }
  const wrong = w.chainId !== xLayer.id;
  return (
    <div ref={ref} style={{ position: "relative" }}>
      {wrong ? (
        <button className="nav-connect" onClick={() => w.ensureChain().catch(() => {})}>
          Switch to X Layer
        </button>
      ) : (
        <button className="nav-pill" onClick={() => setMenu((v) => !v)} data-testid="account">
          {w.active?.info.icon ? (
            // eslint-disable-next-line @next/next/no-img-element -- wallet icons are data URIs
            <img src={w.active.info.icon} alt="" width={16} height={16} style={{ borderRadius: 4 }} />
          ) : (
            <span className="dot" style={{ color: "#7fd3a6" }} />
          )}
          <span>{short(w.account)}</span>
        </button>
      )}
      {menu && (
        <div className="nav-menu" role="menu">
          <div className="nav-menu-head">{w.active?.info.name}</div>
          <Link className="nav-menu-item" href="/portfolio" role="menuitem" onClick={() => setMenu(false)}>
            Portfolio
          </Link>
          <button
            className="nav-menu-item"
            role="menuitem"
            onClick={() => {
              navigator.clipboard?.writeText(w.account!).catch(() => {});
              setMenu(false);
            }}
          >
            Copy address
          </button>
          <button
            className="nav-menu-item danger"
            role="menuitem"
            onClick={() => {
              w.disconnect();
              setMenu(false);
            }}
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

/** The wallets offered, in this order. A wallet that is not installed links to its download page. */
const WALLETS = [
  { name: "OKX Wallet", rdns: "com.okex.wallet", icon: "/wallets/okx.svg", install: "https://web3.okx.com/download" },
  { name: "Rabby", rdns: "io.rabby", icon: "/wallets/rabby.svg", install: "https://rabby.io" },
  { name: "MetaMask", rdns: "io.metamask", icon: "/wallets/metamask.svg", install: "https://metamask.io/download" },
] as const;

/**
 * A "Connect wallet" button with its menu right under it: OKX Wallet, Rabby, MetaMask. On a local
 * fork, any other wallet the browser announces is listed too (the e2e test wallet).
 */
export function ConnectButton({
  className = "nav-connect",
  label = "Connect wallet",
  block = false,
  style,
  testId,
}: {
  className?: string;
  label?: string;
  block?: boolean;
  style?: React.CSSProperties;
  testId?: string;
}) {
  const w = useWallet();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  // a connection made from this menu closes it
  useEffect(() => {
    if (w.account) setOpen(false);
  }, [w.account]);

  const known = WALLETS.map((k) => ({ ...k, found: w.wallets.find((d) => d.info.rdns === k.rdns) }));
  const others = IS_LOCAL ? w.wallets.filter((d) => !WALLETS.some((k) => k.rdns === d.info.rdns)) : [];

  return (
    <div ref={ref} className={`wallet-anchor${block ? " wallet-anchor-block" : ""}`}>
      <button className={className} style={style} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu" data-testid={testId}>
        {w.connecting ? <span className="spin" /> : null}
        {label}
      </button>
      {open && (
        <div className="wallet-menu" role="menu" aria-label="Connect a wallet">
          {known.map((k) =>
            k.found ? (
              <button
                key={k.rdns}
                className="wallet-item"
                role="menuitem"
                onClick={() => w.connect(k.found)}
                disabled={w.connecting}
                data-testid={`wallet-${k.rdns}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static wallet logos */}
                <img src={asset(k.icon)} alt="" width={28} height={28} />
                <span>{k.name}</span>
              </button>
            ) : (
              <a key={k.rdns} className="wallet-item" role="menuitem" href={k.install} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element -- static wallet logos */}
                <img src={asset(k.icon)} alt="" width={28} height={28} />
                <span>{k.name}</span>
                <small>Install</small>
              </a>
            ),
          )}
          {others.map((d) => (
            <button
              key={d.info.uuid}
              className="wallet-item"
              role="menuitem"
              onClick={() => w.connect(d)}
              disabled={w.connecting}
              data-testid={`wallet-${d.info.rdns}`}
            >
              {d.info.icon ? (
                // eslint-disable-next-line @next/next/no-img-element -- wallet icons are data URIs
                <img src={d.info.icon} alt="" width={28} height={28} />
              ) : (
                <span className="wallet-letter">{d.info.name.slice(0, 1)}</span>
              )}
              <span>{d.info.name}</span>
            </button>
          ))}
          {w.error && <p className="wallet-error">{w.error}</p>}
        </div>
      )}
    </div>
  );
}
