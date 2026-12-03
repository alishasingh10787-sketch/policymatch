import { useEffect, useState } from "react";

import { TypeBadge } from "@/components/TypeBadge";
import { api } from "@/lib/api";

export function AdminPanel() {
  const [agencies, setAgencies] = useState<Array<{ id: string; name: string; type: string }>>(
    [],
  );
  const [policies, setPolicies] = useState<
    Array<{ id: string; name: string; type: "insurance" | "government"; agency: { name: string } }>
  >([]);

  useEffect(() => {
    void Promise.all([
      api<{ agencies: typeof agencies }>("/api/agencies"),
      api<{ policies: typeof policies }>("/api/policies"),
    ]).then(([a, p]) => {
      setAgencies(a.agencies);
      setPolicies(p.policies);
    });
  }, []);

  return (
    <main className="mx-auto max-w-6xl flex-1 space-y-8 px-6 py-8">
      <h1 className="font-display text-2xl font-bold">Admin</h1>

      <section>
        <h2 className="text-sm font-bold">Agencies</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-2">Name</th>
              <th className="p-2">Type</th>
            </tr>
          </thead>
          <tbody>
            {agencies.map((a) => (
              <tr key={a.id} className="border-b border-border">
                <td className="p-2 font-bold">{a.name}</td>
                <td className="p-2 text-muted-foreground">{a.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="text-sm font-bold">Policies</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-2">Type</th>
              <th className="p-2">Name</th>
              <th className="p-2">Agency</th>
            </tr>
          </thead>
          <tbody>
            {policies.map((p) => (
              <tr key={p.id} className="border-b border-border">
                <td className="p-2">
                  <TypeBadge type={p.type} />
                </td>
                <td className="p-2 font-bold">{p.name}</td>
                <td className="p-2 text-muted-foreground">{p.agency.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
