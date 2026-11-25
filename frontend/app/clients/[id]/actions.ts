"use server";

import { refresh } from "next/cache";

import {
  clearReaction as clearReactionRequest,
  deleteFeedback as deleteFeedbackRequest,
  getRecommendations,
  postFeedback,
} from "@/lib/api/client";
import type { Reaction } from "@/lib/api/types";

type Reranked = { newRank: number | null; movedCount: number };

type Failure = { ok: false; error: string };

export type SaveFeedbackResult = ({ ok: true; feedbackId: number } & Reranked) | Failure;

export type RemoveFeedbackResult = ({ ok: true } & Reranked) | Failure;

async function rerank(clientId: string, dealId: string, previousOrder: string[]): Promise<Reranked> {
  const recommendations = await getRecommendations(clientId);
  const order = recommendations?.recommended.map((deal) => deal.deal_id) ?? [];
  const rankIndex = order.indexOf(dealId);
  const movedCount = order.filter(
    (orderedId, index) => previousOrder.indexOf(orderedId) !== index,
  ).length;
  refresh();
  return { newRank: rankIndex === -1 ? null : rankIndex + 1, movedCount };
}

function failure(error: unknown, fallback: string): Failure {
  return { ok: false, error: error instanceof Error ? error.message : fallback };
}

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
    const reranked = await rerank(input.clientId, input.dealId, input.previousOrder);
    return { ok: true, feedbackId: saved.id, ...reranked };
  } catch (error) {
    return failure(error, "The feedback could not be saved.");
  }
}

export async function clearReaction(input: {
  clientId: string;
  dealId: string;
  previousOrder: string[];
}): Promise<RemoveFeedbackResult> {
  try {
    await clearReactionRequest(input.clientId, input.dealId);
    const reranked = await rerank(input.clientId, input.dealId, input.previousOrder);
    return { ok: true, ...reranked };
  } catch (error) {
    return failure(error, "The reaction could not be removed.");
  }
}

export async function deleteFeedback(input: {
  clientId: string;
  feedbackId: number;
  dealId: string;
  previousOrder: string[];
}): Promise<RemoveFeedbackResult> {
  try {
    await deleteFeedbackRequest(input.feedbackId);
    const reranked = await rerank(input.clientId, input.dealId, input.previousOrder);
    return { ok: true, ...reranked };
  } catch (error) {
    return failure(error, "The feedback could not be deleted.");
  }
}
