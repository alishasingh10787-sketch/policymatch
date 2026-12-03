import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

type Enquiry = {
  id: string;
  status: string;
  paymentStatus: string;
  message: string;
  policy: { name: string; type: "insurance" | "government" };
  agency: { name: string };
};

export function MyEnquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [params] = useSearchParams();
  const [note, setNote] = useState("");

  async function load() {
    const data = await api<{ enquiries: Enquiry[] }>("/api/enquiries");
    setEnquiries(data.enquiries);
  }

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    const sessionId = params.get("session_id");
    if (params.get("paid") === "1" && sessionId) {
      void api("/api/payments/confirm", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      })
        .then(() => {
          setNote("Payment confirmed.");
          return load();
        })
        .catch((err) => setNote(err instanceof Error ? err.message : "Confirm failed"));
    }
  }, [params]);

  async function pay(enquiryId: string) {
    const data = await api<{ url?: string; simulated?: boolean; paymentId?: string }>(
      "/api/payments/checkout",
      {
        method: "POST",
        body: JSON.stringify({ enquiryId }),
      },
    );
    if (data.url) {
      window.location.href = data.url;
      return;
    }
    setNote("Demo pay completed (Stripe keys not configured).");
    await load();
  }

  return (
    <main className="mx-auto max-w-5xl flex-1 px-6 py-8">
      <h1 className="font-display text-2xl font-bold">My enquiries</h1>
      {note && <p className="mt-2 text-sm text-success">{note}</p>}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-3 font-bold">Policy</th>
              <th className="p-3 font-bold">Agency</th>
              <th className="p-3 font-bold">Status</th>
              <th className="p-3 font-bold">Payment</th>
              <th className="p-3 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((e) => (
              <tr key={e.id} className="border-b border-border">
                <td className="p-3">
                  <div className="space-y-1">
                    <TypeBadge type={e.policy.type} />
                    <div className="font-bold">{e.policy.name}</div>
                  </div>
                </td>
                <td className="p-3 text-muted-foreground">{e.agency.name}</td>
                <td className="p-3">
                  <Badge variant="outline">{e.status}</Badge>
                </td>
                <td className="p-3">
                  <Badge variant={e.paymentStatus === "paid" ? "success" : "outline"}>
                    {e.paymentStatus}
                  </Badge>
                </td>
                <td className="p-3">
                  {e.paymentStatus !== "paid" && (
                    <Button size="sm" variant="accent" onClick={() => void pay(e.id)}>
                      Pay ₹99 enquiry fee
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
