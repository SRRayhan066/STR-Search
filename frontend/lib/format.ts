import type { HardRule, MainFocus, Setting } from "@/lib/api/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatMoney(value: number): string {
  return currency.format(value);
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${months[month - 1]} ${day}, ${year}`;
}

export function formatPercent(fraction: number, digits = 0): string {
  return `${(fraction * 100).toFixed(digits)}%`;
}

export const ruleLabels: Record<HardRule, string> = {
  budget: "Over budget",
  market: "Avoided market",
  bedrooms: "Too few bedrooms",
  returns: "Doesn't pencil",
};

export const settingLabels: Record<Setting, string> = {
  lake_mountain: "Lake / mountain",
  beach_coastal: "Beach / coastal",
  urban_hybrid: "Urban / hybrid",
};

export const focusLabels: Record<MainFocus, string> = {
  cash_flow: "Cash flow",
  tax_savings: "Tax savings",
  appreciation: "Appreciation",
  lifestyle: "Lifestyle",
};
