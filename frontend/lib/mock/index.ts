// Dummy versions of the API calls. They return the same types (and are async, like a
// fetch) so components won't change when Task 23 swaps these for the real lib/api calls.

import type { ClientDetail, ClientSummary, Recommendations } from "@/lib/api/types";

import { clientDetails, clientSummaries } from "./clients";
import { recommendations } from "./recommendations";

/** GET /clients */
export async function getClients(): Promise<ClientSummary[]> {
  return clientSummaries;
}

/** GET /clients/{id}. Returns null where the API would answer 404. */
export async function getClient(id: string): Promise<ClientDetail | null> {
  return clientDetails[id] ?? null;
}

/** GET /clients/{id}/recommendations. Returns null where the API would answer 404. */
export async function getRecommendations(id: string): Promise<Recommendations | null> {
  return recommendations[id] ?? null;
}
