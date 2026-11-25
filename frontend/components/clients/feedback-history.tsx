"use client";

import { ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import { Fragment } from "react";

import { useClientFeedback } from "@/components/clients/client-feedback";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import type { FeedbackItem, Recommendations } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export function FeedbackHistory({
  feedback,
  recommendations,
}: {
  feedback: FeedbackItem[];
  recommendations: Recommendations;
}) {
  const { saved } = useClientFeedback();
  const savedIds = new Set(saved.map((item) => item.id));
  const history = [...saved, ...feedback];

  if (history.length === 0) {
    return (
      <Empty className="border bg-background">
        <EmptyHeader>
          <EmptyTitle>No feedback yet</EmptyTitle>
          <EmptyDescription>Reactions saved on the Recommended tab appear here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const places = new Map<string, string>();
  for (const deal of [...recommendations.recommended, ...recommendations.excluded]) {
    places.set(deal.deal_id, `${deal.city}, ${deal.state}`);
  }

  return (
    <Card className="gap-0 py-0">
      {history.map((item, index) => {
        const liked = item.reaction === "up";
        const isNew = savedIds.has(item.id);
        const Icon = liked ? ThumbsUpIcon : ThumbsDownIcon;
        return (
          <Fragment key={item.id}>
            {index > 0 && <Separator className="bg-muted" />}
            <div className={cn("flex items-start gap-3.5 px-5 py-3.5", isNew && "bg-muted/50")}>
              <span
                className={cn(
                  "grid size-7.5 shrink-0 place-items-center rounded-[7px]",
                  liked ? "bg-positive/10 text-positive" : "bg-destructive/10 text-destructive",
                )}
              >
                <Icon className="size-3.5" aria-hidden />
                <span className="sr-only">{liked ? "Thumbs up" : "Thumbs down"}</span>
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-xs font-medium">{item.deal_id}</span>
                  <span className="text-[12.5px] text-muted-foreground">
                    {places.get(item.deal_id) ?? "Earlier deal"}
                  </span>
                  {isNew && (
                    <Badge className="h-4 rounded-sm px-1.5 text-[10.5px] font-semibold">NEW</Badge>
                  )}
                </div>
                <p
                  className={cn(
                    "text-sm/snug",
                    item.comment ? "text-foreground" : "text-muted-foreground/70",
                  )}
                >
                  {item.comment ?? "No comment"}
                </p>
              </div>
              <time dateTime={item.created_at} className="shrink-0 text-xs text-muted-foreground">
                {formatDate(item.created_at)}
              </time>
            </div>
          </Fragment>
        );
      })}
    </Card>
  );
}
