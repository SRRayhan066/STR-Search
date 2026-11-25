import { FeedbackCount } from "@/components/clients/client-feedback";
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { ClientDetail, Recommendations, Setting } from "@/lib/api/types";
import { budgetLimit } from "@/lib/budget";
import { formatMoney, formatPercent, settingLabels } from "@/lib/format";
import { cn } from "@/lib/utils";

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
    { label: "Reactions", value: <FeedbackCount initial={client.feedback.length} /> },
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
          ? `Flexible · up to ${formatMoney(budgetLimit(client))}`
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
  const chipGroups = [
    { label: "Preferred markets", items: client.market_preferences, avoided: false },
    { label: "Avoid", items: client.avoid_markets, avoided: true },
    { label: "Wow factors", items: client.wow_factors, avoided: false },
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
      <CardContent className="flex flex-col gap-4.5">
        <dl className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-x-6 gap-y-4">
          {details.map((detail) => (
            <div key={detail.label} className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">{detail.label}</dt>
              <dd className="text-sm font-medium">{detail.value}</dd>
              {detail.sub && <dd className="text-xs text-muted-foreground">{detail.sub}</dd>}
            </div>
          ))}
        </dl>
        <Separator />
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-6 gap-y-4">
          {chipGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-2">
              <dt className="text-xs text-muted-foreground">{group.label}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {group.items.length > 0 ? (
                  group.items.map((item) => (
                    <Badge
                      key={item}
                      variant="outline"
                      className={cn(
                        "h-6 rounded-md px-2 text-[12.5px]",
                        group.avoided && "bg-muted/50 text-muted-foreground line-through",
                      )}
                    >
                      {item}
                    </Badge>
                  ))
                ) : (
                  <span className="text-[13px] text-muted-foreground/70">None given</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <section className="flex flex-col gap-1.5 rounded-lg border border-muted bg-muted/50 px-3.5 py-3">
          <h2 className="text-xs text-muted-foreground">Onboarding notes</h2>
          {client.notes ? (
            <p className="text-sm/normal text-pretty">{client.notes}</p>
          ) : (
            <p className="text-sm text-muted-foreground/70">No onboarding notes recorded.</p>
          )}
        </section>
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
      <CardContent className="flex flex-col gap-4.5">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-x-6 gap-y-4">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-28" />
            </div>
          ))}
        </div>
        <Separator />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-6 gap-y-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-6 w-40" />
            </div>
          ))}
        </div>
        <Skeleton className="h-16 w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}
