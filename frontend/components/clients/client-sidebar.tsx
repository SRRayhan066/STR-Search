import { Suspense } from "react";

import { ClientSummaryCard } from "@/components/clients/client-summary-card";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { getClients } from "@/lib/mock";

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
  const clients = await getClients();

  return (
    <>
      <ClientSidebarHeader count={`${clients.length} of ${clients.length}`} />
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-0.5">
            {clients.map((client) => (
              <SidebarMenuItem key={client.id}>
                <SidebarMenuButton className="h-auto rounded-lg px-3 py-2.75">
                  <ClientSummaryCard client={client} />
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}

function ClientSidebarHeader({ count }: { count?: string }) {
  return (
    <SidebarHeader className="flex-row items-baseline justify-between border-b border-muted px-4 pt-5 pb-3">
      <h2 className="text-[15px] font-semibold">Clients</h2>
      {count && <span className="text-xs text-muted-foreground">{count}</span>}
    </SidebarHeader>
  );
}

function ClientSidebarSkeleton() {
  return (
    <>
      <ClientSidebarHeader />
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-0.5">
            {Array.from({ length: 6 }, (_, i) => (
              <SidebarMenuItem key={i} className="flex flex-col gap-2 px-3 py-2.75">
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
