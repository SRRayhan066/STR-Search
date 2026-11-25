import { Badge } from "@/components/ui/badge";
import type { ScoreFactor } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export function ScoreFactorChips({ factors }: { factors: ScoreFactor[] }) {
  const sorted = [...factors].sort((a, b) => Math.abs(b.points) - Math.abs(a.points));

  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="What shaped the fit score">
      {sorted.map((factor) => {
        const points = Math.round(factor.points);
        return (
          <li key={factor.label}>
            <Badge
              variant="outline"
              className={cn(
                "h-auto gap-1.5 rounded-md px-2 py-0.5 font-normal text-foreground/90",
                factor.focus && "bg-muted",
              )}
            >
              <span
                className={cn(
                  "font-mono text-[11px] font-semibold",
                  points < 0 ? "text-destructive" : factor.focus ? "text-foreground" : "text-positive",
                )}
              >
                {points > 0 ? `+${points}` : points}
              </span>
              <span>{factor.label}</span>
              {factor.focus && (
                <span className="text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Focus
                </span>
              )}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}
