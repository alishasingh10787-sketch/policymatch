# Chat Threads Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Persist multi-thread AI advisor chats with optional policy context and deep-links from Policy Detail.

**Architecture:** Add `ChatThread` (title + optional policyId + contextJson); scope `ChatMessage` to `threadId`. Chat agent loads only that thread’s history and pinned policy. Client Advisor lists threads and opens `/advisor?policyId=` / `?threadId=`.

**Tech Stack:** Prisma/PostgreSQL, Express SSE chat, React advisor UI

**Spec:** `docs/superpowers/specs/2026-12-03-chat-threads-design.md`

## Global Constraints
- Keep Gemini → OpenAI → fallback provider order and AI quota
- Do not invent policy benefits outside catalog/tool results
- Stitch civic-fintech chrome (thread list in left rail)

## Review Focus
- Opening Ask AI twice on same policy reuses one thread
- Custom “New chat” does not attach a policy unless chosen
- Unauthorized users cannot read another user’s thread
- Empty thread still shows pinned policy context in sidebar
- Migrating existing flat messages does not break chat (demo wipe OK)

### Task 1: Schema + migrate
**Files:** `server/prisma/schema.prisma`, migration, `seed.ts`
- [x] Add ChatThread; ChatMessage.threadId; Policy/User relations
- [x] Migrate (clear old chat rows if needed); regenerate client

### Task 2: Thread APIs + agent scoping
**Files:** `server/src/routes/chat.routes.ts`, `server/src/services/chatAgent.ts`
- [x] CRUD threads; find-or-create by policyId
- [x] POST /api/chat requires threadId; load thread history + policy context

### Task 3: Client Advisor + deep-links
**Files:** `client/src/pages/ChatAdvisor.tsx`, `PolicyDetail.tsx`, Match/Compare links as needed
- [x] Thread list, new chat, load by query params
- [x] Policy Detail Ask AI → `/advisor?policyId=`

### Task 4: Docs + verify
- [x] Decision log; typecheck server + client
