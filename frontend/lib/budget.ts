import type { ClientDetail } from "@/lib/api/types";

export const FLEXIBLE_BUDGET_STRETCH = 1.1;

export function budgetLimit(client: Pick<ClientDetail, "budget" | "budget_flexibility">): number {
  return client.budget_flexibility === "flexible"
    ? client.budget * FLEXIBLE_BUDGET_STRETCH
    : client.budget;
}
