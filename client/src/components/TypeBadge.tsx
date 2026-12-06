import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TypeBadge({
  type,
  className,
  compact = false,
}: {
  type: "insurance" | "government";
  className?: string;
  compact?: boolean;
}) {
  const insurance = type === "insurance";
  return (
    <Badge
      variant={insurance ? "insurance" : "government"}
      className={cn("inline-flex items-center gap-1", className)}
    >
      <span className="material-symbols-outlined text-[13px]" aria-hidden>
        {insurance ? "shield" : "account_balance"}
      </span>
      {compact
        ? insurance
          ? "Insurance"
          : "Govt Scheme"
        : insurance
          ? "Insurance Plan"
          : "Govt Scheme"}
    </Badge>
  );
}
