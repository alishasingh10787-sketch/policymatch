import { Link } from "react-router-dom";

import { GettingStartedCard } from "@/components/GettingStartedCard";
import { PolicyCard } from "@/components/PolicyCard";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  matchRequest,
  setTypeFilter,
  shortlistRequest,
  toggleCompareId,
} from "@/store/slices/matchSlice";

export function Match() {
  const dispatch = useAppDispatch();
  const { typeFilter, results, aiUsed, compareIds, status, error } = useAppSelector(
    (s) => s.match,
  );

  return (
    <main className="mx-auto max-w-7xl flex-1 px-6 py-8" data-tour="page-match">
      {results.length === 0 && (
        <div className="mb-6">
          <GettingStartedCard />
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Match results</h1>
          <p className="text-sm text-muted-foreground">
            {aiUsed ? "AI ranking used" : "Heuristic ranking (AI optional)"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="h-9 rounded-sm border border-input bg-card px-3 text-sm"
            value={typeFilter}
            onChange={(e) =>
              dispatch(
                setTypeFilter(e.target.value as "both" | "insurance" | "government"),
              )
            }
          >
            <option value="both">All types</option>
            <option value="insurance">Insurance</option>
            <option value="government">Government</option>
          </select>
          <Button
            variant="accent"
            onClick={() => dispatch(matchRequest())}
            disabled={status === "loading"}
          >
            {status === "loading" ? "Matching…" : "Check my matches"}
          </Button>
          {compareIds.length >= 2 && (
            <Button asChild>
              <Link to={`/compare?ids=${compareIds.join(",")}`}>
                Compare selected ({compareIds.length})
              </Link>
            </Button>
          )}
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {results.map((item) => (
          <PolicyCard
            key={item.policy.id}
            policy={item.policy}
            fitScore={item.fitScore}
            whyFit={item.whyFit}
            selected={compareIds.includes(item.policy.id)}
            onToggleCompare={() => dispatch(toggleCompareId(item.policy.id))}
            onShortlist={() => dispatch(shortlistRequest(item.policy.id))}
          />
        ))}
      </div>

      {status !== "loading" && results.length === 0 && !error && (
        <p className="mt-8 text-sm text-muted-foreground">
          Run a match to see ranked insurance plans and government schemes.
        </p>
      )}
    </main>
  );
}
