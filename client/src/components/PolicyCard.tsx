import { Link } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type PolicySummary = {
  id: string;
  name: string;
  type: "insurance" | "government";
  summary: string;
  agency?: { name: string };
  premiumMin?: number | null;
};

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
  return (
    <Card>
      <CardHeader className="gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={policy.type} />
          {fitScore != null && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold tabular-nums">
              Fit {fitScore}
            </span>
          )}
        </div>
        <CardTitle className="text-base">{policy.name}</CardTitle>
        <p className="text-xs text-muted-foreground">{policy.agency?.name}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{whyFit ?? policy.summary}</p>
        {policy.premiumMin != null && (
          <p className="text-xs font-bold tabular-nums">
            From ₹{policy.premiumMin.toLocaleString("en-IN")}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" asChild>
            <Link to={`/policies/${policy.id}`}>View</Link>
          </Button>
          {onShortlist && (
            <Button size="sm" variant="outline" onClick={onShortlist}>
              Shortlist
            </Button>
          )}
          {onToggleCompare && (
            <Button
              size="sm"
              variant={selected ? "secondary" : "ghost"}
              onClick={onToggleCompare}
            >
              {selected ? "Selected" : "Compare"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
