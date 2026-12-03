import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { TypeBadge } from "@/components/TypeBadge";
import { Button } from "@/components/ui/button";
import { ButtonLoader, PageLoader } from "@/components/ui/loader";
import { Input } from "@/components/ui/input";
import { Tooltip } from "@/components/ui/tooltip";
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
  region: string;
  officialUrl?: string | null;
  agency: { name: string };
};

function inr(n: number | null | undefined) {
  if (n == null) return "—";
  return `₹${n.toLocaleString("en-IN")}`;
}

export function PolicyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(true);
  const [explaining, setExplaining] = useState(false);
  const [enquiring, setEnquiring] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [message, setMessage] = useState(
    "I am interested. Please contact me about eligibility and next steps.",
  );
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    void api<{ policy: Policy }>(`/api/policies/${id}`)
      .then((data) => setPolicy(data.policy))
      .finally(() => setLoading(false));
  }, [id]);

  async function explain() {
    if (!id) return;
    setExplaining(true);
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
        data.aiUsed === false ? "Fallback text (AI unavailable)" : undefined,
      );
    } catch (err) {
      notify.error(
        "Explain failed",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setExplaining(false);
    }
  }

  async function enquire(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setEnquiring(true);
    try {
      const data = await api<{ enquiry: { id: string } }>("/api/enquiries", {
        method: "POST",
        body: JSON.stringify({ policyId: id, message }),
      });
      setStatus("Enquiry submitted.");
      notify.success(
        "Enquiry sent",
        "Pay the ₹99 fee so the agency can respond",
      );
      navigate(`/enquiries?pay=${data.enquiry.id}`);
    } catch (err) {
      notify.error(
        "Enquiry failed",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setEnquiring(false);
    }
  }

  if (loading) {
    return <PageLoader label="Loading policy details…" />;
  }

  if (!policy) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-8 text-sm text-muted-foreground">
        Policy not found.
      </main>
    );
  }

  const benefitRows = policy.benefits
    .split(/[.\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 6)
    .map((line) => ({
      benefit: line.slice(0, 48) + (line.length > 48 ? "…" : ""),
      provision: line,
      match: "Full Match",
    }));

  const whyPoints = [
    policy.summary,
    policy.eligibilityText,
    policy.premiumMin != null
      ? `Premium from ${inr(policy.premiumMin)} / year.`
      : null,
  ].filter(Boolean) as string[];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/match"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden>
            arrow_back
          </span>
          Back to Match Results
        </Link>
        <span className="font-mono text-[13px] text-muted-foreground">
          Region: {policy.region}
        </span>
      </div>

      <section className="flex flex-col justify-between gap-4 rounded border border-border bg-card p-5 shadow-sm lg:flex-row lg:items-center">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <TypeBadge type={policy.type} />
            <span className="inline-flex items-center rounded-sm bg-success-bg px-2 py-0.5 text-xs font-bold text-success">
              Profile Fit
            </span>
            <span className="text-sm text-muted-foreground">{policy.agency.name}</span>
          </div>
          <h1 className="font-display text-2xl font-bold md:text-[28px]">{policy.name}</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">{policy.summary}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Tooltip content="Plain-language explanation grounded in catalog fields">
            <Button variant="accent" onClick={() => void explain()} disabled={explaining}>
              {explaining ? (
                <ButtonLoader label="Explaining…" />
              ) : (
                <>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden>
                    auto_awesome
                  </span>
                  Explain This Policy
                </>
              )}
            </Button>
          </Tooltip>
          <Button variant="outline" asChild>
            <Link to={`/compare?ids=${policy.id}`}>Compare</Link>
          </Button>
          <Tooltip content="Creates an enquiry; ₹99 demo fee is paid from My Enquiries">
            <Button
              onClick={() =>
                document.getElementById("enquire-form")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Enquire (₹99 Fee)
            </Button>
          </Tooltip>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          [
            policy.type === "insurance" ? "Sum Insured" : "Cover Limit",
            inr(policy.coverageAmount),
            "From catalog",
          ],
          [
            "Annual Premium",
            policy.premiumMin != null ? `${inr(policy.premiumMin)}/yr` : "—",
            policy.type === "insurance" ? "Incl. demo GST · Sec 80D" : "Citizen fee if any",
          ],
          ["Eligibility", "See checklist", policy.eligibilityText.slice(0, 42) + "…"],
          ["Region", policy.region, "Service / scheme geography"],
        ].map(([label, value, hint]) => (
          <div
            key={label}
            className="flex flex-col gap-0.5 rounded border border-border bg-card p-4 shadow-sm"
          >
            <span className="text-xs font-bold text-muted-foreground">{label}</span>
            <span className="font-display text-xl font-bold tabular-nums">{value}</span>
            <Tooltip content={hint}>
              <span className="cursor-help truncate text-sm text-muted-foreground">{hint}</span>
            </Tooltip>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <section className="flex flex-col gap-4 lg:col-span-8">
          <div className="overflow-hidden rounded border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between border-b border-border bg-muted/60 px-5 py-3.5">
              <h2 className="text-lg font-bold">Coverage Breakdown & Limits</h2>
              <span className="text-xs font-bold text-muted-foreground">
                Grounded in catalog wording
              </span>
            </div>
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-border">
                <tr>
                  <th className="px-5 py-2.5 text-xs font-bold text-muted-foreground">
                    Benefit
                  </th>
                  <th className="px-5 py-2.5 text-xs font-bold text-muted-foreground">
                    Plan Provision
                  </th>
                  <th className="px-5 py-2.5 text-right text-xs font-bold text-muted-foreground">
                    Profile Match
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(benefitRows.length
                  ? benefitRows
                  : [
                      {
                        benefit: "Core cover",
                        provision: policy.summary,
                        match: "Full Match",
                      },
                    ]
                ).map((row) => (
                  <tr key={row.benefit}>
                    <td className="px-5 py-3 text-[15px] font-bold">{row.benefit}</td>
                    <td className="px-5 py-3 text-muted-foreground">{row.provision}</td>
                    <td className="px-5 py-3 text-right">
                      <span className="rounded-sm bg-success-bg px-2 py-0.5 text-xs font-bold text-success">
                        {row.match}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {explanation && (
            <div className="rounded border border-border bg-muted/40 p-4">
              <h3 className="text-sm font-bold">Plain-language explanation</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                {explanation}
              </p>
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-4 lg:col-span-4">
          <div className="flex flex-col gap-3 rounded border border-border bg-card p-5 shadow-sm">
            <h2 className="text-lg font-bold">Why It Fits Your Family</h2>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {whyPoints.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span
                    className="material-symbols-outlined mt-0.5 text-[16px] text-success"
                    aria-hidden
                  >
                    check_circle
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <Button variant="accent" asChild>
              <Link to={`/advisor?policyId=${policy.id}`}>
                <span className="material-symbols-outlined text-[16px]" aria-hidden>
                  forum
                </span>
                Ask AI Advisor About Exclusions
              </Link>
            </Button>
          </div>

          <div className="flex flex-col gap-2.5 rounded border border-border bg-card p-5 shadow-sm">
            <h3 className="text-[15px] font-bold">Official Grounding Sources</h3>
            <p className="text-sm text-muted-foreground">
              Verified by PolicyMatch Compliance · demo catalog
            </p>
            <div className="flex flex-col gap-1.5 font-mono text-[13px]">
              {policy.documentsRequired
                ?.split(",")
                .map((d) => d.trim())
                .filter(Boolean)
                .map((doc) => (
                  <span key={doc}>• {doc}</span>
                )) ?? <span>• Catalog summary fields</span>}
              {policy.officialUrl && (
                <a
                  className="text-accent underline-offset-2 hover:underline"
                  href={policy.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  • Official URL
                </a>
              )}
            </div>
          </div>

          <form
            id="enquire-form"
            className="flex flex-col gap-3 rounded border border-border bg-card p-5 shadow-sm"
            onSubmit={enquire}
          >
            <h3 className="text-[15px] font-bold">Enquire (₹99 Fee)</h3>
            <Input value={message} onChange={(e) => setMessage(e.target.value)} />
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={enquiring}>
                {enquiring ? <ButtonLoader label="Sending…" /> : "Send Enquiry"}
              </Button>
              <Tooltip content="Save to shortlist for later comparison">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    void api("/api/shortlist", {
                      method: "POST",
                      body: JSON.stringify({ policyId: policy.id }),
                    }).then(() => {
                      setStatus("Added to shortlist.");
                      notify.success("Shortlisted");
                    })
                  }
                >
                  Shortlist
                </Button>
              </Tooltip>
            </div>
            {status && <p className="text-xs text-success">{status}</p>}
          </form>
        </aside>
      </div>
    </main>
  );
}
