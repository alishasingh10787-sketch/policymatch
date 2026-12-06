import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

export function Landing() {
  return (
    <main className="flex-1">
      <section className="hero-surface border-b border-border text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-24">
          <h1 className="max-w-3xl text-balance font-display text-4xl font-bold tracking-tight md:text-5xl">
            Find the right insurance plan and government scheme for your household.
          </h1>
          <p className="max-w-2xl text-pretty text-base text-zinc-300">
            PolicyMatch evaluates your family size, income bracket, and state eligibility
            to rank IRDAI-regulated insurance plans alongside central and state welfare
            schemes in one transparent view.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button variant="accent" size="lg" asChild>
              <Link to="/register">Build My Profile & Match</Link>
            </Button>
            <Tooltip content="Sign in to browse ranked sample matches from the demo catalog">
              <Button
                size="lg"
                className="border border-white/25 bg-zinc-800 text-white hover:bg-zinc-700"
                asChild
              >
                <Link to="/login">Browse Sample Matches</Link>
              </Button>
            </Tooltip>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-display text-2xl font-bold md:text-[28px]">
              From household profile to verified shortlist
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              Answer four structured steps and review why each option fits.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              [
                "01 · Profile",
                "Share household & income",
                "Enter your state, annual income, family members, and existing cover in under two minutes.",
              ],
              [
                "02 · Compare",
                "Review ranked fit scores",
                "Inspect plain-language explanations, waiting periods, and side-by-side comparisons.",
              ],
              [
                "03 · Enquire",
                "Submit a verified enquiry",
                "Pay a one-time ₹99 fee to connect with an IRDAI-licensed advisor or scheme desk.",
              ],
            ].map(([step, title, body]) => (
              <div
                key={step}
                className="flex flex-col gap-2 rounded border border-border bg-muted/60 p-5"
              >
                <span className="font-mono text-[13px] font-medium text-accent">{step}</span>
                <h3 className="text-[15px] font-bold">{title}</h3>
                <p className="text-sm text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="coverage-types" className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-6 py-12 lg:grid-cols-12">
          <div className="flex flex-col gap-2.5 lg:col-span-5">
            <h2 className="font-display text-2xl font-bold md:text-[28px]">
              Two distinct protection tracks, evaluated together
            </h2>
            <p className="text-sm text-muted-foreground">
              PolicyMatch labels every result clearly so you never confuse a government
              welfare entitlement with a commercial policy.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="flex flex-col gap-2.5 rounded border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-sm bg-insurance px-2.5 py-0.5 text-xs font-bold text-insurance-fg">
                  Insurance Plan
                </span>
                <span className="font-mono text-[13px] tabular-nums">₹5L – ₹2Cr</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Private health, term life, and critical illness plans regulated by IRDAI
                with Section 80D/80C tax eligibility.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 rounded border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-sm bg-govt px-2.5 py-0.5 text-xs font-bold text-govt-fg">
                  Govt Scheme
                </span>
                <span className="font-mono text-[13px] tabular-nums">Zero / Low Fee</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Central and state welfare programs including Ayushman Bharat PM-JAY,
                PMJJBY, and state health assurances.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="trust" className="bg-accent text-accent-foreground">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-8 md:flex-row md:items-center">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-xl font-bold md:text-[22px]">
              Grounded in official circulars and transparent fee rules
            </h2>
            <p className="text-sm text-accent-foreground/90">
              Every AI explanation cites the exact policy brochure, IRDAI circular, or
              government gazette notification.
            </p>
          </div>
          <Button
            size="sm"
            className="shrink-0 bg-primary text-primary-foreground hover:bg-primary/90"
            asChild
          >
            <Link to="/register">Start Eligibility Check</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
