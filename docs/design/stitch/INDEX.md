# Stitch UI export — PolicyMatch

Source: local download `stitch_policymatch_civic_fintech_ui` (Google Stitch project).  
These are **HTML reference mocks** (Tailwind CDN), not a native Figma file. Implement in React + shadcn using [`../DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md) + [`../SHADCN_TOKEN_MAP.md`](../SHADCN_TOKEN_MAP.md).

## Screen → route map

| Stitch folder | App route | Page component |
|---------------|-----------|----------------|
| `landing/` | `/` | `Landing.tsx` |
| `login/` | `/login` | `Login.tsx` |
| `register/` | `/register` | `Register.tsx` |
| `requirements_profile_wizard/` | `/profile` | `Profile.tsx` |
| `match_results/` | `/match` | `Match.tsx` |
| `policy_detail/` | `/policies/:id` | `PolicyDetail.tsx` |
| `compare_policies/` | `/compare` | `Compare.tsx` |
| `shortlist/` | `/shortlist` | `Shortlist.tsx` |
| `my_enquiries/` | `/enquiries` | `MyEnquiries.tsx` |
| `ai_policy_advisor/` | `/advisor` | `ChatAdvisor.tsx` |
| `agency_my_policies/` | `/agency/policies` | `agency/MyPolicies.tsx` |
| `agency_enquiry_inbox/` | `/agency/enquiries` | `agency/EnquiryInbox.tsx` |
| `admin_tables/` | `/admin` | `admin/AdminPanel.tsx` |

Each folder contains `code.html` — open in a browser for visual reference while coding.

## How to use during implementation

1. Open the matching `code.html` beside the React page you’re building.  
2. Replicate layout/copy/spacing with shadcn primitives — **do not** paste CDN Tailwind HTML wholesale into React.  
3. Prefer semantic structure from HTML; restyle with design tokens.  
4. Shared patterns (nav, badges, CTA crimson buttons) should become shared components once, then reuse.
