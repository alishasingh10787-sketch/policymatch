import { useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { api } from "@/lib/api";

type Policy = {
  id: string;
  name: string;
  type: "insurance" | "government";
  summary: string;
  benefits: string;
  region: string;
  premiumMin?: number | null;
  coverageAmount?: number | null;
  agency: { name: string };
};

export function Compare() {
  const [params] = useSearchParams();
  const [policies, setPolicies] = useState<Policy[]>([]);

  useEffect(() => {
    const ids = (params.get("ids") ?? "").split(",").filter(Boolean).slice(0, 3);
    if (ids.length < 2) return;
    void api<{ policies: Policy[] }>("/api/compare", {
      method: "POST",
      body: JSON.stringify({ policyIds: ids }),
    }).then((data) => setPolicies(data.policies));
  }, [params]);

  return (
    <main className="mx-auto max-w-7xl flex-1 overflow-x-auto px-6 py-8">
      <h1 className="font-display text-2xl font-bold">Compare</h1>
      <table className="mt-6 w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="p-3 font-bold">Field</th>
            {policies.map((p) => (
              <th key={p.id} className="p-3 font-bold">
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(
            [
              ["Type", (p: Policy) => <TypeBadge type={p.type} />],
              ["Agency", (p: Policy) => p.agency.name],
              ["Region", (p: Policy) => p.region],
              [
                "Premium from",
                (p: Policy) =>
                  p.premiumMin != null
                    ? `₹${p.premiumMin.toLocaleString("en-IN")}`
                    : "—",
              ],
              [
                "Coverage",
                (p: Policy) =>
                  p.coverageAmount != null
                    ? `₹${p.coverageAmount.toLocaleString("en-IN")}`
                    : "—",
              ],
              ["Summary", (p: Policy) => p.summary],
              ["Benefits", (p: Policy) => p.benefits],
            ] as Array<[string, (p: Policy) => ReactNode]>
          ).map(([label, render]) => (
            <tr key={label} className="border-b border-border align-top">
              <td className="p-3 font-bold text-muted-foreground">{label}</td>
              {policies.map((p) => (
                <td key={p.id} className="p-3 text-muted-foreground">
                  {render(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
