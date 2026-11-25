import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  ClientProfileCard,
  ClientProfileCardSkeleton,
} from "@/components/clients/client-profile-card";
import { getClient, getRecommendations } from "@/lib/mock";

export async function generateMetadata({
  params,
}: PageProps<"/clients/[id]">): Promise<Metadata> {
  const { id } = await params;
  const client = await getClient(id);
  return { title: client?.name ?? "Client not found" };
}

export default function Page({ params }: PageProps<"/clients/[id]">) {
  return (
    <Suspense fallback={<ClientProfileCardSkeleton />}>
      <ClientView params={params} />
    </Suspense>
  );
}

async function ClientView({ params }: Pick<PageProps<"/clients/[id]">, "params">) {
  const { id } = await params;
  const [client, recommendations] = await Promise.all([getClient(id), getRecommendations(id)]);

  if (!client || !recommendations) {
    notFound();
  }

  return <ClientProfileCard client={client} recommendations={recommendations} />;
}
