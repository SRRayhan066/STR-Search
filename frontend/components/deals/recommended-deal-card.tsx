"use client";

import { ChevronDownIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import { type SubmitEvent, useId, useState, useTransition } from "react";

import {
  clearReaction as clearReactionAction,
  saveFeedback as saveFeedbackAction,
} from "@/app/clients/[id]/actions";
import { useClientFeedback } from "@/components/clients/client-feedback";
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Field, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { ClientDetail, Reaction, RecommendedDeal } from "@/lib/api/types";
import { describeMove } from "@/lib/feedback";
import { formatMoney, settingLabels } from "@/lib/format";
import { cn } from "@/lib/utils";

export function RecommendedDealCard({
  deal,
  client,
  order,
  reaction,
  rankChange,
}: {
  deal: RecommendedDeal;
  client: ClientDetail;
  order: string[];
  reaction?: Reaction;
  rankChange: number;
}) {
  const [mathOpen, setMathOpen] = useState(false);
  const [draftReaction, setDraftReaction] = useState<Reaction | null>(null);
  const [comment, setComment] = useState("");
  const [saving, startSaving] = useTransition();
  const [clearing, startClearing] = useTransition();
  const commentId = useId();
  const firstName = client.name.split(" ")[0];
  const place = `${deal.city}, ${deal.state}`;
  const { recordChange } = useClientFeedback();
  const shownReaction = draftReaction ?? reaction ?? null;

  function selectReaction(next: Reaction | null) {
    setDraftReaction(next);
    if (!next) {
      setComment("");
    }
  }

  function pressThumb(next: Reaction | null) {
    if (draftReaction) {
      selectReaction(next === null || next === reaction ? null : next);
      return;
    }
    if (next === null) {
      clearReaction();
      return;
    }
    selectReaction(next);
  }

  function clearReaction() {
    startClearing(async () => {
      const result = await clearReactionAction({
        clientId: client.id,
        dealId: deal.deal_id,
        previousOrder: order,
      });
      if (!result.ok) {
        toast.add({ title: "Couldn't remove the reaction", description: result.error, type: "error" });
        return;
      }
      recordChange(order);
      toast.add({
        title: "Reaction removed · recommendations refreshed",
        description: describeMove(place, deal.rank, result.newRank, result.movedCount),
        timeout: 5000,
      });
    });
  }

  function saveFeedback(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftReaction) {
      return;
    }
    const reactionToSave = draftReaction;
    startSaving(async () => {
      const result = await saveFeedbackAction({
        clientId: client.id,
        dealId: deal.deal_id,
        reaction: reactionToSave,
        comment,
        previousOrder: order,
      });
      if (!result.ok) {
        toast.add({ title: "Couldn't save feedback", description: result.error, type: "error" });
        return;
      }
      recordChange(order, result.feedbackId);
      selectReaction(null);
      toast.add({
        title: "Feedback saved · recommendations refreshed",
        description: describeMove(place, deal.rank, result.newRank, result.movedCount),
        timeout: 5000,
      });
    });
  }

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
              deal.rank === 1
                ? "bg-foreground text-background"
                : "bg-muted text-foreground",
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
                <Badge
                  variant="outline"
                  className="rounded-sm text-[11.5px] text-foreground/80"
                >
                  Turnkey
                </Badge>
              )}
              {reaction === "up" && (
                <Badge className="rounded-sm bg-positive/10 text-[11.5px] text-positive">
                  Client liked
                </Badge>
              )}
              {reaction === "down" && (
                <Badge
                  variant="destructive"
                  className="rounded-sm text-[11.5px]"
                >
                  Client passed
                </Badge>
              )}
              {rankChange !== 0 && (
                <Badge
                  className={cn(
                    "rounded-sm font-mono text-[11.5px] font-semibold",
                    rankChange > 0
                      ? "bg-positive/10 text-positive"
                      : "bg-destructive/10 text-destructive",
                  )}
                  aria-label={`${rankChange > 0 ? "Up" : "Down"} ${Math.abs(rankChange)} since the last feedback`}
                >
                  {rankChange > 0 ? `↑${rankChange}` : `↓${-rankChange}`}
                </Badge>
              )}
              {deal.part_a_rank !== deal.rank && (
                <Badge
                  variant="outline"
                  className="rounded-sm font-mono text-[11.5px] text-muted-foreground"
                  aria-label={`Rank ${deal.part_a_rank} without what the client said`}
                >
                  Part A #{deal.part_a_rank}
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="text-[13px]">
              {details.join(" · ")}
            </CardDescription>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-0.5">
            <span className="text-xl leading-tight font-semibold tabular-nums">
              {fitScore}
            </span>
            <span className="text-[11px] text-muted-foreground">fit score</span>
          </div>
        </CardHeader>

        <CardContent className="grid gap-4 py-4.5 sm:grid-cols-3">
          <DealCashNeeded deal={deal} client={client} />
          <DealCashOnCash deal={deal} />
        </CardContent>

        <CardContent className="flex flex-col gap-3 pb-4.5">
          <p className="text-sm/relaxed text-pretty text-foreground/90">
            {explanation}
          </p>
          <ScoreFactorChips factors={deal.score_factors} />
        </CardContent>

        <CollapsibleContent className="px-5 pb-4.5">
          <DealMath deal={deal} client={client} />
        </CollapsibleContent>

        <Separator className="bg-muted" />
        <div className="flex flex-col gap-3 px-5 py-3">
          <div className="flex items-center justify-between gap-3">
            <CollapsibleTrigger
              render={<Button variant="ghost" size="sm" className="-ml-2" />}
            >
              <ChevronDownIcon
                data-icon="inline-start"
                className={cn("transition-transform", mathOpen && "rotate-180")}
              />
              {mathOpen ? "Hide the math" : "Show the math"}
            </CollapsibleTrigger>
            <div className="flex items-center gap-2">
              {clearing && <Spinner className="size-3.5 text-muted-foreground" />}
              <span className="text-xs text-muted-foreground">
                {clearing ? "Removing reaction" : "Client reaction"}
              </span>
              <ToggleGroup
                value={shownReaction ? [shownReaction] : []}
                onValueChange={(values) => pressThumb(toReaction(values[0]))}
                disabled={saving || clearing}
                variant="outline"
                size="sm"
                spacing={1.5}
                aria-label="Client reaction"
              >
                <ToggleGroupItem
                  value="up"
                  aria-label={reaction === "up" && !draftReaction ? "Remove thumbs up" : "Thumbs up"}
                  className="h-8 w-8.5 aria-pressed:border-positive aria-pressed:bg-positive aria-pressed:text-background aria-pressed:hover:bg-positive/90"
                >
                  <ThumbsUpIcon />
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="down"
                  aria-label={reaction === "down" && !draftReaction ? "Remove thumbs down" : "Thumbs down"}
                  className="h-8 w-8.5 aria-pressed:border-destructive aria-pressed:bg-destructive aria-pressed:text-background aria-pressed:hover:bg-destructive/90"
                >
                  <ThumbsDownIcon />
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
          {draftReaction && (
            <form onSubmit={saveFeedback} className="flex flex-col gap-2">
              <Field className="gap-2">
                <FieldLabel
                  htmlFor={commentId}
                  className="text-xs font-normal text-foreground/70"
                >
                  {reaction
                    ? `Change ${firstName}'s reaction to a thumbs ${draftReaction}. This replaces the thumbs ${reaction}.`
                    : draftReaction === "up"
                      ? `Thumbs up from ${firstName}. Add a comment?`
                      : `Thumbs down from ${firstName}. What didn't work?`}
                </FieldLabel>
                <Textarea
                  id={commentId}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={2}
                  placeholder="Optional comment, e.g. “Backyard too small for a hot tub”"
                  className="min-h-0 text-[13px]"
                />
              </Field>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => selectReaction(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={saving}>
                  {saving && <Spinner data-icon="inline-start" />}
                  Save feedback
                </Button>
              </div>
            </form>
          )}
        </div>
      </Collapsible>
    </Card>
  );
}

function toReaction(value: unknown): Reaction | null {
  return value === "up" || value === "down" ? value : null;
}
