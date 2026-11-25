import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <div className="flex flex-col gap-1">
        <h1 className="text-base font-semibold">Client not found</h1>
        <p className="text-sm text-muted-foreground">There is no client with that ID.</p>
      </div>
      <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
        Back to clients
      </Button>
    </div>
  );
}
