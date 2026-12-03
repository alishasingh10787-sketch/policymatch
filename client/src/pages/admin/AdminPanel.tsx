import { type FormEvent, useEffect, useMemo, useState } from "react";

import { TypeBadge } from "@/components/TypeBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLoader, PageLoader } from "@/components/ui/loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { notify } from "@/lib/toast";

type Agency = { id: string; name: string; type: string; contactEmail?: string };
type Policy = {
  id: string;
  name: string;
  type: "insurance" | "government";
  isActive?: boolean;
  agency: { name: string };
};

type Ledger = {
  totalPaid: number;
  totalAmountInPaise: number;
  byAgency: Array<{
    agencyId: string;
    agencyName: string;
    count: number;
    amountInPaise: number;
  }>;
  recent: Array<{
    id: string;
    amountInPaise: number;
    agencyName: string;
    policyName: string;
    updatedAt: string;
  }>;
};

export function AdminPanel() {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [showAgencyForm, setShowAgencyForm] = useState(false);
  const [savingAgency, setSavingAgency] = useState(false);
  const [agencyForm, setAgencyForm] = useState({
    name: "",
    type: "insurer",
    description: "",
    contactEmail: "",
  });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [a, p, l] = await Promise.all([
        api<{ agencies: Agency[] }>("/api/agencies"),
        api<{ policies: Policy[] }>("/api/policies?includeInactive=1"),
        api<Ledger>("/api/payments/ledger"),
      ]);
      setAgencies(a.agencies);
      setPolicies(p.policies);
      setLedger(l);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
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

  async function createAgency(e: FormEvent) {
    e.preventDefault();
    setSavingAgency(true);
    try {
      await api("/api/agencies", {
        method: "POST",
        body: JSON.stringify(agencyForm),
      });
      notify.success("Agency created");
      setShowAgencyForm(false);
      setAgencyForm({
        name: "",
        type: "insurer",
        description: "",
        contactEmail: "",
      });
      await load();
    } catch (err) {
      notify.error(
        "Could not create agency",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setSavingAgency(false);
    }
  }

  async function togglePolicy(p: Policy) {
    try {
      await api(`/api/policies/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive: !p.isActive }),
      });
      notify.success(p.isActive ? "Policy unpublished" : "Policy published");
      await load();
    } catch (err) {
      notify.error(
        "Update failed",
        err instanceof Error ? err.message : undefined,
      );
    }
  }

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
        <div className="flex flex-wrap gap-2">
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search UIN, agency, or scheme..."
            className="w-full md:w-72"
          />
          <Button variant="accent" onClick={() => setShowAgencyForm((v) => !v)}>
            + Add Agency
          </Button>
        </div>
      </section>

      {error && (
        <div className="rounded border border-destructive/30 p-4 text-sm text-destructive">
          {error}{" "}
          <button type="button" className="font-bold underline" onClick={() => void load()}>
            Retry
          </button>
        </div>
      )}

      {showAgencyForm && (
        <form
          className="grid gap-3 rounded border border-border bg-card p-4 shadow-sm md:grid-cols-2"
          onSubmit={createAgency}
        >
          <h2 className="md:col-span-2 text-lg font-bold">Create agency</h2>
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input
              value={agencyForm.name}
              onChange={(e) => setAgencyForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Type</Label>
            <select
              className="flex h-9 w-full rounded-sm border border-input bg-card px-3 text-sm"
              value={agencyForm.type}
              onChange={(e) => setAgencyForm((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="insurer">Insurer</option>
              <option value="facilitator">Facilitator</option>
              <option value="department">Department</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Contact email</Label>
            <Input
              type="email"
              value={agencyForm.contactEmail}
              onChange={(e) =>
                setAgencyForm((f) => ({ ...f, contactEmail: e.target.value }))
              }
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Input
              value={agencyForm.description}
              onChange={(e) =>
                setAgencyForm((f) => ({ ...f, description: e.target.value }))
              }
              required
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" variant="accent" disabled={savingAgency}>
              {savingAgency ? <ButtonLoader label="Creating…" /> : "Create agency"}
            </Button>
          </div>
        </form>
      )}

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
                    <div className="inline-flex items-center gap-2">
                      <Badge variant={p.isActive === false ? "warning" : "success"}>
                        {p.isActive === false ? "Unpublished" : "Published"}
                      </Badge>
                      <Button size="sm" variant="outline" onClick={() => void togglePolicy(p)}>
                        {p.isActive === false ? "Publish" : "Unpublish"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPolicies.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-muted-foreground"
                  >
                    No policies match this search.
                  </td>
                </tr>
              )}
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
              {filteredAgencies.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-sm text-muted-foreground"
                  >
                    No agencies match this search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section id="fees" className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">₹99 Fee Ledger</h2>
        <div className="rounded border border-border bg-card p-5 shadow-sm">
          <p className="font-display text-2xl font-bold tabular-nums">
            ₹{((ledger?.totalAmountInPaise ?? 0) / 100).toLocaleString("en-IN")}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              from {ledger?.totalPaid ?? 0} paid enquiries
            </span>
          </p>
        </div>
        <div className="overflow-x-auto rounded border border-border bg-card shadow-sm">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Agency
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Paid enquiries
                </th>
                <th className="px-5 py-3 text-right text-xs font-bold text-muted-foreground">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(ledger?.byAgency ?? []).map((row) => (
                <tr key={row.agencyId}>
                  <td className="px-5 py-3 font-bold">{row.agencyName}</td>
                  <td className="px-5 py-3 tabular-nums">{row.count}</td>
                  <td className="px-5 py-3 text-right tabular-nums">
                    ₹{(row.amountInPaise / 100).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
              {(ledger?.byAgency.length ?? 0) === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-5 py-8 text-center text-sm text-muted-foreground"
                  >
                    No paid enquiry fees yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
