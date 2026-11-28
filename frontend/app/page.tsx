import { Users } from "lucide-react";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function Page() {
  return (
    <Empty className="py-24">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Users />
        </EmptyMedia>
        <EmptyTitle>Select a client</EmptyTitle>
        <EmptyDescription>
          Pick a client from the list to see their ranked deals.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
