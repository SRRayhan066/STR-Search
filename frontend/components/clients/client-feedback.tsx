"use client";

import { createContext, type ReactNode, useContext, useState } from "react";

type ClientFeedbackContextValue = {
  newFeedbackIds: number[];
  previousRanks: Record<string, number> | null;
  recordSave: (feedbackId: number, previousOrder: string[]) => void;
};

const ClientFeedbackContext = createContext<ClientFeedbackContextValue | null>(null);

export function ClientFeedbackProvider({ children }: { children: ReactNode }) {
  const [newFeedbackIds, setNewFeedbackIds] = useState<number[]>([]);
  const [previousRanks, setPreviousRanks] = useState<Record<string, number> | null>(null);

  function recordSave(feedbackId: number, previousOrder: string[]) {
    setNewFeedbackIds((ids) => [feedbackId, ...ids]);
    setPreviousRanks(Object.fromEntries(previousOrder.map((dealId, index) => [dealId, index + 1])));
  }

  return (
    <ClientFeedbackContext.Provider value={{ newFeedbackIds, previousRanks, recordSave }}>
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
