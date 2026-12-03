import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/button";
import { ButtonLoader, LinearProgress } from "@/components/ui/loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip } from "@/components/ui/tooltip";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchProfileRequest,
  saveProfileRequest,
} from "@/store/slices/profileSlice";
import { cn } from "@/lib/utils";

const GOALS = ["health", "life", "motor", "education", "housing", "farming", "subsidy"];

export function Profile() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { data, status, error } = useAppSelector((s) => s.profile);

  const [step, setStep] = useState(1);
  const [age, setAge] = useState("29");
  const [city, setCity] = useState("Bengaluru");
  const [state, setState] = useState("Karnataka");
  const [incomeBand, setIncomeBand] = useState("3l_6l");
  const [preferredTypes, setPreferredTypes] = useState("both");
  const [budgetMax, setBudgetMax] = useState("20000");
  const [goals, setGoals] = useState<string[]>(["health", "education"]);
  const [priorities, setPriorities] = useState("cashless, tax benefit");
  const [pendingNav, setPendingNav] = useState<"match" | null>(null);
  const [saveGen, setSaveGen] = useState(0);

  useEffect(() => {
    dispatch(fetchProfileRequest());
  }, [dispatch]);

  useEffect(() => {
    if (!data) return;
    setAge(data.age != null ? String(data.age) : "");
    setCity(data.city);
    setState(data.state);
    setIncomeBand(data.incomeBand);
    setPreferredTypes(data.preferredTypes);
    setBudgetMax(data.budgetMax != null ? String(data.budgetMax) : "");
    setGoals(data.goals ?? []);
    setPriorities((data.priorities ?? []).join(", "));
  }, [data]);

  useEffect(() => {
    if (!pendingNav) return;
    if (status === "saving") return;
    if (status === "error") {
      setPendingNav(null);
      return;
    }
    if (status === "idle" && saveGen > 0) {
      navigate(pendingNav === "match" ? "/match?run=1" : `/${pendingNav}`);
      setPendingNav(null);
    }
  }, [status, pendingNav, navigate, saveGen]);

  function toggleGoal(goal: string) {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  }

  function profilePayload() {
    return {
      age: age ? Number(age) : null,
      city,
      state,
      incomeBand,
      preferredTypes,
      budgetMax: budgetMax ? Number(budgetMax) : null,
      goals,
      priorities: priorities
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean),
    };
  }

  function saveAndGoMatch() {
    setSaveGen((n) => n + 1);
    setPendingNav("match");
    dispatch(saveProfileRequest(profilePayload()));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    saveAndGoMatch();
  }

  const progress = (step / 4) * 100;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-6 py-6" data-tour="page-profile">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <BrandMark />
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-muted-foreground">
            Step {step} of 4
          </span>
          <Tooltip content="Saves your profile, then opens Matches">
            <Button
              variant="outline"
              size="sm"
              type="button"
              disabled={status === "saving"}
              onClick={saveAndGoMatch}
            >
              {status === "saving" && pendingNav ? (
                <ButtonLoader label="Saving…" />
              ) : (
                "Save & Exit"
              )}
            </Button>
          </Tooltip>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
          <span>Household profile wizard</span>
          <span className="tabular-nums">{Math.round(progress)}%</span>
        </div>
        <LinearProgress value={progress} />
        <div className="flex gap-2 text-[11px] font-bold text-muted-foreground">
          {["Location", "Household", "Goals", "Budget"].map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i + 1)}
              className={cn(
                "rounded-sm px-2 py-1",
                step === i + 1 && "bg-muted text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <form
        className="rounded border border-border bg-card p-5 shadow-sm"
        onSubmit={onSubmit}
      >
        {status === "loading" && !data ? (
          <p className="text-sm text-muted-foreground">Loading saved profile…</p>
        ) : null}

        {step === 1 && (
          <div className="grid gap-4 md:grid-cols-2">
            <h2 className="md:col-span-2 font-display text-xl font-bold">
              Where do you live?
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="state">State</Label>
              <Input id="state" value={state} onChange={(e) => setState(e.target.value)} required />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-4 md:grid-cols-2">
            <h2 className="md:col-span-2 font-display text-xl font-bold">
              Household & income
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="age" className="inline-flex items-center gap-1">
                Eldest member age
                <Tooltip content="Used for waiting-period and co-pay rules">
                  <button
                    type="button"
                    className="inline-flex text-muted-foreground"
                    aria-label="About eldest member age"
                  >
                    <span className="material-symbols-outlined text-[14px]">info</span>
                  </button>
                </Tooltip>
              </Label>
              <Input id="age" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="income">Annual income band</Label>
              <select
                id="income"
                className="flex h-9 w-full rounded-sm border border-input bg-card px-3 text-sm"
                value={incomeBand}
                onChange={(e) => setIncomeBand(e.target.value)}
              >
                <option value="below_3l">Below 3L</option>
                <option value="3l_6l">3–6L</option>
                <option value="6l_12l">6–12L</option>
                <option value="above_12l">Above 12L</option>
              </select>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">Coverage goals</h2>
            <div className="space-y-1.5">
              <Label htmlFor="types">Preferred types</Label>
              <select
                id="types"
                className="flex h-9 w-full rounded-sm border border-input bg-card px-3 text-sm"
                value={preferredTypes}
                onChange={(e) => setPreferredTypes(e.target.value)}
              >
                <option value="both">Both</option>
                <option value="insurance">Insurance</option>
                <option value="government">Government</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Goals</Label>
              <div className="flex flex-wrap gap-2">
                {GOALS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleGoal(goal)}
                    className={cn(
                      "rounded-sm border px-3 py-1 text-xs font-bold capitalize",
                      goals.includes(goal)
                        ? "border-accent bg-secondary text-secondary-foreground"
                        : "border-border text-muted-foreground",
                    )}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="priorities">Priorities (comma separated)</Label>
              <Input
                id="priorities"
                value={priorities}
                onChange={(e) => setPriorities(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="grid gap-4 md:grid-cols-2">
            <h2 className="md:col-span-2 font-display text-xl font-bold">
              Budget & review
            </h2>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="budget">Budget max (₹ / year)</Label>
              <Input
                id="budget"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
              />
            </div>
            <div className="md:col-span-2 rounded-sm border border-border bg-muted/50 p-3 text-sm text-muted-foreground">
              {city}, {state} · Age {age || "—"} · {INCOME_LABEL(incomeBand)} · Goals:{" "}
              {goals.join(", ") || "none"}
            </div>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

        <div className="mt-6 flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            Previous
          </Button>
          {step < 4 ? (
            <Button type="button" onClick={() => setStep((s) => Math.min(4, s + 1))}>
              Continue
            </Button>
          ) : (
            <Button type="submit" variant="accent" disabled={status === "saving"}>
              {status === "saving" ? (
                <ButtonLoader label="Saving…" />
              ) : (
                "Save & View Matches"
              )}
            </Button>
          )}
        </div>
      </form>
    </main>
  );
}

function INCOME_LABEL(band: string) {
  return (
    {
      below_3l: "Below ₹3L",
      "3l_6l": "₹3L–₹6L",
      "6l_12l": "₹6L–₹12L",
      above_12l: "Above ₹12L",
    } as Record<string, string>
  )[band] ?? band;
}
