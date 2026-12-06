"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { asset } from "@/lib/basePath";
import { LogoFull } from "./Logo";
import { WalletButton } from "./Wallet";
import { DEPLOYMENT, IS_LOCAL, RPC_URL, explorerAddress } from "@/lib/deployment";
import { short } from "@/lib/format";
import styles from "./Shell.module.css";

const LINKS = [
  { href: "/", label: "Baskets" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/studio", label: "Studio" },
  { href: "/circuits", label: "Circuits" },
];

export function Header() {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" || path.startsWith("/basket") || path.startsWith("/tx") : path.startsWith(href));
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label="Darwin on X Layer, all baskets">
          <LogoFull className={styles.logo} />
        </Link>
        <nav className={styles.nav} aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={active(l.href) ? styles.active : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className={styles.right}>
          {IS_LOCAL ? (
            <span className={styles.net} title={`Reading ${RPC_URL}`}>
              <span className="dot" /> Local fork
            </span>
          ) : (
            <span className={styles.net} title="X Layer mainnet, chain 196">
              {/* eslint-disable-next-line @next/next/no-img-element -- static logo */}
              <img src={asset("/logos/OKB.png")} alt="" width={20} height={20} className={styles.chain} /> X Layer
            </span>
          )}
          <WalletButton />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footInner}`}>
        <div className="stack-s">
          <LogoFull className={styles.footLogo} />
          <p className="small muted" style={{ maxWidth: 420 }}>
            Index baskets of tokenized stocks and crypto on X Layer. Every trade is judged by public TapeOut circuits, in
            the same transaction. Nobody holds your funds: the DEX is the liquidity.
          </p>
        </div>
        {DEPLOYMENT && (
          <dl className={styles.addrs}>
            {(
              [
                ["Router", DEPLOYMENT.router],
                ["Studio", DEPLOYMENT.studio],
                ["Guard", DEPLOYMENT.guard],
                ["Oracle", DEPLOYMENT.oracle],
                ["TapeOut processor", DEPLOYMENT.processor],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  <a className="mono" href={explorerAddress(v)} target="_blank" rel="noreferrer">
                    {short(v)}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </footer>
  );
}
