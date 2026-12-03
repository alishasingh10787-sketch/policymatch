import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";

type Item = {
  policyId: string;
  policy: {
    id: string;
    name: string;
    type: "insurance" | "government";
    summary: string;
    agency: { name: string };
  };
};

export function Shortlist() {
  const [items, setItems] = useState<Item[]>([]);

  async function load() {
    const data = await api<{ shortlist: Item[] }>("/api/shortlist");
    setItems(data.shortlist);
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <main className="mx-auto max-w-5xl flex-1 px-6 py-8">
      <h1 className="font-display text-2xl font-bold">Shortlist</h1>
      <div className="mt-6 grid gap-4">
        {items.map((item) => (
          <Card key={item.policyId}>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div className="space-y-2">
                <TypeBadge type={item.policy.type} />
                <CardTitle className="text-base">{item.policy.name}</CardTitle>
                <p className="text-xs text-muted-foreground">{item.policy.agency.name}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" asChild>
                  <Link to={`/policies/${item.policy.id}`}>View</Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void api(`/api/shortlist/${item.policyId}`, {
                      method: "DELETE",
                    }).then(load)
                  }
                >
                  Remove
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{item.policy.summary}</p>
            </CardContent>
          </Card>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground">No shortlisted policies yet.</p>
        )}
      </div>
    </main>
  );
}
