import { CalendarClockIcon, MapPinIcon, PhoneIcon, TriangleAlertIcon } from "lucide-react";
import { Fragment } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { ClientSignal, Insights, RepAlert } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function featureName(feature: string): string {
  return feature.replaceAll("_", " ");
}

function source(item: Pick<ClientSignal, "source_kind" | "source_ref">): string {
  return item.source_kind === "call"
    ? `Call, ${formatDate(item.source_ref)}`
    : `Comment on ${item.source_ref}`;
}

function Quote({ item }: { item: Pick<ClientSignal, "quote" | "source_kind" | "source_ref"> }) {
  return (
    <p className="text-[13px] text-muted-foreground">
      “{item.quote}” <span className="whitespace-nowrap">· {source(item)}</span>
    </p>
  );
}

function Alerts({ alerts }: { alerts: RepAlert[] }) {
  return (
    <Card className="gap-0 border-destructive/30 py-0">
      {alerts.map((alert, index) => (
        <Fragment key={`${alert.source_ref}-${index}`}>
          {index > 0 && <Separator className="bg-muted" />}
          <div className="flex items-start gap-3.5 px-5 py-3.5">
            <span className="grid size-7.5 shrink-0 place-items-center rounded-[7px] bg-destructive/10 text-destructive">
              {alert.kind === "deadline" ? (
                <CalendarClockIcon className="size-4" />
              ) : (
                <TriangleAlertIcon className="size-4" />
              )}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-sm font-medium">
                {alert.message}
                {alert.due_date && (
                  <Badge variant="destructive" className="ml-2 rounded-sm text-[11.5px]">
                    Due {formatDate(alert.due_date)}
                  </Badge>
                )}
              </p>
              <Quote item={alert} />
            </div>
          </div>
        </Fragment>
      ))}
    </Card>
  );
}

function WhereToBuy({ insights }: { insights: Insights }) {
  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <MapPinIcon className="size-4 text-muted-foreground" />
          Where to buy
        </CardTitle>
        <CardDescription>
          Markets with houses that pass every hard rule, best fit first.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {insights.where_to_buy.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No market has a house that passes every hard rule for this client yet.
          </p>
        ) : (
          <ol className="grid gap-3 md:grid-cols-3">
            {insights.where_to_buy.map((market, index) => (
              <li key={market.market} className="flex flex-col gap-2 rounded-lg border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">{index + 1}</span>
                  <span className="font-semibold">{market.market}</span>
                  <span className="text-xs text-muted-foreground">{market.state}</span>
                  {market.preferred && (
                    <Badge variant="outline" className="rounded-sm text-[11px]">
                      On their list
                    </Badge>
                  )}
                </div>
                <ul className="flex list-disc flex-col gap-1 pl-4 text-[13px] text-muted-foreground">
                  {market.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
                <p className="mt-auto font-mono text-[11px] text-muted-foreground">
                  {market.deal_ids.join(" · ")}
                </p>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

function Signals({ insights }: { insights: Insights }) {
  const empty = insights.signals.length === 0 && insights.other.length === 0;
  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardTitle className="text-base">What the client said</CardTitle>
        <CardDescription>
          Read by AI from calls and comments. Each note shows the client&apos;s exact words.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {empty && <p className="text-sm text-muted-foreground">No notes yet.</p>}
        {insights.signals.map((signal, index) => (
          <div key={`${signal.feature}-${index}`} className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                className={cn(
                  "rounded-sm text-[11.5px]",
                  signal.sentiment === "wants"
                    ? "bg-positive/10 text-positive"
                    : "bg-destructive/10 text-destructive",
                )}
              >
                {signal.sentiment === "wants" ? "Wants" : "Avoids"}
              </Badge>
              <span className="text-sm font-medium capitalize">{featureName(signal.feature)}</span>
              <Badge variant="outline" className="rounded-sm text-[11px] text-muted-foreground">
                {signal.origin}
              </Badge>
            </div>
            <Quote item={signal} />
          </div>
        ))}
        {insights.other.length > 0 && (
          <>
            <Separator className="bg-muted" />
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Other mentions · not scored
            </p>
            {insights.other.map((signal, index) => (
              <Quote key={`other-${index}`} item={signal} />
            ))}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function Calls({ insights }: { insights: Insights }) {
  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <PhoneIcon className="size-4 text-muted-foreground" />
          Call summaries
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {insights.calls.length === 0 ? (
          <p className="text-sm text-muted-foreground">No calls recorded.</p>
        ) : (
          insights.calls.map((call) => (
            <div key={call.call_date} className="flex flex-col gap-0.5">
              <span className="text-xs font-medium text-muted-foreground">
                {formatDate(call.call_date)}
              </span>
              <p className="text-sm">{call.summary}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function ClientInsights({ insights }: { insights: Insights }) {
  return (
    <div className="flex flex-col gap-4">
      {insights.alerts.length > 0 && <Alerts alerts={insights.alerts} />}
      <WhereToBuy insights={insights} />
      <Signals insights={insights} />
      <Calls insights={insights} />
    </div>
  );
}
