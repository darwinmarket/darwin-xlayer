import type { Metadata } from "next";
import { CommunityView } from "./CommunityView";

export const metadata: Metadata = { title: "Community baskets" };

export default function Page() {
  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Community</span>
          <h1 className="h1" style={{ marginTop: 6 }}>
            Community baskets
          </h1>
          <p className="lead" style={{ marginTop: 10 }}>
            Strategies launched by anyone from the Studio. Each one has its own methodology circuit, and every trade is judged by the same
            trade-policy circuit as Darwin&apos;s baskets.
          </p>
        </div>
      </div>
      <CommunityView />
    </div>
  );
}
