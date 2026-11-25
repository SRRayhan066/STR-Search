import { FocusBadge } from "@/components/clients/focus-badge";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ClientDetail, Recommendations, Setting } from "@/lib/api/types";
import { formatMoney, formatPercent, settingLabels } from "@/lib/format";

const FLEXIBLE_BUDGET_STRETCH = 1.1;

export function ClientProfileCard({
  client,
  recommendations,
}: {
  client: ClientDetail;
  recommendations: Recommendations;
}) {
  const unsure = client.market_preferences.length === 0;
  const stats = [
    { label: "Ranked deals", value: recommendations.recommended.length },
    { label: "Excluded", value: recommendations.excluded.length },
    { label: "Reactions", value: client.feedback.length },
  ];
  const settings = (Object.keys(client.setting_rank) as Setting[])
    .sort((a, b) => client.setting_rank[a] - client.setting_rank[b])
    .map((setting) => settingLabels[setting]);
  const details = [
    {
      label: "Budget",
      value: formatMoney(client.budget),
      sub:
        client.budget_flexibility === "flexible"
          ? `Flexible · up to ${formatMoney(client.budget * FLEXIBLE_BUDGET_STRETCH)}`
          : "Strict",
    },
    {
      label: "Down payment",
      value: formatPercent(client.down_payment_pct),
      sub: "30-yr fixed financing",
    },
    {
      label: "Co-hosting fee",
      value: formatPercent(client.cohost_fee_pct),
      sub: client.cohost_fee_pct > 0 ? "Of gross revenue" : "Self-managing",
    },
    { label: "Min. bedrooms", value: String(client.min_bedrooms), sub: "Hard rule" },
    {
      label: "Renovation appetite",
      value: capitalize(client.renovation_appetite),
      sub: "",
    },
    { label: "Setting ranking", value: settings[0], sub: `then ${settings.slice(1).join(", ")}` },
  ];

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader className="gap-2">
        <CardTitle className="flex flex-wrap items-baseline gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight">{client.name}</h1>
          <span className="font-mono text-xs font-normal text-muted-foreground">{client.id}</span>
        </CardTitle>
        <CardDescription className="flex flex-wrap gap-1.5">
          <FocusBadge focus={client.main_focus} prefix="Focus: " />
          {unsure && (
            <Badge
              variant="outline"
              className="rounded-sm border-dashed border-muted-foreground/50 text-foreground/80"
            >
              Unsure where to buy
            </Badge>
          )}
        </CardDescription>
        <CardAction>
          <dl className="flex gap-7">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-0.5">
                <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                <dd className="text-[22px] leading-tight font-semibold tabular-nums">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </CardAction>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-x-6 gap-y-4">
          {details.map((detail) => (
            <div key={detail.label} className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">{detail.label}</dt>
              <dd className="text-sm font-medium">{detail.value}</dd>
              {detail.sub && <dd className="text-xs text-muted-foreground">{detail.sub}</dd>}
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function ClientProfileCardSkeleton() {
  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader className="gap-2">
        <div className="flex items-baseline gap-2.5">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-10" />
        </div>
        <Skeleton className="h-5 w-32" />
        <CardAction className="flex gap-7">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <Skeleton className="h-6 w-10" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </CardAction>
      </CardHeader>
      <CardContent className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-x-6 gap-y-4">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
