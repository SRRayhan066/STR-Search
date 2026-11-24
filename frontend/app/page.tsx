import { redirect } from "next/navigation";

import { getClients } from "@/lib/mock";

export default async function Page() {
  const clients = await getClients();

  if (clients.length > 0) {
    redirect(`/clients/${clients[0].id}`);
  }

  return (
    <div className="flex flex-col items-center gap-1 py-24 text-center">
      <h1 className="text-base font-semibold">No clients yet</h1>
      <p className="text-sm text-muted-foreground">
        Clients appear here once they have been onboarded.
      </p>
    </div>
  );
}
