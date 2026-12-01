import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { Footer, Header } from "@/components/Shell";
import { WalletProvider } from "@/lib/wallet";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], weight: "variable", variable: "--font-instrument-sans", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Darwin on X Layer | Index baskets of tokenized stocks and crypto", template: "%s | Darwin on X Layer" },
  description:
    "One token, a whole strategy: index baskets of tokenized US stocks and crypto on X Layer, every trade governed by public TapeOut circuits.",
};

export const viewport: Viewport = { themeColor: "#b8924f" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${instrumentSans.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <WalletProvider>
          {/* The production frame: the nav sits on the gold gradient, the cream panel below holds
              (and scrolls) the page. */}
          <div className="frame frame-gradient">
            <div className="frame-nav">
              <Header />
            </div>
            <div className="frame-panel" id="panel">
              <main>{children}</main>
              <Footer />
            </div>
          </div>
        </WalletProvider>
      </body>
    </html>
  );
}
