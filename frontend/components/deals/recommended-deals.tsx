import { RecommendedDealCard } from "@/components/deals/recommended-deal-card";
import type { FeedbackItem, Reaction, RecommendedDeal } from "@/lib/api/types";

export function RecommendedDeals({
  deals,
  feedback,
}: {
  deals: RecommendedDeal[];
  feedback: FeedbackItem[];
}) {
  const latestReaction = new Map<string, Reaction>();
  for (const item of feedback) {
    if (!latestReaction.has(item.deal_id)) {
      latestReaction.set(item.deal_id, item.reaction);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {deals.map((deal) => (
        <RecommendedDealCard
          key={deal.deal_id}
          deal={deal}
          reaction={latestReaction.get(deal.deal_id)}
        />
      ))}
    </div>
  );
}
