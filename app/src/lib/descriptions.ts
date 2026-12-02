import type { BasketInfo } from "./data";

/** One line under a basket's name, as app.darwin.market writes them. Keyed by Darwin's own symbols. */
const DARWIN: Record<string, string> = {
  TECHdw: "NVIDIA, the Nasdaq 100, Apple, Alphabet and Tesla — the leaders of US tech, as xStocks.",
  COREdw: "The S&P 500 and the Nasdaq 100 — the core of the US stock market, as xStocks.",
  FRONTdw: "SpaceX, Tesla and NVIDIA — the companies building the frontier, as xStocks.",
  CRYPTOEQdw: "Circle, Strategy and Bitcoin — the companies betting on crypto, next to the coin itself.",
  OKXdw: "OKB, Bitcoin and Ether — the OKX ecosystem token next to the two largest coins.",
};

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

export function basketDescription(b: BasketInfo): string {
  if (b.official && DARWIN[b.symbol]) return DARWIN[b.symbol];
  const names = [...b.holdings].sort((x, y) => y.target - x.target).map((h) => h.meta.name);
  return `${list(names)} — ${b.official ? "a Darwin strategy" : "a community strategy"}.`;
}
