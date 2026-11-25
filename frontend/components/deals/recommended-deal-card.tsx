import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Reaction, RecommendedDeal } from "@/lib/api/types";
import { formatMoney, settingLabels } from "@/lib/format";
import { cn } from "@/lib/utils";

export function RecommendedDealCard({
  deal,
  reaction,
}: {
  deal: RecommendedDeal;
  reaction?: Reaction;
}) {
  const details = [
    deal.market,
    deal.setting && settingLabels[deal.setting],
    deal.bedrooms !== null && `${deal.bedrooms} bd`,
    deal.baths !== null && `${deal.baths} ba`,
    deal.lot_acres !== null && `${deal.lot_acres} ac`,
    formatMoney(deal.purchase_price),
  ].filter(Boolean);
  const fitScore = Math.min(99, Math.max(1, Math.round(deal.score)));

  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardHeader className="flex items-start gap-4">
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-lg text-[15px] font-semibold tabular-nums",
            deal.rank === 1 ? "bg-foreground text-background" : "bg-muted text-foreground",
          )}
          aria-label={`Rank ${deal.rank}`}
        >
          {deal.rank}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <CardTitle className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold">
              {deal.city}, {deal.state}
            </h3>
            <span className="font-mono text-xs font-normal text-muted-foreground">
              {deal.deal_id}
            </span>
            {deal.turnkey && (
              <Badge variant="outline" className="rounded-sm text-[11.5px] text-foreground/80">
                Turnkey
              </Badge>
            )}
            {reaction === "up" && (
              <Badge className="rounded-sm bg-positive/10 text-[11.5px] text-positive">
                Client liked
              </Badge>
            )}
            {reaction === "down" && (
              <Badge variant="destructive" className="rounded-sm text-[11.5px]">
                Client passed
              </Badge>
            )}
          </CardTitle>
          <CardDescription className="text-[13px]">{details.join(" · ")}</CardDescription>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <span className="text-xl leading-tight font-semibold tabular-nums">{fitScore}</span>
          <span className="text-[11px] text-muted-foreground">fit score</span>
        </div>
      </CardHeader>
    </Card>
  );
}
