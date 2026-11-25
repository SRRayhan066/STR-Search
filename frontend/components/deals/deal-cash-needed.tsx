import { Progress } from "@/components/ui/progress";
import type { ClientDetail, RecommendedDeal } from "@/lib/api/types";
import { budgetLimit } from "@/lib/budget";
import { formatMoney, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

export function DealCashNeeded({ deal, client }: { deal: RecommendedDeal; client: ClientDetail }) {
  const ratio = deal.cash_needed / client.budget;
  const overBudget = ratio > 1;
  const share = Math.min(100, (deal.cash_needed / budgetLimit(client)) * 100);

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-muted-foreground">Cash needed</span>
      <span className="text-lg font-semibold tabular-nums">{formatMoney(deal.cash_needed)}</span>
      <Progress
        value={share}
        aria-label="Cash needed against the budget limit"
        className={cn(
          "[&_[data-slot=progress-track]]:h-1.5",
          overBudget && "[&_[data-slot=progress-indicator]]:bg-warning",
        )}
      />
      <span className="text-xs text-muted-foreground">
        {overBudget
          ? `${formatPercent(ratio)} of budget · within flexible limit`
          : `${formatPercent(ratio)} of ${formatMoney(client.budget)} budget`}
      </span>
    </div>
  );
}
