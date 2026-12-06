import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { Button } from "@/components/ui/button";
import { ButtonLoader, PageLoader } from "@/components/ui/loader";
import { Tooltip } from "@/components/ui/tooltip";
import { api } from "@/lib/api";

type Item = {
  policyId: string;
  policy: {
    id: string;
    name: string;
    type: "insurance" | "government";
    summary: string;
    premiumMin?: number | null;
    coverageAmount?: number | null;
    agency: { name: string };
  };
};

function inr(n: number | null | undefined) {
  if (n == null) return "—";
  return `₹${n.toLocaleString("en-IN")}`;
}

export function Shortlist() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await api<{ shortlist: Item[] }>("/api/shortlist");
      setItems(data.shortlist);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load shortlist");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const compareIds = items
    .slice(0, 3)
    .map((i) => i.policyId)
    .join(",");

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-6 py-6">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-4 md:flex-row md:items-center">
        <h1 className="font-display text-2xl font-bold md:text-[28px]">
          Saved Shortlist ({items.length})
        </h1>
        <Tooltip content="Opens side-by-side compare for up to 3 shortlisted policies">
          <Button variant="accent" asChild disabled={items.length < 2}>
            <Link
              to={items.length >= 2 ? `/compare?ids=${compareIds}` : "#"}
              onClick={(e) => {
                if (items.length < 2) e.preventDefault();
              }}
            >
              Compare All {Math.min(items.length, 3) || ""}
            </Link>
          </Button>
        </Tooltip>
      </section>

      {error && (
        <p className="text-sm text-destructive">
          {error}{" "}
          <button type="button" className="font-bold underline" onClick={() => void load()}>
            Retry
          </button>
        </p>
      )}

      {loading ? (
        <PageLoader label="Loading shortlist…" />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.policyId}
              className="flex flex-col justify-between gap-3 rounded border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex flex-col gap-2">
                <TypeBadge type={item.policy.type} />
                <h2 className="text-lg font-bold leading-6">{item.policy.name}</h2>
                <p className="text-sm text-muted-foreground">{item.policy.agency.name}</p>
                <p className="text-sm text-muted-foreground">{item.policy.summary}</p>
                <p className="text-[15px] font-bold tabular-nums">
                  {item.policy.coverageAmount != null && (
                    <>Cover {inr(item.policy.coverageAmount)} · </>
                  )}
                  {item.policy.premiumMin != null
                    ? `${inr(item.policy.premiumMin)}/yr`
                    : "Fee varies"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                <Button size="sm" asChild>
                  <Link to={`/policies/${item.policy.id}`}>Details</Link>
                </Button>
                <Button size="sm" variant="accent" asChild>
                  <Link to={`/policies/${item.policy.id}`}>
                    {item.policy.type === "government"
                      ? "Verify Eligibility"
                      : "Enquire (₹99)"}
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={removing === item.policyId}
                  onClick={() => {
                    setRemoving(item.policyId);
                    void api(`/api/shortlist/${item.policyId}`, {
                      method: "DELETE",
                    })
                      .then(load)
                      .finally(() => setRemoving(null));
                  }}
                >
                  {removing === item.policyId ? (
                    <ButtonLoader label="Removing…" />
                  ) : (
                    "Remove"
                  )}
                </Button>
              </div>
            </article>
          ))}
          {items.length === 0 && (
            <p className="text-sm text-muted-foreground md:col-span-2 lg:col-span-3">
              No shortlisted policies yet. Save options from Match results.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
