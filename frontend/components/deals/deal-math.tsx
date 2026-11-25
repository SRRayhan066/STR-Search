import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ClientDetail, RecommendedDeal } from "@/lib/api/types";
import { formatMoney, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

const cases = ["low", "mid", "high"] as const;

export function DealMath({ deal, client }: { deal: RecommendedDeal; client: ClientDetail }) {
  const b = deal.breakdown;
  const cashLines = [
    { label: `Down payment (${formatPercent(client.down_payment_pct)})`, value: b.down_payment },
    { label: `Closing costs (${formatPercent(b.closing_cost_pct, 1)})`, value: b.closing_costs },
    { label: `Setup ${formatMoney(b.setup_costs)} × 1.10 buffer`, value: b.setup_with_buffer },
  ];
  const flowRows = [
    { label: "Revenue", values: cases.map((c) => formatMoney(b.revenue[c])) },
    { label: "Operating expenses", values: cases.map(() => formatMoney(-b.annual_opex)) },
    {
      label: `Co-hosting (${formatPercent(client.cohost_fee_pct)})`,
      values: cases.map((c) => formatMoney(-b.cohost_fee[c])),
    },
    { label: "Debt service", values: cases.map(() => formatMoney(-b.debt_service)) },
    { label: "Cash flow", values: cases.map((c) => formatMoney(deal.cash_flow[c])), total: true },
    { label: "CoC", values: cases.map((c) => formatPercent(deal.coc[c], 1)), total: true },
  ];
  const comps = deal.comps.map((comp) => {
    const parts = [comp.bedrooms !== null && `${comp.bedrooms} bd`, comp.sleeps !== null && `sleeps ${comp.sleeps}`];
    return `${formatMoney(comp.revenue)} (${parts.filter(Boolean).join(", ")})`;
  });

  return (
    <div className="grid gap-5 rounded-[10px] border border-muted bg-muted/50 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <section className="flex flex-col gap-2">
        <h4 className="text-xs font-semibold">Cash needed</h4>
        <dl className="flex flex-col text-[13px]">
          {cashLines.map((line) => (
            <div key={line.label} className="flex justify-between gap-3 py-0.5">
              <dt className="text-foreground/70">{line.label}</dt>
              <dd className="tabular-nums">{formatMoney(line.value)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-3 border-t py-0.5 font-semibold">
            <dt className="text-foreground/70">Cash needed</dt>
            <dd className="tabular-nums">{formatMoney(deal.cash_needed)}</dd>
          </div>
        </dl>
        <p className="text-xs/normal text-muted-foreground">
          Setup: {b.setup_items.map((s) => `${s.item} ${formatMoney(s.cost)}`).join(" · ")}
        </p>
      </section>

      <section className="flex min-w-0 flex-col gap-2">
        <h4 className="text-xs font-semibold">Yearly cash flow</h4>
        <p className="text-xs text-muted-foreground">
          Debt service: {formatMoney(b.loan)} loan at {formatPercent(b.interest_rate, 2)}, 30-yr fixed ={" "}
          {formatMoney(b.debt_service)}/yr
        </p>
        <Table className="text-[12.5px] tabular-nums">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-auto px-0 py-1">
                <span className="sr-only">Line</span>
              </TableHead>
              {["Low", "Mid", "High"].map((label) => (
                <TableHead key={label} className="h-auto px-0 py-1 text-right font-normal text-muted-foreground">
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {flowRows.map((row) => (
              <TableRow key={row.label} className={cn("hover:bg-transparent", !row.total && "border-0")}>
                <TableCell className={cn("px-0 py-1 pr-3 text-foreground/70", row.total && "font-semibold")}>
                  {row.label}
                </TableCell>
                {row.values.map((value, i) => (
                  <TableCell
                    key={cases[i]}
                    className={cn("px-0 py-1 pl-3 text-right", row.total && "font-semibold")}
                  >
                    {value}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <section className="flex flex-col gap-2 lg:col-span-2">
        <h4 className="text-xs font-semibold">Analyst</h4>
        {deal.highlights.length > 0 && (
          <ul className="flex flex-col gap-1 text-[13px]/snug">
            {deal.highlights.map((highlight) => (
              <li key={highlight}>· {highlight}</li>
            ))}
          </ul>
        )}
        {deal.analyst_notes && (
          <p className="text-[13px]/snug text-foreground/70">{deal.analyst_notes}</p>
        )}
        <p className="text-xs/normal text-muted-foreground">
          {comps.length > 0 && <>Comps: {comps.join(" · ")}</>}
          {deal.est_year1_tax_savings !== null && (
            <>
              {comps.length > 0 && " · "}est. year-1 tax savings {formatMoney(deal.est_year1_tax_savings)}
            </>
          )}
        </p>
      </section>
    </div>
  );
}
