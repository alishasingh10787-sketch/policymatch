# Chat threads + policy-scoped advisor (approved)

## Goal
Citizens can open the AI advisor on a specific policy, keep separate chat histories titled by policy name or a custom question, and persist thread context across sessions.

## Model
- `ChatThread`: `userId`, `title`, optional `policyId`, optional `contextJson` (policy snapshot), timestamps
- `ChatMessage`: gains required `threadId`
- Reuse the most recent thread for a given `(userId, policyId)` when opening “Ask AI about this policy”; “New chat” always creates a fresh thread

## API
- `GET /api/chat/threads`
- `POST /api/chat/threads` `{ title?, policyId?, reusePolicyThread?: true }`
- `GET /api/chat/threads/:id` (includes messages)
- `PATCH /api/chat/threads/:id` `{ title }`
- `DELETE /api/chat/threads/:id`
- `POST /api/chat` `{ threadId, message }` — history and context scoped to that thread

## UI
- Advisor: thread list + active chat; deep-link `/advisor?policyId=…` or `/advisor?threadId=…`
- Policy Detail: “Ask AI Advisor About Exclusions” / Explain path opens or reuses policy thread
