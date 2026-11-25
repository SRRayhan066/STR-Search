"use client";

import { createContext, type ReactNode, useContext, useState } from "react";

import type { FeedbackItem, Reaction } from "@/lib/api/types";

type NewFeedback = { deal_id: string; reaction: Reaction; comment: string };

type ClientFeedbackContextValue = {
  saved: FeedbackItem[];
  addFeedback: (feedback: NewFeedback) => FeedbackItem;
};

const ClientFeedbackContext = createContext<ClientFeedbackContextValue | null>(null);

export function ClientFeedbackProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<FeedbackItem[]>([]);

  function addFeedback({ deal_id, reaction, comment }: NewFeedback): FeedbackItem {
    const item: FeedbackItem = {
      id: -(saved.length + 1),
      deal_id,
      reaction,
      comment: comment.trim() || null,
      created_at: new Date().toLocaleDateString("en-CA"),
    };
    setSaved((current) => [item, ...current]);
    return item;
  }

  return (
    <ClientFeedbackContext.Provider value={{ saved, addFeedback }}>
      {children}
    </ClientFeedbackContext.Provider>
  );
}

export function useClientFeedback(): ClientFeedbackContextValue {
  const context = useContext(ClientFeedbackContext);
  if (!context) {
    throw new Error("useClientFeedback must be used inside ClientFeedbackProvider.");
  }
  return context;
}

export function FeedbackCount({ initial }: { initial: number }) {
  const { saved } = useClientFeedback();
  return <>{initial + saved.length}</>;
}
