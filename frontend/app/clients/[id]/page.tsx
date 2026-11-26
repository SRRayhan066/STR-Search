import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ClientFeedbackProvider } from "@/components/clients/client-feedback";
import {
  ClientProfileCard,
  ClientProfileCardSkeleton,
} from "@/components/clients/client-profile-card";
import { ClientTabs, ClientTabsSkeleton } from "@/components/clients/client-tabs";
import { getClient, getInsights, getRecommendations } from "@/lib/api/client";

export async function generateMetadata({
  params,
}: PageProps<"/clients/[id]">): Promise<Metadata> {
  const { id } = await params;
  try {
    const client = await getClient(id);
    return { title: client?.name ?? "Client not found" };
  } catch {
    return {};
  }
}

export default function Page({ params }: PageProps<"/clients/[id]">) {
  return (
    <Suspense
      fallback={
        <>
          <ClientProfileCardSkeleton />
          <ClientTabsSkeleton />
        </>
      }
    >
      <ClientView params={params} />
    </Suspense>
  );
}

async function ClientView({ params }: Pick<PageProps<"/clients/[id]">, "params">) {
  const { id } = await params;
  const [client, recommendations, insights] = await Promise.all([
    getClient(id),
    getRecommendations(id),
    getInsights(id),
  ]);

  if (!client || !recommendations || !insights) {
    notFound();
  }

  return (
    <ClientFeedbackProvider>
      <ClientProfileCard client={client} recommendations={recommendations} />
      <ClientTabs client={client} recommendations={recommendations} insights={insights} />
    </ClientFeedbackProvider>
  );
}
