import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/loader";
import { Tooltip } from "@/components/ui/tooltip";
import { api } from "@/lib/api";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

type Enquiry = {
  id: string;
  status: "new" | "contacted" | "closed";
  paymentStatus: string;
  message: string;
  createdAt?: string;
  policy: { name: string };
  user: { name: string; email: string };
};

export function EnquiryInbox() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "awaiting">("all");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await api<{ enquiries: Enquiry[] }>("/api/enquiries");
      setEnquiries(data.enquiries);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load inbox");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(id: string, status: Enquiry["status"]) {
    try {
      await api(`/api/enquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      notify.success("Enquiry updated");
      await load();
    } catch (err) {
      notify.error(
        "Update failed",
        err instanceof Error ? err.message : undefined,
      );
    }
  }

  const filtered = useMemo(() => {
    if (filter === "awaiting") {
      return enquiries.filter((e) => e.status === "new");
    }
    return enquiries;
  }, [enquiries, filter]);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-6 py-6">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-[28px]">
            Enquiry Inbox
          </h1>
          <p className="text-sm text-muted-foreground">
            Respond to verified citizen enquiries after ₹99 fee confirmation.
          </p>
        </div>
        <div className="flex gap-2">
          {(
            [
              ["all", `All (${enquiries.length})`],
              [
                "awaiting",
                `Awaiting (${enquiries.filter((e) => e.status === "new").length})`,
              ],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn(
                "h-8 rounded-sm px-3 text-xs font-bold",
                filter === value
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:bg-muted",
              )}
            >
              {label}
            </button>
          ))}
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

      {loading ? (
        <PageLoader label="Loading inbox…" />
      ) : (
        <div className="overflow-x-auto rounded border border-border bg-card shadow-sm">
          <table className="w-full min-w-[800px] border-collapse text-left text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Citizen
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Policy
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Message
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Fee
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  SLA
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
              {filtered.map((e) => (
                <tr key={e.id} className="align-top">
                  <td className="px-5 py-3.5">
                    <div className="font-bold">{e.user.name}</div>
                    <div className="text-xs text-muted-foreground">{e.user.email}</div>
                  </td>
                  <td className="px-5 py-3.5 font-bold">{e.policy.name}</td>
                  <td className="max-w-xs px-5 py-3.5 text-muted-foreground">
                    {e.message}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      variant={e.paymentStatus === "paid" ? "success" : "warning"}
                    >
                      {e.paymentStatus === "paid" ? "Verified ₹99" : e.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[13px] text-muted-foreground">
                    {e.status === "new" ? "< 4h" : "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      className="h-8 rounded-sm border border-input bg-card px-2 text-xs"
                      value={e.status}
                      onChange={(ev) =>
                        void updateStatus(e.id, ev.target.value as Enquiry["status"])
                      }
                    >
                      <option value="new">new</option>
                      <option value="contacted">contacted</option>
                      <option value="closed">closed</option>
                    </select>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Tooltip content="Marks enquiry as contacted">
                      <Button
                        size="sm"
                        variant="accent"
                        disabled={e.paymentStatus !== "paid"}
                        onClick={() => void updateStatus(e.id, "contacted")}
                      >
                        Send Proposal
                      </Button>
                    </Tooltip>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-8 text-center text-sm text-muted-foreground"
                  >
                    No enquiries in this filter.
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
