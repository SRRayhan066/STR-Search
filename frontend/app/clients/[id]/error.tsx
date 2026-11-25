"use client";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

export default function ClientError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Empty className="border bg-background">
      <EmptyHeader>
        <EmptyTitle>Couldn&apos;t load this client</EmptyTitle>
        <EmptyDescription>
          The backend didn&apos;t respond or returned an error. Check that it&apos;s running, then
          try again.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm" onClick={() => retry()}>
          Try again
        </Button>
      </EmptyContent>
    </Empty>
  );
}
