import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useRef } from "react";

import { GettingStartedCard } from "@/components/GettingStartedCard";
import { PolicyCard } from "@/components/PolicyCard";
import { Button } from "@/components/ui/button";
import { ButtonLoader, PageLoader } from "@/components/ui/loader";
import { Tooltip } from "@/components/ui/tooltip";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  matchRequest,
  setTypeFilter,
  shortlistRequest,
  toggleCompareId,
} from "@/store/slices/matchSlice";
import { fetchProfileRequest } from "@/store/slices/profileSlice";
import { cn } from "@/lib/utils";

const INCOME_LABELS: Record<string, string> = {
  below_3l: "Below ₹3L",
  "3l_6l": "₹3L–₹6L",
  "6l_12l": "₹6L–₹12L",
  above_12l: "Above ₹12L",
};

export function Match() {
  const dispatch = useAppDispatch();
  const [params, setParams] = useSearchParams();
  const { typeFilter, results, aiUsed, compareIds, status, error } = useAppSelector(
    (s) => s.match,
  );
  const profile = useAppSelector((s) => s.profile.data);
  const profileStatus = useAppSelector((s) => s.profile.status);
  const autoRan = useRef(false);

  useEffect(() => {
    dispatch(fetchProfileRequest());
  }, [dispatch]);

  useEffect(() => {
    if (autoRan.current) return;
    if (profileStatus === "loading") return;
    const shouldRun = params.get("run") === "1" || Boolean(profile);
    if (!shouldRun) return;
    if (!profile) return;
    autoRan.current = true;
    dispatch(matchRequest());
    if (params.get("run") === "1") {
      const next = new URLSearchParams(params);
      next.delete("run");
      setParams(next, { replace: true });
    }
  }, [profile, profileStatus, params, setParams, dispatch]);

  const insuranceCount = results.filter((r) => r.policy.type === "insurance").length;
  const govtCount = results.filter((r) => r.policy.type === "government").length;
  const filtered =
    typeFilter === "both"
      ? results
      : results.filter((r) => r.policy.type === typeFilter);

  const profileLine = profile
    ? [
        profile.age != null ? `Eldest ${profile.age} yrs` : null,
        profile.city,
        profile.state,
        INCOME_LABELS[profile.incomeBand] ?? profile.incomeBand,
      ]
        .filter(Boolean)
        .join(" · ")
    : aiUsed
      ? "AI ranking used"
      : "Heuristic ranking (AI optional)";

  return (
    <main
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-6 py-6"
      data-tour="page-match"
    >
      {results.length === 0 && status !== "loading" && (
        <GettingStartedCard />
      )}

      <section className="flex flex-col justify-between gap-4 border-b border-border pb-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-display text-2xl font-bold md:text-[28px]">
            Your Policy & Scheme Matches
          </h1>
          <p className="text-sm text-muted-foreground">
            {profile ? `Ranked for ${profileLine}` : profileLine}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" asChild>
            <Link to="/profile">Edit Profile</Link>
          </Button>
          <Tooltip content="Run catalog filter + AI/heuristic ranking">
            <Button
              variant="outline"
              onClick={() => dispatch(matchRequest())}
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                <ButtonLoader label="Matching…" />
              ) : (
                "Check My Matches"
              )}
            </Button>
          </Tooltip>
          <Button variant="accent" asChild disabled={compareIds.length < 2}>
            <Link
              to={
                compareIds.length >= 2
                  ? `/compare?ids=${compareIds.join(",")}`
                  : "#"
              }
              onClick={(e) => {
                if (compareIds.length < 2) e.preventDefault();
              }}
            >
              Compare Selected ({compareIds.length})
            </Link>
          </Button>
        </div>
      </section>

      <section
        aria-label="Filter matches"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["both", `All Matches (${results.length})`],
              ["insurance", `Insurance Plans (${insuranceCount})`],
              ["government", `Govt Schemes (${govtCount})`],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={typeFilter === value}
              onClick={() => dispatch(setTypeFilter(value))}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-sm px-3 text-xs font-bold transition-colors duration-[120ms]",
                typeFilter === value
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              {typeFilter === value && (
                <span className="material-symbols-outlined text-[15px]" aria-hidden>
                  check
                </span>
              )}
              {label}
            </button>
          ))}
        </div>
        <span className="text-sm text-muted-foreground">Sorted by Fit Score</span>
      </section>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {status === "loading" && results.length === 0 ? (
        <PageLoader label="Ranking policies for your household…" />
      ) : (
        <section className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
          {filtered.map((item) => (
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
        </section>
      )}

      {status !== "loading" && results.length === 0 && !error && (
        <p className="mt-2 text-sm text-muted-foreground">
          Run a match to see ranked insurance plans and government schemes.
        </p>
      )}
    </main>
  );
}
