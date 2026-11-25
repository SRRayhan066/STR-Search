"use client";

import { useState } from "react";

import { useClientFeedback } from "@/components/clients/client-feedback";
import { RecommendedDealCard } from "@/components/deals/recommended-deal-card";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { ClientDetail, Reaction, RecommendedDeal } from "@/lib/api/types";

const INITIAL_COUNT = 5;

export function RecommendedDeals({
  deals,
  client,
}: {
  deals: RecommendedDeal[];
  client: ClientDetail;
}) {
  const [showAll, setShowAll] = useState(false);
  const { previousRanks } = useClientFeedback();

  if (deals.length === 0) {
    return (
      <Empty className="border bg-background">
        <EmptyHeader>
          <EmptyTitle>No deals pass every hard rule for this client</EmptyTitle>
          <EmptyDescription>See the Excluded tab for the rule each deal broke.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const latestReaction = new Map<string, Reaction>();
  for (const item of client.feedback) {
    if (!latestReaction.has(item.deal_id)) {
      latestReaction.set(item.deal_id, item.reaction);
    }
  }
  const order = deals.map((deal) => deal.deal_id);
  const visible = showAll ? deals : deals.slice(0, INITIAL_COUNT);
  const hidden = deals.length - visible.length;

  return (
    <div className="flex flex-col gap-3">
      {visible.map((deal) => {
        const previousRank = previousRanks?.[deal.deal_id];
        return (
          <RecommendedDealCard
            key={deal.deal_id}
            deal={deal}
            client={client}
            order={order}
            reaction={latestReaction.get(deal.deal_id)}
            rankChange={previousRank === undefined ? 0 : previousRank - deal.rank}
          />
        );
      })}
      {hidden > 0 && (
        <Button
          variant="outline"
          className="h-10 border-dashed bg-transparent text-foreground/80"
          onClick={() => setShowAll(true)}
        >
          Show {hidden} more ranked {hidden === 1 ? "deal" : "deals"}
        </Button>
      )}
    </div>
  );
}
