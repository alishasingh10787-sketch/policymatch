import { type FormEvent, useEffect, useState } from "react";

import { TypeBadge } from "@/components/TypeBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const [name, setName] = useState("");
  const [type, setType] = useState<"insurance" | "government">("insurance");
  const [summary, setSummary] = useState("");

  async function load() {
    const data = await api<{ policies: Policy[] }>("/api/policies?search=");
    setPolicies(data.policies.filter((p) => p.agencyId === user?.agencyId));
  }

  useEffect(() => {
    void load();
  }, [user?.agencyId]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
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
    await load();
  }

  return (
    <main className="mx-auto max-w-5xl flex-1 px-6 py-8">
      <h1 className="font-display text-2xl font-bold">My policies</h1>

      <form
        className="mt-6 grid gap-3 rounded-md border border-border bg-card p-4 shadow-sm md:grid-cols-2"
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
        <div className="md:col-span-2 space-y-1.5">
          <Label>Summary</Label>
          <Input value={summary} onChange={(e) => setSummary(e.target.value)} required />
        </div>
        <Button type="submit">Create listing</Button>
      </form>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-3">Type</th>
              <th className="p-3">Name</th>
              <th className="p-3">Active</th>
            </tr>
          </thead>
          <tbody>
            {policies.map((p) => (
              <tr key={p.id} className="border-b border-border">
                <td className="p-3">
                  <TypeBadge type={p.type} />
                </td>
                <td className="p-3 font-bold">{p.name}</td>
                <td className="p-3">{p.isActive ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
