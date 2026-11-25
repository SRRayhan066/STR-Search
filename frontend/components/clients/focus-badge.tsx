import { Badge } from "@/components/ui/badge";
import type { MainFocus } from "@/lib/api/types";
import { focusLabels } from "@/lib/format";
import { cn } from "@/lib/utils";

const focusStyles: Record<MainFocus, string> = {
  cash_flow: "border-focus-cash-flow/25 bg-focus-cash-flow/10 text-focus-cash-flow",
  tax_savings: "border-focus-tax-savings/25 bg-focus-tax-savings/10 text-focus-tax-savings",
  appreciation: "border-focus-appreciation/25 bg-focus-appreciation/10 text-focus-appreciation",
  lifestyle: "border-focus-lifestyle/25 bg-focus-lifestyle/10 text-focus-lifestyle",
};

export function FocusBadge({
  focus,
  prefix,
  className,
}: {
  focus: MainFocus;
  prefix?: string;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("rounded-sm", focusStyles[focus], className)}>
      {prefix}
      {focusLabels[focus]}
    </Badge>
  );
}
