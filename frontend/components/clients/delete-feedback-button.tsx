"use client";

import { XIcon } from "lucide-react";
import { useState, useTransition } from "react";

import { deleteFeedback } from "@/app/clients/[id]/actions";
import { useClientFeedback } from "@/components/clients/client-feedback";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import type { FeedbackItem } from "@/lib/api/types";
import { describeMove } from "@/lib/feedback";

export function DeleteFeedbackButton({
  clientId,
  item,
  place,
  order,
}: {
  clientId: string;
  item: FeedbackItem;
  place: string;
  order: string[];
}) {
  const [open, setOpen] = useState(false);
  const [deleting, startDeleting] = useTransition();
  const { recordChange } = useClientFeedback();
  const reaction = item.reaction === "up" ? "thumbs up" : "thumbs down";

  function confirmDelete() {
    startDeleting(async () => {
      const result = await deleteFeedback({
        clientId,
        feedbackId: item.id,
        dealId: item.deal_id,
        previousOrder: order,
      });
      if (!result.ok) {
        toast.add({ title: "Couldn't delete feedback", description: result.error, type: "error" });
        return;
      }
      const previousIndex = order.indexOf(item.deal_id);
      recordChange(order);
      setOpen(false);
      toast.add({
        title: "Feedback deleted · recommendations refreshed",
        description: describeMove(
          place,
          previousIndex === -1 ? null : previousIndex + 1,
          result.newRank,
          result.movedCount,
        ),
        timeout: 5000,
      });
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !deleting && setOpen(next)}>
      <Button
        variant="ghost"
        size="icon-xs"
        className="-mt-0.5 -mr-1.5 text-muted-foreground hover:text-destructive"
        aria-label={`Delete feedback on ${item.deal_id}`}
        onClick={() => setOpen(true)}
      >
        <XIcon />
      </Button>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this feedback?</AlertDialogTitle>
          <AlertDialogDescription>
            The {reaction} on {item.deal_id} ({place}) will be removed and the recommendations
            re-ranked. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={deleting} onClick={confirmDelete}>
            {deleting && <Spinner data-icon="inline-start" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
