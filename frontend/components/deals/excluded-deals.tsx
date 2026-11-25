import { Fragment } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import type { ExcludedDeal, HardRule } from "@/lib/api/types";
import { formatMoney, formatPercent, ruleLabels } from "@/lib/format";
import { cn } from "@/lib/utils";

const rules: HardRule[] = ["budget", "market", "bedrooms", "returns"];

const ruleDotStyles: Record<HardRule, string> = {
  budget: "bg-rule-budget",
  market: "bg-muted-foreground",
  bedrooms: "bg-rule-bedrooms",
  returns: "bg-destructive",
};

const ruleBadgeStyles: Record<HardRule, string> = {
  budget: "bg-rule-budget/10 text-rule-budget",
  market: "bg-muted text-foreground/80",
  bedrooms: "bg-rule-bedrooms/10 text-rule-bedrooms",
  returns: "bg-destructive/10 text-destructive",
};

const footnote =
  "Hard rules are checked before ranking and never change with feedback or inferred signals.";

export function ExcludedDeals({ deals }: { deals: ExcludedDeal[] }) {
  if (deals.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <Empty className="border bg-background">
          <EmptyHeader>
            <EmptyTitle>Every deal passes this client&apos;s hard rules</EmptyTitle>
            <EmptyDescription>All deals are ranked on the Recommended tab.</EmptyDescription>
          </EmptyHeader>
        </Empty>
        <p className="text-xs/normal text-muted-foreground">{footnote}</p>
      </div>
    );
  }

  const summary = rules
    .map((rule) => ({
      rule,
      count: deals.filter((deal) => deal.rules.some((broken) => broken.rule === rule)).length,
    }))
    .filter((item) => item.count > 0);

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap gap-2" aria-label="Excluded deals by rule">
        {summary.map(({ rule, count }) => (
          <li key={rule}>
            <Badge
              variant="outline"
              className="h-auto gap-1.5 rounded-md bg-background px-2.5 py-1 text-[12.5px] font-normal"
            >
              <span className={cn("size-1.75 rounded-xs", ruleDotStyles[rule])} aria-hidden />
              {ruleLabels[rule]}
              <span className="font-semibold tabular-nums">{count}</span>
            </Badge>
          </li>
        ))}
      </ul>

      <Card className="gap-0 py-0">
        {deals.map((deal, index) => (
          <Fragment key={deal.deal_id}>
            {index > 0 && <Separator className="bg-muted" />}
            <ExcludedDealRow deal={deal} />
          </Fragment>
        ))}
      </Card>

      <p className="text-xs/normal text-muted-foreground">{footnote}</p>
    </div>
  );
}

function ExcludedDealRow({ deal }: { deal: ExcludedDeal }) {
  const details = [
    deal.market,
    deal.bedrooms !== null && `${deal.bedrooms} bd`,
    formatMoney(deal.purchase_price),
    `cash needed ${formatMoney(deal.cash_needed)}`,
    `low CoC ${formatPercent(deal.coc_low, 1)}`,
  ].filter(Boolean);

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-3 px-5 py-4">
      <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-0.5">
        <div className="flex items-baseline gap-2">
          <h3 className="text-sm font-semibold">
            {deal.city}, {deal.state}
          </h3>
          <span className="font-mono text-xs text-muted-foreground">{deal.deal_id}</span>
        </div>
        <p className="text-[12.5px] text-muted-foreground">{details.join(" · ")}</p>
      </div>
      <ul className="flex min-w-0 flex-[2_1_320px] flex-col gap-2">
        {deal.rules.map((broken) => (
          <li key={broken.detail} className="flex items-start gap-2.5">
            <Badge className={cn("shrink-0 rounded-md", ruleBadgeStyles[broken.rule])}>
              {ruleLabels[broken.rule]}
            </Badge>
            <span className="text-[13px]/normal text-pretty text-foreground/80">{broken.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
