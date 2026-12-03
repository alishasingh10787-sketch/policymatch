import { type FormEvent, useEffect, useState } from "react";

import { TypeBadge } from "@/components/TypeBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLoader, PageLoader } from "@/components/ui/loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip } from "@/components/ui/tooltip";
import { api } from "@/lib/api";
import { notify } from "@/lib/toast";
import { useAppSelector } from "@/store/hooks";

type Policy = {
  id: string;
  name: string;
  type: "insurance" | "government";
  summary: string;
  benefits: string;
  eligibilityText: string;
  tags: string[];
  region: string;
  premiumMin?: number | null;
  coverageAmount?: number | null;
  documentsRequired?: string | null;
  isActive: boolean;
  agencyId: string;
};

type AgencyOrg = {
  id: string;
  name: string;
  type: "insurer" | "facilitator" | "department";
  description: string;
  contactEmail: string;
};

const emptyForm = {
  name: "",
  type: "insurance" as "insurance" | "government",
  summary: "",
  benefits: "",
  eligibilityText: "",
  tags: "health",
  region: "All India",
  premiumMin: "",
  coverageAmount: "",
  documentsRequired: "",
};

const emptyOrgForm = {
  name: "",
  type: "insurer" as AgencyOrg["type"],
  description: "",
  contactEmail: "",
};

export function MyPolicies() {
  const user = useAppSelector((s) => s.auth.user);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [org, setOrg] = useState<AgencyOrg | null>(null);
  const [orgForm, setOrgForm] = useState(emptyOrgForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savingOrg, setSavingOrg] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [orgData, policyData] = await Promise.all([
        api<{ agency: AgencyOrg }>("/api/agencies/me"),
        api<{ policies: Policy[] }>("/api/policies?includeInactive=1"),
      ]);
      setOrg(orgData.agency);
      setOrgForm({
        name: orgData.agency.name,
        type: orgData.agency.type,
        description: orgData.agency.description,
        contactEmail: orgData.agency.contactEmail,
      });
      setPolicies(policyData.policies);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load policies");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [user?.agencyId]);

  async function saveOrg(e: FormEvent) {
    e.preventDefault();
    setSavingOrg(true);
    try {
      const data = await api<{ agency: AgencyOrg }>("/api/agencies/me", {
        method: "PUT",
        body: JSON.stringify(orgForm),
      });
      setOrg(data.agency);
      notify.success("Organization profile updated");
    } catch (err) {
      notify.error(
        "Could not save org profile",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setSavingOrg(false);
    }
  }

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(p: Policy) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      type: p.type,
      summary: p.summary,
      benefits: p.benefits,
      eligibilityText: p.eligibilityText,
      tags: p.tags.join(", "),
      region: p.region,
      premiumMin: p.premiumMin != null ? String(p.premiumMin) : "",
      coverageAmount: p.coverageAmount != null ? String(p.coverageAmount) : "",
      documentsRequired: p.documentsRequired ?? "",
    });
    setShowForm(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      type: form.type,
      name: form.name,
      summary: form.summary,
      benefits: form.benefits || form.summary,
      eligibilityText: form.eligibilityText || "See listing details",
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      region: form.region,
      premiumMin: form.premiumMin ? Number(form.premiumMin) : null,
      coverageAmount: form.coverageAmount ? Number(form.coverageAmount) : null,
      documentsRequired: form.documentsRequired || null,
    };
    try {
      if (editingId) {
        await api(`/api/policies/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        notify.success("Listing updated");
      } else {
        await api("/api/policies", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify.success("Listing published");
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await load();
    } catch (err) {
      notify.error(
        "Save failed",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(p: Policy) {
    try {
      await api(`/api/policies/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive: !p.isActive }),
      });
      notify.success(p.isActive ? "Listing paused" : "Listing live");
      await load();
    } catch (err) {
      notify.error(
        "Update failed",
        err instanceof Error ? err.message : undefined,
      );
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
        <Button variant="accent" onClick={openCreate}>
          + Add Policy Listing
        </Button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Active Listed Policies", String(activeCount)],
          ["Total Listings", String(policies.length)],
          ["Organization", org?.name ?? "—"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="flex flex-col gap-0.5 rounded border border-border bg-card p-4 shadow-sm"
          >
            <span className="text-xs font-bold text-muted-foreground">{label}</span>
            <span className="font-display text-2xl font-bold tabular-nums truncate">
              {value}
            </span>
          </div>
        ))}
      </section>

      <form
        className="grid gap-3 rounded border border-border bg-card p-4 shadow-sm md:grid-cols-2"
        onSubmit={saveOrg}
      >
        <h2 className="md:col-span-2 text-lg font-bold">Organization profile</h2>
        <div className="space-y-1.5">
          <Label>Organization name</Label>
          <Input
            value={orgForm.name}
            onChange={(e) => setOrgForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>Type</Label>
          <select
            className="flex h-9 w-full rounded-sm border border-input bg-card px-3 text-sm"
            value={orgForm.type}
            onChange={(e) =>
              setOrgForm((f) => ({
                ...f,
                type: e.target.value as AgencyOrg["type"],
              }))
            }
          >
            <option value="insurer">Insurer</option>
            <option value="facilitator">Facilitator</option>
            <option value="department">Department</option>
          </select>
        </div>
        <div className="space-y-1.5 md:col-span-2">
          <Label>Description</Label>
          <Input
            value={orgForm.description}
            onChange={(e) =>
              setOrgForm((f) => ({ ...f, description: e.target.value }))
            }
            required
          />
        </div>
        <div className="space-y-1.5 md:col-span-2">
          <Label>Public contact email</Label>
          <Input
            type="email"
            value={orgForm.contactEmail}
            onChange={(e) =>
              setOrgForm((f) => ({ ...f, contactEmail: e.target.value }))
            }
            required
          />
        </div>
        <div className="md:col-span-2">
          <Button type="submit" variant="outline" disabled={savingOrg || loading}>
            {savingOrg ? <ButtonLoader label="Saving…" /> : "Save org profile"}
          </Button>
        </div>
      </form>

      {showForm && (
        <form
          className="grid gap-3 rounded border border-border bg-card p-4 shadow-sm md:grid-cols-2"
          onSubmit={onSubmit}
        >
          <h2 className="md:col-span-2 text-lg font-bold">
            {editingId ? "Edit listing" : "New listing"}
          </h2>
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Type</Label>
            <select
              className="flex h-9 w-full rounded-sm border border-input bg-card px-3 text-sm"
              value={form.type}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  type: e.target.value as "insurance" | "government",
                }))
              }
            >
              <option value="insurance">Insurance</option>
              <option value="government">Government</option>
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label>Summary</Label>
            <Input
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label>Benefits</Label>
            <Input
              value={form.benefits}
              onChange={(e) => setForm((f) => ({ ...f, benefits: e.target.value }))}
              placeholder="Key benefits / cover highlights"
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label>Eligibility</Label>
            <Input
              value={form.eligibilityText}
              onChange={(e) =>
                setForm((f) => ({ ...f, eligibilityText: e.target.value }))
              }
              placeholder="Who can apply"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Region</Label>
            <Input
              value={form.region}
              onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tags (comma)</Label>
            <Input
              value={form.tags}
              onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Premium min (₹)</Label>
            <Input
              value={form.premiumMin}
              onChange={(e) => setForm((f) => ({ ...f, premiumMin: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Coverage amount (₹)</Label>
            <Input
              value={form.coverageAmount}
              onChange={(e) =>
                setForm((f) => ({ ...f, coverageAmount: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label>Documents required</Label>
            <Input
              value={form.documentsRequired}
              onChange={(e) =>
                setForm((f) => ({ ...f, documentsRequired: e.target.value }))
              }
            />
          </div>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" variant="accent" disabled={saving}>
              {saving ? (
                <ButtonLoader label="Saving…" />
              ) : editingId ? (
                "Save changes"
              ) : (
                "Publish Listing"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {error && (
        <div className="rounded border border-destructive/30 bg-card p-4 text-sm text-destructive">
          {error}{" "}
          <button type="button" className="font-bold underline" onClick={() => void load()}>
            Retry
          </button>
        </div>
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
                  Region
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
                  <td className="px-5 py-3.5 text-muted-foreground">{p.region}</td>
                  <td className="px-5 py-3.5">
                    <Badge variant={p.isActive ? "success" : "warning"}>
                      {p.isActive ? "Live" : "Paused"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                        Edit
                      </Button>
                      <Tooltip
                        content={
                          p.isActive
                            ? "Hide from citizen matches"
                            : "Show again in citizen matches"
                        }
                      >
                        <Button size="sm" variant="ghost" onClick={() => void toggleActive(p)}>
                          {p.isActive ? "Pause" : "Go live"}
                        </Button>
                      </Tooltip>
                    </div>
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
