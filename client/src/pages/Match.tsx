import { useState } from "react";
import { Link } from "react-router-dom";

import { PolicyCard } from "@/components/PolicyCard";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

type MatchResult = {
  fitScore: number;
  whyFit: string;
  caveats?: string;
  policy: {
    id: string;
    name: string;
    type: "insurance" | "government";
    summary: string;
    premiumMin?: number | null;
    agency: { name: string };
  };
};

export function Match() {
  const [type, setType] = useState<"both" | "insurance" | "government">("both");
  const [results, setResults] = useState<MatchResult[]>([]);
  const [aiUsed, setAiUsed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  async function runMatch() {
    setLoading(true);
    setError("");
    try {
      const data = await api<{ results: MatchResult[]; aiUsed: boolean }>("/api/match", {
        method: "POST",
        body: JSON.stringify({ type }),
      });
      setResults(data.results);
      setAiUsed(data.aiUsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Match failed");
    } finally {
      setLoading(false);
    }
  }

  async function shortlist(policyId: string) {
    await api("/api/shortlist", {
      method: "POST",
      body: JSON.stringify({ policyId }),
    });
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }

  return (
    <main className="mx-auto max-w-7xl flex-1 px-6 py-8">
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
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
          >
            <option value="both">All types</option>
            <option value="insurance">Insurance</option>
            <option value="government">Government</option>
          </select>
          <Button variant="accent" onClick={() => void runMatch()} disabled={loading}>
            {loading ? "Matching…" : "Check my matches"}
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
            onToggleCompare={() => toggleCompare(item.policy.id)}
            onShortlist={() => void shortlist(item.policy.id)}
          />
        ))}
      </div>

      {!loading && results.length === 0 && !error && (
        <p className="mt-8 text-sm text-muted-foreground">
          Run a match to see ranked insurance plans and government schemes.
        </p>
      )}
    </main>
  );
}
