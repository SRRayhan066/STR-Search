import { FocusBadge } from "@/components/clients/focus-badge";
import type { ClientSummary } from "@/lib/api/types";
import { formatMoney } from "@/lib/format";

export function ClientSummaryCard({ client }: { client: ClientSummary }) {
  const markets = client.market_preferences.length
    ? client.market_preferences.join(", ")
    : "Unsure where to buy";

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-sm font-medium">{client.name}</span>
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground/70">{client.id}</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <FocusBadge focus={client.main_focus} />
        <span>
          {formatMoney(client.budget)} · {client.budget_flexibility}
        </span>
      </div>
      <p className="truncate text-xs text-muted-foreground">{markets}</p>
      <div className="flex gap-2.5 text-[11.5px] text-muted-foreground">
        <span>
          <span className="font-semibold text-foreground">{client.ranked_count}</span> ranked
        </span>
        <span>
          <span className="font-semibold text-foreground">{client.excluded_count}</span> excluded
        </span>
      </div>
    </div>
  );
}
