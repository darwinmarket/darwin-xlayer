import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const sans = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://docs.darwin.market'),
  title: {
    template: 'Darwin on X Layer | %s',
    default: 'Darwin on X Layer | Documentation',
  },
  description:
    'Darwin on X Layer: index baskets of tokenized US stocks and crypto, bought and sold in one transaction on Uniswap, with every rule that moves money decided by a TapeOut circuit.',
  openGraph: {
    title: 'Darwin on X Layer | Documentation',
    description:
      'One token, a whole strategy: tokenized US stocks and crypto on X Layer, every trade judged on chain by TapeOut circuits.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${sans.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-bg text-fg antialiased">{children}</body>
    </html>
  );
}
