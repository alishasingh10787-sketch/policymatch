# Agency self-serve onboarding — design

| | |
|--|--|
| **Intent** | Let an insurance/gov partner create an account and complete org details in one flow, then land ready to manage policies. |
| **Why** | Register’s Agency tab is a stub; demo can’t show partner signup without seed credentials. |
| **Goals** | Self-serve register creates `Agency` + `User(role=agency)`; org fields required; post-signup → `/agency/policies`; agency can later edit org profile. |
| **Non-goals** | Invite tokens, email verification, admin approval queue, KYC, multi-user agencies. |
| **Anti-goals** | Open signup that creates citizen accounts labeled “agency”; org-less agency users. |

## Approaches

1. **Self-serve register (chosen)** — one form creates Agency + linked User; lands on My Policies.
2. Admin provisions login, then forced org wizard — more gatekeeping, more screens.
3. Hybrid draft agency — extra incomplete state for little demo value.

Chose **1** for a clear junior-showcase persona path.

## Design

### Register (`/register` Agency tab)
- Fields: contact person name, work email, password, org name, type (`insurer` | `facilitator` | `department`), description, contact email (default = work email, editable).
- Submit → `POST /api/auth/register-agency` (or extend register with `role: "agency"` + org payload). Prefer dedicated route to keep citizen register unchanged.
- Transaction: create Agency, then User with `role=agency`, `agencyId`.
- Success → JWT + redirect `/agency/policies`.

### Org profile after signup
- `GET/PUT /api/agencies/me` (agency role only) — read/update own Agency fields.
- Small “Org profile” section on My Policies (or `/agency/settings`) so details stay editable.

### Builder calls
- No schema migration if existing Agency fields suffice.
- Update DECISION_LOG: public agency register allowed for demo.
- Keep admin “Create agency” (org-only, no user) as-is.
- Seed `agency@demo.com` unchanged.

## Out of scope for builder
- First-policy wizard, Stripe Connect, approval emails.
