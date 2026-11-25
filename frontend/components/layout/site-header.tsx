import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-(--header-height) shrink-0 items-center justify-between gap-4 border-b bg-background px-5">
      <div className="flex items-center gap-2.5 whitespace-nowrap">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-[7px] bg-foreground text-[13px] font-semibold text-background">
            S
          </span>
          <span className="text-[15px] font-semibold">STR Search</span>
        </Link>
        <span className="hidden text-muted-foreground/50 sm:inline" aria-hidden>
          /
        </span>
        <span className="hidden text-sm text-muted-foreground sm:inline">Deal Desk</span>
      </div>
      <div className="flex items-center gap-2 text-[13px] whitespace-nowrap text-muted-foreground">
        <span className="size-1.75 rounded-full bg-success" aria-hidden />
        <span>Acquisitions rep</span>
      </div>
    </header>
  );
}
