"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BasketCard, BasketCardSkeleton } from "@/components/BasketCard";
import { ErrorBox, NotDeployed } from "@/components/ui";
import { COMMUNITY_SORTS, matchesQuery, rankCommunity, type CommunitySort } from "@/lib/community";
import { DEPLOYMENT } from "@/lib/deployment";
import { useBaskets } from "@/lib/hooks";
import styles from "./Community.module.css";

export function CommunityView() {
  const q = useBaskets();
  const [sort, setSort] = useState<CommunitySort>("tvl");
  const [query, setQuery] = useState("");
  const all = useMemo(() => (q.data ? rankCommunity(q.data.baskets, sort) : []), [q.data, sort]);
  const shown = all.filter((b) => matchesQuery(b, query));

  if (!DEPLOYMENT) return <NotDeployed />;
  if (q.error) return <ErrorBox error={q.error} retry={q.refresh} />;

  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.sorts} role="group" aria-label="Sort">
          {COMMUNITY_SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`btn btn-s ${sort === s.id ? "" : "btn-ghost"}`}
              aria-pressed={sort === s.id}
              onClick={() => setSort(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <input
          className={`input ${styles.search}`}
          type="search"
          placeholder="Search a name or symbol"
          aria-label="Search community baskets"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          data-testid="community-search"
        />
      </div>

      {q.data && (
        <p className={styles.count}>
          {query.trim() ? `${shown.length} of ${all.length}` : all.length} {all.length === 1 ? "basket" : "baskets"}
        </p>
      )}

      <div className={styles.grid} data-testid="community-grid">
        {!q.data && [0, 1, 2, 3].map((i) => <BasketCardSkeleton key={i} />)}
        {shown.map((b) => (
          <BasketCard key={b.address} b={b} chainTime={q.data!.markets.chainTime} />
        ))}
      </div>

      {q.data && all.length === 0 && (
        <div className={styles.empty}>
          <p>No community basket yet. Pick your assets and weights, and one transaction launches yours.</p>
          <Link href="/studio" className="btn">
            Open the Studio
          </Link>
        </div>
      )}
      {q.data && all.length > 0 && shown.length === 0 && <p className={styles.none}>No basket matches “{query.trim()}”.</p>}
    </>
  );
}
