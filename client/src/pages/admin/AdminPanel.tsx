import { useEffect, useMemo, useState } from "react";

import { TypeBadge } from "@/components/TypeBadge";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PageLoader } from "@/components/ui/loader";
import { api } from "@/lib/api";

export function AdminPanel() {
  const [agencies, setAgencies] = useState<
    Array<{ id: string; name: string; type: string; city?: string }>
  >([]);
  const [policies, setPolicies] = useState<
    Array<{
      id: string;
      name: string;
      type: "insurance" | "government";
      isActive?: boolean;
      updatedAt?: string;
      agency: { name: string };
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    void Promise.all([
      api<{ agencies: typeof agencies }>("/api/agencies"),
      api<{ policies: typeof policies }>("/api/policies"),
    ])
      .then(([a, p]) => {
        setAgencies(a.agencies);
        setPolicies(p.policies);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredPolicies = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return policies;
    return policies.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.id.toLowerCase().includes(needle) ||
        p.agency.name.toLowerCase().includes(needle),
    );
  }, [policies, q]);

  const filteredAgencies = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return agencies;
    return agencies.filter(
      (a) =>
        a.name.toLowerCase().includes(needle) || a.id.toLowerCase().includes(needle),
    );
  }, [agencies, q]);

  if (loading) {
    return <PageLoader label="Loading admin registries…" />;
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-6 py-6">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-display text-2xl font-bold md:text-[28px]">
            Registry & Governance Tables
          </h1>
          <p className="text-sm text-muted-foreground">
            Audit active insurance plans, central/state government schemes, and agency
            credentials.
          </p>
        </div>
        <Input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search UIN, agency, or scheme..."
          className="w-full md:w-72"
        />
      </section>

      <nav className="flex flex-wrap gap-2">
        {[
          ["#schemes", "Schemes & Policies"],
          ["#agencies", "Agencies"],
          ["#fees", "₹99 Fee Ledger"],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="inline-flex h-8 items-center rounded-sm border border-border px-3 text-xs font-bold text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {label}
          </a>
        ))}
      </nav>

      <section id="schemes" className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Schemes & Policies Registry</h2>
        <div className="overflow-x-auto rounded border border-border bg-card shadow-sm">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Registry ID
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Title
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Category
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Agency
                </th>
                <th className="px-5 py-3 text-right text-xs font-bold text-muted-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredPolicies.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3 font-mono text-[13px]">
                    {p.id.slice(0, 12).toUpperCase()}
                  </td>
                  <td className="px-5 py-3 text-[15px] font-bold">{p.name}</td>
                  <td className="px-5 py-3">
                    <TypeBadge type={p.type} />
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{p.agency.name}</td>
                  <td className="px-5 py-3 text-right">
                    <Badge variant={p.isActive === false ? "warning" : "success"}>
                      {p.isActive === false ? "Review Due" : "Published"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="agencies" className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Verified Advisory Agencies</h2>
        <div className="overflow-x-auto rounded border border-border bg-card shadow-sm">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Agency ID
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Agency Name
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Type
                </th>
                <th className="px-5 py-3 text-right text-xs font-bold text-muted-foreground">
                  Compliance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredAgencies.map((a) => (
                <tr key={a.id}>
                  <td className="px-5 py-3 font-mono text-[13px]">
                    {a.id.slice(0, 12).toUpperCase()}
                  </td>
                  <td className="px-5 py-3 text-[15px] font-bold">{a.name}</td>
                  <td className="px-5 py-3 text-muted-foreground">{a.type}</td>
                  <td className="px-5 py-3 text-right">
                    <Badge variant="success">Active</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="fees" className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">₹99 Fee Ledger</h2>
        <div className="rounded border border-border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted-foreground">
            Demo ledger: each paid enquiry is ₹99. Aggregate MTD figures appear once Stripe
            Checkout payments are confirmed under citizen My Enquiries.
          </p>
          <p className="mt-3 font-display text-2xl font-bold tabular-nums">
            ₹{(filteredAgencies.length * 99 * 12).toLocaleString("en-IN")}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              illustrative MTD capacity
            </span>
          </p>
        </div>
      </section>
    </main>
  );
}
