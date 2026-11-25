"use server";

import { refresh } from "next/cache";

import { getRecommendations, postFeedback } from "@/lib/api/client";
import type { Reaction } from "@/lib/api/types";

export type SaveFeedbackResult =
  | { ok: true; feedbackId: number; newRank: number | null; movedCount: number }
  | { ok: false; error: string };

export async function saveFeedback(input: {
  clientId: string;
  dealId: string;
  reaction: Reaction;
  comment: string;
  previousOrder: string[];
}): Promise<SaveFeedbackResult> {
  if (input.reaction !== "up" && input.reaction !== "down") {
    return { ok: false, error: "Reaction must be a thumbs up or a thumbs down." };
  }

  try {
    const saved = await postFeedback({
      client_id: input.clientId,
      deal_id: input.dealId,
      reaction: input.reaction,
      comment: input.comment.trim() || null,
    });
    const recommendations = await getRecommendations(input.clientId);
    const order = recommendations?.recommended.map((deal) => deal.deal_id) ?? [];
    const rankIndex = order.indexOf(input.dealId);
    const movedCount = order.filter(
      (dealId, index) => input.previousOrder.indexOf(dealId) !== index,
    ).length;

    refresh();
    return {
      ok: true,
      feedbackId: saved.id,
      newRank: rankIndex === -1 ? null : rankIndex + 1,
      movedCount,
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "The feedback could not be saved.",
    };
  }
}
