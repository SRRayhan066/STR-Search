import React from "react";

export default async function Page() {
  return (
    <div className="flex flex-col items-center gap-1 py-24 text-center">
      <h1 className="text-base font-semibold">No clients yet</h1>
      <p className="text-sm text-muted-foreground">
        Clients appear here once they have been onboarded.
      </p>
    </div>
  );
}
