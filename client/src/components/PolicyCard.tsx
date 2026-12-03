import { Link } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { Button } from "@/components/ui/button";
import { FitMeter } from "@/components/ui/loader";
import { Tooltip } from "@/components/ui/tooltip";

export type PolicySummary = {
  id: string;
  name: string;
  type: "insurance" | "government";
  summary: string;
  agency?: { name: string };
  premiumMin?: number | null;
  coverageAmount?: number | null;
};

function inr(n: number | null | undefined) {
  if (n == null) return "—";
  return `₹${n.toLocaleString("en-IN")}`;
}

export function PolicyCard({
  policy,
  fitScore,
  whyFit,
  selected,
  onToggleCompare,
  onShortlist,
}: {
  policy: PolicySummary;
  fitScore?: number;
  whyFit?: string;
  selected?: boolean;
  onToggleCompare?: () => void;
  onShortlist?: () => void;
}) {
  const isInsurance = policy.type === "insurance";

  return (
    <article className="flex h-full flex-col justify-between gap-3.5 rounded border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-col gap-3">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <TypeBadge type={policy.type} />
            <h2 className="text-lg font-bold leading-6">{policy.name}</h2>
            <p className="text-sm text-muted-foreground">{policy.agency?.name}</p>
          </div>
          {fitScore != null && <FitMeter score={fitScore} />}
        </header>

        <div className="rounded-sm border border-border bg-muted/60 px-3.5 py-2.5">
          <p className="text-sm text-foreground">
            <strong className="font-bold">Why it fits:</strong>{" "}
            {whyFit ?? policy.summary}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-muted-foreground">
              {isInsurance ? "Sum Insured" : "Cover Limit"}
            </span>
            <span className="text-[15px] font-bold tabular-nums">
              {inr(policy.coverageAmount)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-muted-foreground">
              {isInsurance ? "Annual Premium" : "Citizen Fee"}
            </span>
            <span
              className={`text-[15px] font-bold tabular-nums ${
                !isInsurance && (policy.premiumMin == null || policy.premiumMin === 0)
                  ? "text-success"
                  : ""
              }`}
            >
              {isInsurance
                ? policy.premiumMin != null
                  ? `${inr(policy.premiumMin)}/yr`
                  : "—"
                : policy.premiumMin == null || policy.premiumMin === 0
                  ? "Zero Premium"
                  : inr(policy.premiumMin)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-muted-foreground">
              {isInsurance ? "Tax Benefit" : "Waiting Period"}
            </span>
            <span className="text-[15px] font-bold">
              {isInsurance ? "Sec 80D" : "See details"}
            </span>
          </div>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-border pt-3">
        <div className="flex items-center gap-3">
          {onToggleCompare && (
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={!!selected}
                onChange={onToggleCompare}
                className="rounded-sm border-border text-primary focus:ring-primary"
              />
              <span
                className={`text-xs font-bold ${
                  selected ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {selected ? "In Compare" : "Add to Compare"}
              </span>
            </label>
          )}
          {onShortlist && (
            <Tooltip content="Save this option to your shortlist">
              <button
                type="button"
                onClick={onShortlist}
                className="text-xs font-bold text-muted-foreground hover:text-foreground"
              >
                Shortlist
              </button>
            </Tooltip>
          )}
        </div>
        <Button size="sm" asChild>
          <Link to={`/policies/${policy.id}`}>View Details & Explain</Link>
        </Button>
      </footer>
    </article>
  );
}
