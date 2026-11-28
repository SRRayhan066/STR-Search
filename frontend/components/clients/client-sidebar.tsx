import { connection } from "next/server";
import { Suspense } from "react";

import { ClientList } from "@/components/clients/client-list";
import { ClientSidebarHeader } from "@/components/clients/client-sidebar-header";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { getClients } from "@/lib/api/client";
import type { ClientSummary } from "@/lib/api/types";

export function ClientSidebar() {
  return (
    <Sidebar
      collapsible="none"
      className="sticky top-(--header-height) h-[calc(100svh-var(--header-height))] shrink-0 border-r"
    >
      <Suspense fallback={<ClientSidebarSkeleton />}>
        <ClientSidebarContent />
      </Suspense>
    </Sidebar>
  );
}

async function ClientSidebarContent() {
  await connection();
  let clients: ClientSummary[];
  try {
    clients = await getClients();
  } catch {
    return (
      <>
        <ClientSidebarHeader />
        <SidebarContent>
          <Empty className="px-3 py-6">
            <EmptyHeader>
              <EmptyTitle>Couldn&apos;t load clients</EmptyTitle>
              <EmptyDescription className="text-xs">
                The backend didn&apos;t respond. Check that it&apos;s running, then reload.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </SidebarContent>
      </>
    );
  }
  return <ClientList clients={clients} />;
}

function ClientSidebarSkeleton() {
  return (
    <>
      <ClientSidebarHeader>
        <Skeleton className="h-9 w-full rounded-lg" />
      </ClientSidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-1.5">
            {Array.from({ length: 6 }, (_, i) => (
              <SidebarMenuItem
                key={i}
                className="flex flex-col gap-2 rounded-lg border border-sidebar-border/60 px-3 py-2.75"
              >
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-44" />
                <Skeleton className="h-3 w-32" />
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}
