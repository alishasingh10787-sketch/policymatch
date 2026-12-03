import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/store/hooks";

const STORAGE_KEY = "policymatch_story_v1";

type Step = {
  id: string;
  title: string;
  body: string;
  path: string;
  target: string; // data-tour selector
};

const STEPS: Step[] = [
  {
    id: "welcome",
    title: "Welcome to PolicyMatch",
    body: "In a few steps you’ll set requirements, get ranked insurance + government matches, shortlist, enquire, and optionally ask the AI advisor.",
    path: "/profile",
    target: "[data-tour='nav-profile']",
  },
  {
    id: "profile",
    title: "Step 1 — Requirements profile",
    body: "Tell us age, city, income band, goals, and budget. Filters use this before any AI call.",
    path: "/profile",
    target: "[data-tour='page-profile']",
  },
  {
    id: "match",
    title: "Step 2 — Check my matches",
    body: "Run Match to see Fit Scores. Compare up to 3, or shortlist plans/schemes you like.",
    path: "/match",
    target: "[data-tour='nav-match']",
  },
  {
    id: "shortlist",
    title: "Step 3 — Shortlist",
    body: "Save options here, then open a policy to enquire with the agency.",
    path: "/shortlist",
    target: "[data-tour='nav-shortlist']",
  },
  {
    id: "enquiries",
    title: "Step 4 — Enquiries & ₹99 fee",
    body: "Track enquiry status. Pay the ₹99 application fee via Stripe Checkout (test mode).",
    path: "/enquiries",
    target: "[data-tour='nav-enquiries']",
  },
  {
    id: "advisor",
    title: "Step 5 — AI Policy Advisor",
    body: "Ask questions grounded in catalog tools. Needs OPENAI_API_KEY for live answers.",
    path: "/advisor",
    target: "[data-tour='nav-advisor']",
  },
];

export function StoryMode() {
  const user = useAppSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const step = STEPS[index];

  const shouldOffer = useMemo(
    () => Boolean(user && user.role === "user"),
    [user],
  );

  useEffect(() => {
    if (!shouldOffer) return;
    const done = localStorage.getItem(STORAGE_KEY);
    if (!done) setOpen(true);
  }, [shouldOffer]);

  useEffect(() => {
    if (!open || !step) return;
    if (location.pathname !== step.path) {
      navigate(step.path);
      return;
    }
    const tick = () => {
      const el = document.querySelector(step.target);
      if (el) setRect(el.getBoundingClientRect());
      else setRect(null);
    };
    tick();
    const id = window.setTimeout(tick, 250);
    window.addEventListener("resize", tick);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("resize", tick);
    };
  }, [open, step, location.pathname, navigate]);

  useEffect(() => {
    const handler = () => {
      setIndex(0);
      setOpen(true);
    };
    window.addEventListener("policymatch:start-story", handler);
    return () => window.removeEventListener("policymatch:start-story", handler);
  }, []);

  if (!open || !shouldOffer || !step) return null;

  function finish() {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  }

  function next() {
    if (index >= STEPS.length - 1) {
      finish();
      return;
    }
    setIndex((i) => i + 1);
  }

  function back() {
    setIndex((i) => Math.max(0, i - 1));
  }

  const pad = 8;
  const highlight = rect
    ? {
        top: Math.max(8, rect.top - pad),
        left: Math.max(8, rect.left - pad),
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
      }
    : null;

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-black/55" onClick={finish} />
      {highlight && (
        <div
          className="pointer-events-none absolute rounded-md ring-2 ring-accent shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]"
          style={{
            top: highlight.top,
            left: highlight.left,
            width: highlight.width,
            height: highlight.height,
          }}
        />
      )}

      <div className="absolute bottom-8 left-1/2 z-[81] w-[min(440px,calc(100%-2rem))] -translate-x-1/2 rounded-lg border border-border bg-card p-4 shadow-sm">
        <p className="text-xs font-bold text-accent">
          Story mode · {index + 1}/{STEPS.length}
        </p>
        <h2 className="mt-1 font-display text-lg font-bold">{step.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={finish}>
            Skip tour
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={back} disabled={index === 0}>
              Back
            </Button>
            <Button variant="accent" size="sm" onClick={next}>
              {index === STEPS.length - 1 ? "Finish" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function startStoryMode() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("policymatch:start-story"));
}
