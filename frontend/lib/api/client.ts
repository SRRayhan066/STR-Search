import type {
  ClientDetail,
  ClientSummary,
  FeedbackInput,
  FeedbackOut,
  Insights,
  Recommendations,
} from "@/lib/api/types";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function apiBaseUrl(): string {
  const url = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (!url) {
    throw new Error("Set API_URL (or NEXT_PUBLIC_API_URL) to the FastAPI backend URL.");
  }
  return url.replace(/\/+$/, "");
}

async function errorDetail(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object" && "detail" in body && typeof body.detail === "string") {
      return body.detail;
    }
  } catch {}
  return `${response.status} ${response.statusText}`;
}

const REQUEST_TIMEOUT_MS = 15_000;

async function send(path: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new ApiError(504, "The backend took too long to respond.");
    }
    throw new ApiError(503, "The backend could not be reached.");
  }
  if (!response.ok) {
    throw new ApiError(response.status, await errorDetail(response));
  }
  return response;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await send(path, init);
  return (await response.json()) as T;
}

async function orNullOn404<T>(promise: Promise<T>): Promise<T | null> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export function getClients(): Promise<ClientSummary[]> {
  return request<ClientSummary[]>("/clients");
}

export function getClient(id: string): Promise<ClientDetail | null> {
  return orNullOn404(request<ClientDetail>(`/clients/${encodeURIComponent(id)}`));
}

export function getRecommendations(id: string): Promise<Recommendations | null> {
  return orNullOn404(request<Recommendations>(`/clients/${encodeURIComponent(id)}/recommendations`));
}

export function getInsights(id: string): Promise<Insights | null> {
  return orNullOn404(request<Insights>(`/clients/${encodeURIComponent(id)}/insights`));
}

export function postFeedback(input: FeedbackInput): Promise<FeedbackOut> {
  return request<FeedbackOut>("/feedback", { method: "POST", body: JSON.stringify(input) });
}

export async function deleteFeedback(feedbackId: number): Promise<void> {
  await send(`/feedback/${feedbackId}`, { method: "DELETE" });
}

export async function clearReaction(clientId: string, dealId: string): Promise<void> {
  await send(
    `/clients/${encodeURIComponent(clientId)}/deals/${encodeURIComponent(dealId)}/feedback`,
    { method: "DELETE" },
  );
}
