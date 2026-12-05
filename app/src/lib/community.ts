import type { BasketInfo } from "./data";

export type CommunitySort = "tvl" | "volume" | "newest";

export const COMMUNITY_SORTS: { id: CommunitySort; label: string }[] = [
  { id: "tvl", label: "Largest" },
  { id: "volume", label: "Most traded" },
  { id: "newest", label: "Newest" },
];

/**
 * The baskets launched from the studio by anyone but Darwin, in the order asked. `baskets` comes in
 * launch order (studio.allBaskets), so the newest are last.
 */
export function rankCommunity(baskets: BasketInfo[], sort: CommunitySort = "tvl"): BasketInfo[] {
  const list = baskets.map((b, i) => ({ b, i })).filter(({ b }) => !b.official && b.genuine);
  list.sort((x, y) => {
    if (sort === "newest") return y.i - x.i;
    if (sort === "volume") return y.b.volumeUsd - x.b.volumeUsd || y.b.navUsd - x.b.navUsd || y.i - x.i;
    return y.b.navUsd - x.b.navUsd || y.b.volumeUsd - x.b.volumeUsd || y.i - x.i;
  });
  return list.map(({ b }) => b);
}

/** Case-insensitive match on the name, the symbol or the address. */
export function matchesQuery(b: BasketInfo, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return b.name.toLowerCase().includes(q) || b.symbol.toLowerCase().includes(q) || b.address.toLowerCase() === q;
}
