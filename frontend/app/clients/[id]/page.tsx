import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getClient } from "@/lib/mock";

export async function generateMetadata({
  params,
}: PageProps<"/clients/[id]">): Promise<Metadata> {
  const { id } = await params;
  const client = await getClient(id);
  return { title: client?.name ?? "Client not found" };
}

export default function Page({ params }: PageProps<"/clients/[id]">) {
  return (
    <Suspense fallback={<ClientSkeleton />}>
      <ClientView params={params} />
    </Suspense>
  );
}

async function ClientView({ params }: Pick<PageProps<"/clients/[id]">, "params">) {
  const { id } = await params;
  const client = await getClient(id);

  if (!client) {
    notFound();
  }

  return (
    <div className="flex items-baseline gap-2.5">
      <h1 className="text-2xl font-semibold tracking-tight">{client.name}</h1>
      <span className="font-mono text-xs text-muted-foreground">{client.id}</span>
    </div>
  );
}

function ClientSkeleton() {
  return (
    <div className="flex items-baseline gap-2.5">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-10" />
    </div>
  );
}
