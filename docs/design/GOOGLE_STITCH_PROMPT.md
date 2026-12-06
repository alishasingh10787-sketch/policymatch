# Google Stitch — PolicyMatch UI Prompt

Copy sections below into Stitch. Use **Prompt A** for the full product system, then **Prompt B–G** for individual screens if Stitch works better one screen at a time.

---

## Prompt A — Product system (paste first)

```
Design a clean, credible web app UI for “PolicyMatch” — a platform that matches people to insurance plans AND government schemes based on their requirements, then lets them compare, shortlist, enquire with agencies, chat with an AI advisor, and pay a small application fee (Stripe test).

Brand & visual direction:
- Product name “PolicyMatch” must be a strong hero-level brand signal on the landing page (not just a small nav wordmark).
- Look: modern public-service + fintech utility. Trustworthy, calm, precise.
- NOT: purple-to-indigo AI gradients, neon glow, glassmorphism overload, dark-mode-first, terracotta/cream “AI default” aesthetic, emoji-heavy UI, rounded-full pill spam, multi-layer fancy shadows.
- Color system (canonical): Primary Zinc-900 #18181B; CTA Crimson-Rose #BE123C; Tertiary/Gov Saffron-Amber #B45309; canvas #FAFAFA; cards #FFFFFF with 1px #E4E4E7 borders + shadow-sm. Insurance badge #FFE4E6/#9F1239; Government badge #FEF3C7/#78350F. ZERO blue, ZERO dull green, ZERO purple gradients.
- Typography: Plus Jakarta Sans for headings; DM Sans for UI/body; JetBrains Mono for codes. Never Inter.
- Layout: high-density compact spacing (16–24px gutters), max-w-7xl 1280px. Cards only for interactive results. No card grid in the hero.
- Desktop-first but responsive; radii 6/8/12px.

Product features to reflect in the UI system:
1. Dual catalog badges: Insurance | Government
2. Requirements profile wizard
3. AI-ranked match results (fit score + short “why it fits”)
4. Compare up to 3 policies
5. Shortlist
6. Enquiry to agency + payment status (₹99 application fee)
7. AI Policy Advisor chat (streaming)
8. Roles: Citizen/User, Agency partner, Admin (different nav)

Deliver:
- A cohesive design system (colors, type, badges, buttons, form fields, tables)
- Screen set listed below as high-fidelity desktop mockups
- Light motion notes: subtle fade-in on results, soft streaming cursor in chat — not noisy animation

Tone: Indian public digital infrastructure meets modern SaaS — clear, helpful, serious, not playful startup kitsch.
```

---

## Prompt B — Landing

```
PolicyMatch landing page, desktop.

First viewport = one composition only:
- Dominant full-bleed atmospheric background (soft abstract map/document texture or calm civic skyline blur — not stock collage, not inset hero card)
- Large brand wordmark “PolicyMatch”
- One headline: “Insurance and government schemes, matched to you.”
- One supporting sentence: “Tell us what you need. We filter real options, explain the fit, and connect you to the right agency.”
- One CTA group: “Get matched” (primary) and “Browse policies” (secondary)
- No stats strip, no feature card grid, no floating badges on the hero image.

Below the fold (separate sections, one job each):
1. How it works — 3 simple steps (Profile → Match → Enquire)
2. Dual coverage — Insurance plans + Government schemes side by side (not cards-in-hero; simple split)
3. Trust strip — “Demo catalog for portfolio / educational use” disclaimer

Nav: Logo, Browse, How it works, Login, Sign up.
```

---

## Prompt C — Auth + Profile

```
PolicyMatch screens:

1) Login — centered form, email/password, link to register. Calm, minimal. Brand mark above form.
2) Register — name, email, password. Note: citizen accounts only.
3) Requirements Profile — multi-section form (not a tiny modal):
   - Age, city, state
   - Income band select: Below 3L / 3–6L / 6–12L / Above 12L
   - Goals multi-select chips: health, life, motor, education, housing, farming, subsidy
   - Preferred types: Insurance / Government / Both
   - Budget max (optional)
   - Priorities text/chips
   Primary button: “Save & Find matches”
Clear validation states. Left summary panel showing “Your matching inputs” preview.
```

---

## Prompt D — Match results + Detail + Compare

```
PolicyMatch user flows:

1) Match Results page
- Top bar filters: type (All / Insurance / Government), search
- Results list or restrained grid of policy result rows:
  - Type badge
  - Policy name + agency name
  - Fit score (0–100) as a compact meter, not a huge donut
  - 1–2 line “Why it fits” AI explanation
  - Caveats in muted text
  - Actions: View, Shortlist, Compare checkbox
- Empty state and loading state
- Small label when AI used vs heuristic fallback

2) Policy Detail
- Header with type badge, name, agency
- Sections: Summary, Benefits, Eligibility, Documents (gov), Premium/coverage (insurance)
- Sidebar: Fit context, “Explain in plain language” button, Enquire CTA, Shortlist

3) Compare
- Table comparing 2–3 selected policies (name, type, agency, premium/cost, coverage, region, key benefits)
- No decorative charts. Clear “differences” highlight row optional.
```

---

## Prompt E — Shortlist, Enquiries, Payments

```
PolicyMatch:

1) Shortlist — saved policies with remove action and “Enquire” .
2) My Enquiries — table/list:
   - Policy, agency, status (New / Contacted / Closed)
   - Payment status (Unpaid / Pending / Paid)
   - For Unpaid: “Pay ₹99 application fee” button
   - Success state after Stripe return: Paid badge
Keep it operational and clear — like a citizen service desk, not a shopping cart carnival.
```

---

## Prompt F — AI Policy Advisor chat

```
PolicyMatch AI Policy Advisor screen.

- Left or top: short disclaimer “Answers use your profile and catalog data; may be incomplete.”
- Chat transcript: user bubbles + assistant bubbles
- Assistant can show compact “referenced policy” chips under a message (name + type badge)
- Streaming state: partial text + subtle cursor
- Composer at bottom with send
- Suggested prompts: “Best health cover under 10k?”, “Any government education schemes for my profile?”, “Explain waiting periods simply”
Do NOT make it look like a generic purple ChatGPT clone. Same PolicyMatch teal/ink system.
```

---

## Prompt G — Agency + Admin

```
PolicyMatch partner consoles (same design system):

1) Agency — My Policies
- Table of listings with type badge, active toggle, edit/create form drawer or page
- Fields: type, name, summary, benefits, eligibility, tags, region, age/income bounds, premium, coverage, documents, official URL

2) Agency — Enquiry Inbox
- Leads list: user, policy, message, status dropdown (New → Contacted → Closed), payment badge

3) Admin — simple panel
- Agencies list + policies overview
- Dense but readable tables, not a bloated analytics dashboard
```

---

## Stitch tips

1. Run **Prompt A** once to lock the system.  
2. Then generate **B → G** as separate frames in the same file.  
3. Ask Stitch to export frames named: `Landing`, `Login`, `Register`, `Profile`, `Match`, `Detail`, `Compare`, `Shortlist`, `Enquiries`, `Chat`, `AgencyPolicies`, `AgencyInbox`, `Admin`.  
4. If output drifts purple/dark: reply with “Restyle to deep teal/ink + warm off-white; remove purple gradients and glow.”

---

## One-shot mega prompt (if Stitch prefers a single paste)

```
Design high-fidelity desktop UI for PolicyMatch, an Indian-context web app that matches users to insurance plans and government schemes.

Visual system: Zinc-900 #18181B primary ink, Crimson-Rose #BE123C conversion CTAs, Saffron-Amber #B45309 gov/tertiary, #FAFAFA canvas, white cards with 1px hairline borders, Plus Jakarta Sans + DM Sans (no Inter). Insurance rose badges, Government saffron badges. High-density shadcn look. No blue, no dull green, no purple AI gradients, no neon glow, no emoji, no hero card collage.

Screens: Landing (brand-first full-bleed hero with one headline + one sentence + two CTAs only in first viewport), Login, Register, Requirements Profile wizard, Match results with fit score + why-it-fits, Policy detail with Explain CTA, Compare table (2–3), Shortlist, My Enquiries with Pay ₹99 fee state, AI Policy Advisor chat (streaming, grounded chips), Agency My Policies, Agency Enquiry Inbox, Admin tables.

Components: primary/secondary buttons, text inputs, selects, chips, type badges, score meter, data tables, chat bubbles, empty/loading states. Cards only for interactive results. One job per section. Responsive-ready.
```
