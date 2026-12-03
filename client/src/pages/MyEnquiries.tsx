import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLoader, PageLoader } from "@/components/ui/loader";
import { Tooltip } from "@/components/ui/tooltip";
import { api } from "@/lib/api";
import { notify } from "@/lib/toast";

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
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [params] = useSearchParams();
  const [note, setNote] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await api<{ enquiries: Enquiry[] }>("/api/enquiries");
      setEnquiries(data.enquiries);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (params.get("cancelled") === "1") {
      setNote("Checkout cancelled — you can retry the ₹99 fee anytime.");
      notify.error("Payment cancelled", "No charge was made");
    }
  }, [params]);

  useEffect(() => {
    const sessionId = params.get("session_id");
    if (params.get("paid") === "1" && sessionId) {
      void api("/api/payments/confirm", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      })
        .then(() => {
          setNote("Payment confirmed.");
          notify.success("Payment confirmed");
          return load();
        })
        .catch((err) => {
          const message = err instanceof Error ? err.message : "Confirm failed";
          setNote(message);
          notify.error("Payment confirm failed", message);
        });
    }
  }, [params]);

  useEffect(() => {
    const payId = params.get("pay");
    if (!payId || loading || enquiries.length === 0) return;
    const target = enquiries.find((e) => e.id === payId);
    if (target && target.paymentStatus !== "paid") {
      setNote(`Enquiry ready — pay ₹99 to notify ${target.agency.name}.`);
    }
  }, [params, enquiries, loading]);

  async function pay(enquiryId: string) {
    setPayingId(enquiryId);
    try {
      const data = await api<{ url: string }>("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ enquiryId }),
      });
      if (!data.url) {
        throw new Error("Stripe Checkout URL missing");
      }
      window.location.href = data.url;
    } catch (err) {
      notify.error(
        "Payment failed",
        err instanceof Error ? err.message : undefined,
      );
      setPayingId(null);
    }
  }

  const pendingPay = enquiries.filter((e) => e.paymentStatus !== "paid").length;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-6 py-6">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-4 md:flex-row md:items-center">
        <h1 className="font-display text-2xl font-bold md:text-[28px]">
          My Policy Enquiries
        </h1>
        <Button variant="outline" asChild>
          <Link to="/match">+ New Enquiry</Link>
        </Button>
      </section>

      {pendingPay > 0 && (
        <div className="rounded border border-border bg-govt/60 px-4 py-3 text-sm text-govt-fg">
          <strong className="font-bold">{pendingPay} enquiry(ies)</strong> awaiting the ₹99
          verification fee before an agency can respond.
        </div>
      )}
      {note && <p className="text-sm text-success">{note}</p>}

      {loading ? (
        <PageLoader label="Loading enquiries…" />
      ) : (
        <div className="overflow-hidden rounded border border-border bg-card shadow-sm">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left">
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Enquiry ID
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Policy
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Agency
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Status
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Fee
                </th>
                <th className="px-5 py-3 text-xs font-bold text-muted-foreground">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
            {enquiries.map((e) => (
              <tr
                key={e.id}
                id={`enquiry-${e.id}`}
                className={`border-b border-border ${
                  params.get("pay") === e.id ? "bg-secondary/40" : ""
                }`}
              >
                <td className="px-5 py-3 font-mono text-[13px]">
                  {e.id.slice(0, 10).toUpperCase()}
                </td>
                  <td className="px-5 py-3">
                    <div className="space-y-1">
                      <TypeBadge type={e.policy.type} />
                      <div className="font-bold">{e.policy.name}</div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{e.agency.name}</td>
                  <td className="px-5 py-3">
                    <Badge variant="outline">{e.status}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    <Badge
                      variant={e.paymentStatus === "paid" ? "success" : "warning"}
                    >
                      {e.paymentStatus === "paid"
                        ? "Paid ₹99"
                        : "Payment Pending (₹99)"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    {e.paymentStatus !== "paid" && (
                      <Tooltip content="Opens Stripe Checkout (test mode) for the ₹99 enquiry fee">
                        <Button
                          size="sm"
                          variant="accent"
                          onClick={() => void pay(e.id)}
                          disabled={payingId === e.id}
                        >
                          {payingId === e.id ? (
                            <ButtonLoader label="Opening…" />
                          ) : (
                            "Pay ₹99 via UPI / Card"
                          )}
                        </Button>
                      </Tooltip>
                    )}
                  </td>
                </tr>
              ))}
              {enquiries.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-8 text-center text-sm text-muted-foreground"
                  >
                    No enquiries yet.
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
