import type { RecommendedDeal } from "@/lib/api/types";
import { formatMoney, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

const cases = [
  { key: "low", label: "Low" },
  { key: "mid", label: "Mid" },
  { key: "high", label: "High" },
] as const;

export function DealCashOnCash({ deal }: { deal: RecommendedDeal }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
      <span className="text-xs text-muted-foreground">Cash-on-cash return</span>
      <dl className="grid grid-cols-3 overflow-hidden rounded-lg border">
        {cases.map(({ key, label }) => (
          <div
            key={key}
            className={cn(
              "flex flex-col-reverse gap-0.5 border-r border-muted px-3 py-2 last:border-r-0",
              key === "low" && "bg-muted/50",
            )}
          >
            <span className="text-[11.5px] text-muted-foreground tabular-nums">
              {formatMoney(deal.cash_flow[key])}/yr
            </span>
            <dd
              className={cn(
                "text-base font-semibold tabular-nums",
                deal.coc[key] < 0 && "text-destructive",
              )}
            >
              {formatPercent(deal.coc[key], 1)}
            </dd>
            <dt className="text-[11px] text-muted-foreground">{label}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}
