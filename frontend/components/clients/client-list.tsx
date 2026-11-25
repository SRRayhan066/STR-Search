"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";

import { ClientSidebarHeader } from "@/components/clients/client-sidebar-header";
import { ClientSummaryCard } from "@/components/clients/client-summary-card";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { ClientSummary, MainFocus } from "@/lib/api/types";

type ClientFilter = "all" | MainFocus | "unsure";

const filters: { value: ClientFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "cash_flow", label: "Cash flow" },
  { value: "tax_savings", label: "Tax" },
  { value: "appreciation", label: "Appreciation" },
  { value: "lifestyle", label: "Lifestyle" },
  { value: "unsure", label: "Unsure where" },
];

export function ClientList({ clients }: { clients: ClientSummary[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ClientFilter>("all");
  const visible = clients.filter(
    (client) => matchesFilter(client, filter) && matchesQuery(client, query),
  );

  function selectFilter(values: string[]) {
    const next = filters.find((option) => option.value === values[0]);
    if (next) {
      setFilter(next.value);
    }
  }

  function clearSearchAndFilter() {
    setQuery("");
    setFilter("all");
  }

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
        <ToggleGroup
          value={[filter]}
          onValueChange={selectFilter}
          variant="outline"
          size="sm"
          spacing={1.5}
          aria-label="Filter clients"
          className="w-full flex-wrap"
        >
          {filters.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="h-6.5 min-w-0 rounded-full bg-background px-2.5 text-xs text-foreground/80 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground/90"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </ClientSidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          {visible.length > 0 ? (
            <Suspense fallback={<ClientMenu clients={visible} />}>
              <ActiveClientMenu clients={visible} />
            </Suspense>
          ) : (
            <Empty className="gap-3 px-3 py-6">
              <EmptyHeader>
                <EmptyTitle>No clients match</EmptyTitle>
                <EmptyDescription className="text-xs">
                  Try a different search or filter.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="outline" size="sm" onClick={clearSearchAndFilter}>
                  Clear search and filter
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}

function ActiveClientMenu({ clients }: { clients: ClientSummary[] }) {
  const params = useParams<{ id?: string }>();
  return <ClientMenu clients={clients} activeId={params.id} />;
}

function ClientMenu({ clients, activeId }: { clients: ClientSummary[]; activeId?: string }) {
  return (
    <SidebarMenu className="gap-1.5">
      {clients.map((client) => {
        const active = client.id === activeId;
        return (
          <SidebarMenuItem key={client.id}>
            <SidebarMenuButton
              render={<Link href={`/clients/${client.id}`} />}
              isActive={active}
              aria-current={active ? "page" : undefined}
              className="h-auto rounded-lg border border-sidebar-border/60 px-3 py-2.75 data-active:border-sidebar-border"
            >
              <ClientSummaryCard client={client} />
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function matchesFilter(client: ClientSummary, filter: ClientFilter): boolean {
  if (filter === "all") {
    return true;
  }
  if (filter === "unsure") {
    return client.market_preferences.length === 0;
  }
  return client.main_focus === filter;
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
