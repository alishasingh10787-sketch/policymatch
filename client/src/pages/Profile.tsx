import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";

const GOALS = ["health", "life", "motor", "education", "housing", "farming", "subsidy"];

export function Profile() {
  const navigate = useNavigate();
  const [age, setAge] = useState("29");
  const [city, setCity] = useState("Bengaluru");
  const [state, setState] = useState("Karnataka");
  const [incomeBand, setIncomeBand] = useState("3l_6l");
  const [preferredTypes, setPreferredTypes] = useState("both");
  const [budgetMax, setBudgetMax] = useState("20000");
  const [goals, setGoals] = useState<string[]>(["health", "education"]);
  const [priorities, setPriorities] = useState("cashless, tax benefit");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void api<{ profile: Record<string, unknown> | null }>("/api/profile")
      .then((data) => {
        const p = data.profile;
        if (!p) return;
        setAge(String(p.age ?? ""));
        setCity(String(p.city ?? ""));
        setState(String(p.state ?? ""));
        setIncomeBand(String(p.incomeBand ?? "3l_6l"));
        setPreferredTypes(String(p.preferredTypes ?? "both"));
        setBudgetMax(p.budgetMax != null ? String(p.budgetMax) : "");
        setGoals(Array.isArray(p.goals) ? (p.goals as string[]) : []);
        setPriorities(
          Array.isArray(p.priorities) ? (p.priorities as string[]).join(", ") : "",
        );
      })
      .catch(() => undefined);
  }, []);

  function toggleGoal(goal: string) {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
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
        }),
      });
      navigate("/match");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl flex-1 px-6 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Requirements profile</CardTitle>
          <p className="text-sm text-muted-foreground">
            Save & find matches uses deterministic filters first.
          </p>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="age">Age</Label>
              <Input id="age" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="budget">Budget max (₹ / year)</Label>
              <Input
                id="budget"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="state">State</Label>
              <Input id="state" value={state} onChange={(e) => setState(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="income">Income band</Label>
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
            <div className="md:col-span-2 space-y-2">
              <Label>Goals</Label>
              <div className="flex flex-wrap gap-2">
                {GOALS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleGoal(goal)}
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${
                      goals.includes(goal)
                        ? "border-accent bg-secondary text-secondary-foreground"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <Label htmlFor="priorities">Priorities (comma separated)</Label>
              <Input
                id="priorities"
                value={priorities}
                onChange={(e) => setPriorities(e.target.value)}
              />
            </div>
            {error && (
              <p className="md:col-span-2 text-sm text-destructive">{error}</p>
            )}
            <div className="md:col-span-2">
              <Button type="submit" variant="accent" disabled={saving}>
                {saving ? "Saving…" : "Save & find matches"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
