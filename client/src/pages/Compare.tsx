import { useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/loader";
import { Tooltip } from "@/components/ui/tooltip";
import { api } from "@/lib/api";

type Policy = {
  id: string;
  name: string;
  type: "insurance" | "government";
  summary: string;
  benefits: string;
  eligibilityText: string;
  region: string;
  premiumMin?: number | null;
  coverageAmount?: number | null;
  agency: { name: string };
};

function inr(n: number | null | undefined) {
  if (n == null) return "—";
  return `₹${n.toLocaleString("en-IN")}`;
}

export function Compare() {
  const [params] = useSearchParams();
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ids = (params.get("ids") ?? "").split(",").filter(Boolean).slice(0, 3);
    if (ids.length < 2) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    void api<{ policies: Policy[] }>("/api/compare", {
      method: "POST",
      body: JSON.stringify({ policyIds: ids }),
    })
      .then((data) => setPolicies(data.policies))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Compare failed"),
      )
      .finally(() => setLoading(false));
  }, [params]);

  if (loading) {
    return <PageLoader label="Building side-by-side comparison…" />;
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 overflow-x-auto px-6 py-6">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-[28px]">
            Side-by-Side Policy Comparison
          </h1>
          <p className="text-sm text-muted-foreground">
            Compare up to three insurance plans and government schemes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Tooltip content="Add more from Match results (max 3)">
            <Button variant="outline" asChild>
              <Link to="/match">+ Add / Swap Plan</Link>
            </Button>
          </Tooltip>
          <Button variant="accent" asChild>
            <Link
              to={
                policies.length
                  ? `/advisor?policyIds=${policies.map((p) => p.id).join(",")}`
                  : "/advisor"
              }
            >
              Ask AI to Compare
            </Link>
          </Button>
        </div>
      </section>

      {error && (
        <p className="text-sm text-destructive">
          {error} — reopen compare from Match or Shortlist.
        </p>
      )}

      {policies.length < 2 ? (
        <p className="text-sm text-muted-foreground">
          Select at least two policies from Matches to compare.
        </p>
      ) : (
        <div className="overflow-hidden rounded border border-border bg-card shadow-sm">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left">
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Feature
                </th>
                {policies.map((p) => (
                  <th key={p.id} className="px-5 py-3 align-top">
                    <div className="flex flex-col gap-1.5">
                      <TypeBadge type={p.type} />
                      <span className="font-bold leading-5">{p.name}</span>
                      <span className="text-xs text-muted-foreground">{p.agency.name}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Type", (p: Policy) => <TypeBadge type={p.type} compact />],
                  ["Agency", (p: Policy) => p.agency.name],
                  ["Region", (p: Policy) => p.region],
                  [
                    "Annual Premium",
                    (p: Policy) =>
                      p.premiumMin != null ? `${inr(p.premiumMin)}/yr` : "—",
                  ],
                  [
                    "Base Sum Insured",
                    (p: Policy) => inr(p.coverageAmount),
                  ],
                  ["Summary", (p: Policy) => p.summary],
                  ["Eligibility", (p: Policy) => p.eligibilityText],
                  ["Benefits", (p: Policy) => p.benefits],
                  [
                    "Next Action",
                    (p: Policy) => (
                      <div className="flex flex-col gap-2">
                        <Button size="sm" asChild>
                          <Link to={`/policies/${p.id}`}>View</Link>
                        </Button>
                        <Button size="sm" variant="accent" asChild>
                          <Link to={`/policies/${p.id}`}>Enquire</Link>
                        </Button>
                      </div>
                    ),
                  ],
                ] as Array<[string, (p: Policy) => ReactNode]>
              ).map(([label, render]) => (
                <tr key={label} className="border-b border-border align-top">
                  <td className="px-5 py-3 text-xs font-bold text-muted-foreground">
                    {label}
                  </td>
                  {policies.map((p) => (
                    <td key={p.id} className="px-5 py-3 text-muted-foreground">
                      {render(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
