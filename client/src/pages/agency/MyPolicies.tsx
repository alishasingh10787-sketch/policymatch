import { type FormEvent, useEffect, useState } from "react";

import { TypeBadge } from "@/components/TypeBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLoader, PageLoader } from "@/components/ui/loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip } from "@/components/ui/tooltip";
import { api } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";

type Policy = {
  id: string;
  name: string;
  type: "insurance" | "government";
  summary: string;
  isActive: boolean;
  agencyId: string;
};

export function MyPolicies() {
  const user = useAppSelector((s) => s.auth.user);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<"insurance" | "government">("insurance");
  const [summary, setSummary] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await api<{ policies: Policy[] }>("/api/policies?search=");
      setPolicies(data.policies.filter((p) => p.agencyId === user?.agencyId));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [user?.agencyId]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/policies", {
        method: "POST",
        body: JSON.stringify({
          type,
          name,
          summary,
          benefits: summary,
          eligibilityText: "Demo eligibility",
          tags: [type === "insurance" ? "health" : "subsidy"],
          region: "All India",
        }),
      });
      setName("");
      setSummary("");
      setShowForm(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  const activeCount = policies.filter((p) => p.isActive).length;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-6 py-6">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-display text-2xl font-bold md:text-[28px]">
            Agency Policy Catalogue
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage active insurance plans and state scheme facilitation listings visible
            in citizen matches.
          </p>
        </div>
        <Button variant="accent" onClick={() => setShowForm((v) => !v)}>
          + Add Policy Listing
        </Button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Active Listed Policies", String(activeCount)],
          ["Total Listings", String(policies.length)],
          ["Median First Response", "2h 15m"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="flex flex-col gap-0.5 rounded border border-border bg-card p-4 shadow-sm"
          >
            <span className="text-xs font-bold text-muted-foreground">{label}</span>
            <span
              className={`font-display text-2xl font-bold tabular-nums ${
                label.includes("Response") ? "text-success" : ""
              }`}
            >
              {value}
            </span>
          </div>
        ))}
      </section>

      {showForm && (
        <form
          className="grid gap-3 rounded border border-border bg-card p-4 shadow-sm md:grid-cols-2"
          onSubmit={onCreate}
        >
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label>Type</Label>
            <select
              className="flex h-9 w-full rounded-sm border border-input bg-card px-3 text-sm"
              value={type}
              onChange={(e) => setType(e.target.value as typeof type)}
            >
              <option value="insurance">Insurance</option>
              <option value="government">Government</option>
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label>Summary</Label>
            <Input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" variant="accent" disabled={saving}>
              {saving ? <ButtonLoader label="Publishing…" /> : "Publish Listing"}
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <PageLoader label="Loading catalogue…" />
      ) : (
        <div className="overflow-x-auto rounded border border-border bg-card shadow-sm">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Plan Name
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">Type</th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Listing ID
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Status
                </th>
                <th className="px-5 py-3 text-right text-xs font-bold text-muted-foreground">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {policies.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3.5 text-[15px] font-bold">{p.name}</td>
                  <td className="px-5 py-3.5">
                    <TypeBadge type={p.type} />
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[13px] text-muted-foreground">
                    {p.id.slice(0, 12).toUpperCase()}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={p.isActive ? "success" : "warning"}>
                      {p.isActive ? "Live" : "Audit Due"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Tooltip content="Edit form is a demo stub — listing fields come from create">
                      <Button size="sm" variant="outline">
                        Edit
                      </Button>
                    </Tooltip>
                  </td>
                </tr>
              ))}
              {policies.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-muted-foreground"
                  >
                    No listings yet. Add a policy listing to appear in citizen matches.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
