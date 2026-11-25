"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";

import { DealCashNeeded } from "@/components/deals/deal-cash-needed";
import { DealCashOnCash } from "@/components/deals/deal-cash-on-cash";
import { DealMath } from "@/components/deals/deal-math";
import { ScoreFactorChips } from "@/components/deals/score-factor-chips";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import type { ClientDetail, Reaction, RecommendedDeal } from "@/lib/api/types";
import { formatMoney, settingLabels } from "@/lib/format";
import { cn } from "@/lib/utils";

export function RecommendedDealCard({
  deal,
  client,
  reaction,
}: {
  deal: RecommendedDeal;
  client: ClientDetail;
  reaction?: Reaction;
}) {
  const [mathOpen, setMathOpen] = useState(false);
  const details = [
    deal.market,
    deal.setting && settingLabels[deal.setting],
    deal.bedrooms !== null && `${deal.bedrooms} bd`,
    deal.baths !== null && `${deal.baths} ba`,
    deal.lot_acres !== null && `${deal.lot_acres} ac`,
    formatMoney(deal.purchase_price),
  ].filter(Boolean);
  const fitScore = Math.min(99, Math.max(1, Math.round(deal.score)));
  const explanation = deal.explanation
    .map((phrase) => (/[.!?"]$/.test(phrase) ? phrase : `${phrase}.`))
    .join(" ");

  return (
    <Card className="gap-0 py-0 [--card-spacing:--spacing(5)]">
      <Collapsible open={mathOpen} onOpenChange={setMathOpen}>
        <CardHeader className="flex items-start gap-4 pt-5">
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

        <CardContent className="grid gap-4 py-4.5 sm:grid-cols-3">
          <DealCashNeeded deal={deal} client={client} />
          <DealCashOnCash deal={deal} />
        </CardContent>

        <CardContent className="flex flex-col gap-3 pb-4.5">
          <p className="text-sm/relaxed text-pretty text-foreground/90">{explanation}</p>
          <ScoreFactorChips factors={deal.score_factors} />
        </CardContent>

        <CollapsibleContent className="px-5 pb-4.5">
          <DealMath deal={deal} client={client} />
        </CollapsibleContent>

        <Separator className="bg-muted" />
        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="-ml-2" />}>
            <ChevronDownIcon
              data-icon="inline-start"
              className={cn("transition-transform", mathOpen && "rotate-180")}
            />
            {mathOpen ? "Hide the math" : "Show the math"}
          </CollapsibleTrigger>
        </div>
      </Collapsible>
    </Card>
  );
}
