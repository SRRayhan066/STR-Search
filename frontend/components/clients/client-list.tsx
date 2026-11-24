"use client";

import { SearchIcon } from "lucide-react";
import { useState } from "react";

import { ClientSidebarHeader } from "@/components/clients/client-sidebar-header";
import { ClientSummaryCard } from "@/components/clients/client-summary-card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { ClientSummary } from "@/lib/api/types";

export function ClientList({ clients }: { clients: ClientSummary[] }) {
  const [query, setQuery] = useState("");
  const visible = clients.filter((client) => matchesQuery(client, query));

  return (
    <>
      <ClientSidebarHeader count={`${visible.length} of ${clients.length}`}>
        <InputGroup className="h-9">
          <InputGroupInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, ID or market"
            aria-label="Search clients"
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
      </ClientSidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-0.5">
            {visible.map((client) => (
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

function matchesQuery(client: ClientSummary, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return [client.name, client.id, ...client.market_preferences].some((value) =>
    value.toLowerCase().includes(needle),
  );
}
