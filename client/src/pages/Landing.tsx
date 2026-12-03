import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

export function Landing() {
  return (
    <main className="flex-1">
      <section className="hero-surface border-b border-border text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-24">
          <p className="font-display text-2xl font-bold tracking-tight md:text-3xl">
            PolicyMatch
          </p>
          <h1 className="max-w-3xl text-balance font-display text-4xl font-bold tracking-tight md:text-5xl">
            Find the right insurance plan and government scheme for your household.
          </h1>
          <p className="max-w-2xl text-base text-zinc-300">
            Tell us what you need. We filter real options from the catalog, explain the
            fit, and connect you to the right agency.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="accent" size="lg" asChild>
              <Link to="/register">Build my profile & match</Link>
            </Button>
            <Button
              size="lg"
              className="border border-white/20 bg-transparent text-white hover:bg-white/10"
              asChild
            >
              <Link to="/login">Browse after sign in</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="font-display text-2xl font-bold">How it works</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Profile → Match → Enquire. Deterministic filters first; AI explains the fit.
          After sign-in, use <span className="font-bold text-foreground">Story mode</span>{" "}
          for a guided walkthrough.
        </p>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["1. Requirements", "Age, city, goals, budget, insurance and/or government."],
            ["2. Match", "Catalog filter + Fit Score with plain-language why."],
            ["3. Enquire", "Shortlist, compare, enquire, optional ₹99 demo fee."],
          ].map(([title, body]) => (
            <li key={title} className="rounded-md border border-border bg-card p-4 shadow-sm">
              <h3 className="text-sm font-bold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-md border border-border bg-card p-4 shadow-sm">
            <h3 className="text-sm font-bold">What you can do</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Match private insurance plans and government schemes together</li>
              <li>Compare up to three options side by side</li>
              <li>Chat with an AI advisor grounded in catalog tools</li>
              <li>Pay a demo ₹99 enquiry fee (Stripe test or simulated)</li>
            </ul>
          </div>
          <div className="rounded-md border border-border bg-card p-4 shadow-sm">
            <h3 className="text-sm font-bold">Demo accounts</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              user@demo.com / Password123! · agency@demo.com · admin@demo.com
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Add OPENAI_API_KEY in server/.env for live AI ranking and chat — see
              docs/OPENAI_SETUP.md.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted/40">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 py-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-xl font-bold">Insurance plans</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Private IRDAI-style demo plans with premium ranges and coverage amounts.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold">Government schemes</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Central/state-style demo schemes with documents checklist and apply guidance.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8">
        <p className="text-xs text-muted-foreground">
          Demo catalog for portfolio / educational use. Not real IRDAI products or
          official government benefits.
        </p>
      </section>
    </main>
  );
}
