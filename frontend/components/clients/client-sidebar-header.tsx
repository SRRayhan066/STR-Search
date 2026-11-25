import type { ReactNode } from "react";

import { SidebarHeader } from "@/components/ui/sidebar";

export function ClientSidebarHeader({
  count,
  children,
}: {
  count?: string;
  children?: ReactNode;
}) {
  return (
    <SidebarHeader className="gap-3 border-b border-muted px-4 pt-5 pb-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[15px] font-semibold">Clients</h2>
        {count && <span className="text-xs text-muted-foreground">{count}</span>}
      </div>
      {children}
    </SidebarHeader>
  );
}
