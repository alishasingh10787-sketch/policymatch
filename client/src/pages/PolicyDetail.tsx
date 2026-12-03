import { type FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { notify } from "@/lib/toast";

type Policy = {
  id: string;
  name: string;
  type: "insurance" | "government";
  summary: string;
  benefits: string;
  eligibilityText: string;
  documentsRequired?: string | null;
  premiumMin?: number | null;
  coverageAmount?: number | null;
  agency: { name: string };
};

export function PolicyDetail() {
  const { id } = useParams();
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [explanation, setExplanation] = useState("");
  const [message, setMessage] = useState("I am interested. Please contact me.");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!id) return;
    void api<{ policy: Policy }>(`/api/policies/${id}`).then((data) =>
      setPolicy(data.policy),
    );
  }, [id]);

  async function explain() {
    if (!id) return;
    try {
      const data = await api<{ explanation: string; aiUsed?: boolean }>(
        "/api/ai/explain",
        {
          method: "POST",
          body: JSON.stringify({ policyId: id }),
        },
      );
      setExplanation(data.explanation);
      notify.success(
        "Explanation ready",
        data.aiUsed === false ? "Fallback text (no OpenAI key)" : undefined,
      );
    } catch (err) {
      notify.error(
        "Explain failed",
        err instanceof Error ? err.message : undefined,
      );
    }
  }

  async function enquire(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    try {
      await api("/api/enquiries", {
        method: "POST",
        body: JSON.stringify({ policyId: id, message }),
      });
      setStatus("Enquiry submitted.");
      notify.success("Enquiry sent", "Track it under My enquiries");
    } catch (err) {
      notify.error(
        "Enquiry failed",
        err instanceof Error ? err.message : undefined,
      );
    }
  }

  if (!policy) {
    return <main className="mx-auto max-w-4xl px-6 py-8 text-sm">Loading…</main>;
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-6 px-6 py-8 lg:grid-cols-[1fr_280px]">
      <Card>
        <CardHeader className="gap-2">
          <TypeBadge type={policy.type} />
          <CardTitle>{policy.name}</CardTitle>
          <p className="text-sm text-muted-foreground">{policy.agency.name}</p>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <section>
            <h3 className="font-bold">Summary</h3>
            <p className="mt-1 text-muted-foreground">{policy.summary}</p>
          </section>
          <section>
            <h3 className="font-bold">Benefits</h3>
            <p className="mt-1 text-muted-foreground">{policy.benefits}</p>
          </section>
          <section>
            <h3 className="font-bold">Eligibility</h3>
            <p className="mt-1 text-muted-foreground">{policy.eligibilityText}</p>
          </section>
          {policy.documentsRequired && (
            <section>
              <h3 className="font-bold">Documents</h3>
              <p className="mt-1 text-muted-foreground">{policy.documentsRequired}</p>
            </section>
          )}
          {explanation && (
            <section className="rounded-md border border-border bg-muted/50 p-3">
              <h3 className="font-bold">Plain-language explanation</h3>
              <p className="mt-2 whitespace-pre-wrap text-muted-foreground">{explanation}</p>
            </section>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardContent className="space-y-3 p-4">
            {policy.premiumMin != null && (
              <p className="text-sm font-bold tabular-nums">
                From ₹{policy.premiumMin.toLocaleString("en-IN")}
              </p>
            )}
            {policy.coverageAmount != null && (
              <p className="text-xs text-muted-foreground tabular-nums">
                Coverage ₹{policy.coverageAmount.toLocaleString("en-IN")}
              </p>
            )}
            <Button className="w-full" variant="accent" onClick={() => void explain()}>
              Explain this policy
            </Button>
            <Button
              className="w-full"
              variant="outline"
              onClick={() =>
                void api("/api/shortlist", {
                  method: "POST",
                  body: JSON.stringify({ policyId: policy.id }),
                }).then(() => setStatus("Added to shortlist."))
              }
            >
              Shortlist
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Send enquiry</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={enquire}>
              <Input value={message} onChange={(e) => setMessage(e.target.value)} />
              <Button type="submit" className="w-full">
                Enquire
              </Button>
            </form>
            {status && <p className="mt-2 text-xs text-success">{status}</p>}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
