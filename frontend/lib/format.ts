import type { MainFocus } from "@/lib/api/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatMoney(value: number): string {
  return currency.format(value);
}

export const focusLabels: Record<MainFocus, string> = {
  cash_flow: "Cash flow",
  tax_savings: "Tax savings",
  appreciation: "Appreciation",
  lifestyle: "Lifestyle",
};
