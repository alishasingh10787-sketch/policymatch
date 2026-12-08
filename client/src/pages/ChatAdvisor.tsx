import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  ChatSkeleton,
  StatusPulse,
  WritingIndicator,
} from "@/components/chat/ChatMotion";
import { TypeBadge } from "@/components/TypeBadge";
import { Button } from "@/components/ui/button";
import { PageLoader, Spinner } from "@/components/ui/loader";
import { Input } from "@/components/ui/input";
import { Tooltip } from "@/components/ui/tooltip";
import { api, apiUrl, getToken } from "@/lib/api";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

type Msg = { id?: string; role: string; content: string };

type ThreadSummary = {
  id: string;
  title: string;
  policyId: string | null;
  policy: { id: string; name: string; type: "insurance" | "government" } | null;
  updatedAt: string;
  lastMessage: { content: string; role: string; createdAt: string } | null;
};

type PinnedPolicy = {
  id: string;
  name: string;
  type: "insurance" | "government";
  summary?: string;
};

const SUGGESTIONS = [
  "What waiting periods and exclusions should I watch for?",
  "Does this fit my household budget and state?",
  "What documents do I need to apply or buy?",
];

export function ChatAdvisor() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const policyIdParam = params.get("policyId");
  const policyIdsParam = params.get("policyIds");
  const threadIdParam = params.get("threadId");

  const [threads, setThreads] = useState<ThreadSummary[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [pinned, setPinned] = useState<PinnedPolicy | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState("");
  const [busy, setBusy] = useState(false);
  const [waitingReply, setWaitingReply] = useState(false);
  const [booting, setBooting] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [showJumpBottom, setShowJumpBottom] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);

  const isNearBottom = useCallback((el: HTMLDivElement, px = 72) => {
    return el.scrollHeight - el.scrollTop - el.clientHeight <= px;
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = scrollerRef.current;
    if (!el) return;
    stickToBottomRef.current = true;
    setShowJumpBottom(false);
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  const onScrollerScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const near = isNearBottom(el);
    stickToBottomRef.current = near;
    setShowJumpBottom(!near);
  }, [isNearBottom]);

  useEffect(() => {
    if (!stickToBottomRef.current) {
      setShowJumpBottom(true);
      return;
    }
    scrollToBottom(false);
  }, [messages, streaming, waitingReply, loadingThread, scrollToBottom]);

  const loadThreads = useCallback(async () => {
    const data = await api<{ threads: ThreadSummary[] }>("/api/chat/threads");
    setThreads(data.threads);
    return data.threads;
  }, []);

  const openThread = useCallback(
    async (threadId: string, replaceUrl = true) => {
      setLoadingThread(true);
      setActiveThreadId(threadId);
      setStreaming("");
      setWaitingReply(false);
      stickToBottomRef.current = true;
      setShowJumpBottom(false);
      try {
        const data = await api<{
          thread: ThreadSummary & { contextJson?: string | null };
          messages: Msg[];
          context: PinnedPolicy | null;
        }>(`/api/chat/threads/${threadId}`);
        setMessages(data.messages);
        setPinned(
          data.context ??
            (data.thread.policy
              ? {
                  id: data.thread.policy.id,
                  name: data.thread.policy.name,
                  type: data.thread.policy.type,
                }
              : null),
        );
        if (replaceUrl) {
          navigate(`/advisor?threadId=${threadId}`, { replace: true });
        }
      } finally {
        setLoadingThread(false);
      }
    },
    [navigate],
  );

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      setBooting(true);
      try {
        const list = await loadThreads();
        if (cancelled) return;

        if (policyIdsParam) {
          const policyIds = policyIdsParam.split(",").filter(Boolean).slice(0, 3);
          const created = await api<{ thread: ThreadSummary }>("/api/chat/threads", {
            method: "POST",
            body: JSON.stringify({ policyIds }),
          });
          if (cancelled) return;
          await loadThreads();
          await openThread(created.thread.id);
          setInput(
            "Compare these policies for my household: waiting periods, premium, and fit. Which should I shortlist?",
          );
          return;
        }

        if (policyIdParam) {
          const created = await api<{ thread: ThreadSummary }>("/api/chat/threads", {
            method: "POST",
            body: JSON.stringify({
              policyId: policyIdParam,
              reusePolicyThread: true,
            }),
          });
          if (cancelled) return;
          await loadThreads();
          await openThread(created.thread.id);
          return;
        }

        if (threadIdParam) {
          await openThread(threadIdParam);
          return;
        }

        if (list[0]) {
          await openThread(list[0].id);
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    }
    void boot();
    return () => {
      cancelled = true;
    };
  }, [policyIdParam, policyIdsParam, threadIdParam, loadThreads, openThread]);

  async function startNewChat(opts?: { policyId?: string; reuse?: boolean }) {
    const created = await api<{ thread: ThreadSummary }>("/api/chat/threads", {
      method: "POST",
      body: JSON.stringify({
        policyId: opts?.policyId,
        reusePolicyThread: opts?.reuse ?? false,
        title: opts?.policyId ? undefined : "New conversation",
      }),
    });
    await loadThreads();
    await openThread(created.thread.id);
  }

  async function renameActiveThread() {
    if (!activeThreadId) return;
    const current = threads.find((t) => t.id === activeThreadId);
    const next = window.prompt("Rename chat", current?.title ?? "");
    if (!next?.trim()) return;
    try {
      await api(`/api/chat/threads/${activeThreadId}`, {
        method: "PATCH",
        body: JSON.stringify({ title: next.trim() }),
      });
      await loadThreads();
      notify.success("Chat renamed");
    } catch (err) {
      notify.error(
        "Rename failed",
        err instanceof Error ? err.message : undefined,
      );
    }
  }

  async function deleteActiveThread() {
    if (!activeThreadId) return;
    if (!window.confirm("Delete this chat history?")) return;
    try {
      await api(`/api/chat/threads/${activeThreadId}`, { method: "DELETE" });
      setActiveThreadId(null);
      setMessages([]);
      setPinned(null);
      const list = await loadThreads();
      if (list[0]) await openThread(list[0].id);
      else navigate("/advisor", { replace: true });
      notify.success("Chat deleted");
    } catch (err) {
      notify.error(
        "Delete failed",
        err instanceof Error ? err.message : undefined,
      );
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || busy || !activeThreadId) return;
    const userMsg = input.trim();
    setInput("");
    stickToBottomRef.current = true;
    setShowJumpBottom(false);
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setBusy(true);
    setWaitingReply(true);
    setStreaming("");
    requestAnimationFrame(() => scrollToBottom(true));

    const res = await fetch(apiUrl("/api/chat"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ threadId: activeThreadId, message: userMsg }),
    });

    if (!res.ok || !res.body) {
      setBusy(false);
      setWaitingReply(false);
      notify.error(
        "Chat failed",
        res.ok ? "Empty response from advisor" : `HTTP ${res.status}`,
      );
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let assistant = "";
    let buffer = "";
    let started = false;
    let raf = 0;
    const paint = () => {
      raf = 0;
      setStreaming(assistant);
    };
    const schedulePaint = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(paint);
    };

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";
        for (const chunk of chunks) {
          const line = chunk.trim();
          if (!line.startsWith("data:")) continue;
          const payload = JSON.parse(line.slice(5).trim()) as {
            type: string;
            content?: string;
            message?: string;
          };
          if (payload.type === "token" && payload.content) {
            if (!started) {
              started = true;
              setWaitingReply(false);
            }
            assistant += payload.content;
            schedulePaint();
          }
          if (payload.type === "fallback" && payload.message) {
            started = true;
            setWaitingReply(false);
            assistant = payload.message;
            setStreaming(assistant);
          }
          if (payload.type === "error" && payload.message) {
            started = true;
            setWaitingReply(false);
            assistant = payload.message;
            setStreaming(assistant);
          }
        }
      }
    } finally {
      if (raf) window.cancelAnimationFrame(raf);
    }

    setStreaming(assistant);
    setMessages((prev) => [...prev, { role: "assistant", content: assistant }]);
    setStreaming("");
    setWaitingReply(false);
    setBusy(false);
    void loadThreads();
  }

  if (booting) {
    return <PageLoader label="Opening AI advisor…" />;
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-5 px-6 py-6 lg:grid-cols-12">
      <aside className="flex flex-col gap-4 lg:col-span-4">
        <div className="flex flex-col gap-3 rounded border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg font-bold">Chat histories</h1>
            <div className="flex gap-1">
              {activeThreadId && (
                <>
                  <Tooltip content="Rename this chat">
                    <Button size="sm" variant="ghost" onClick={() => void renameActiveThread()}>
                      Rename
                    </Button>
                  </Tooltip>
                  <Tooltip content="Delete this chat history">
                    <Button size="sm" variant="ghost" onClick={() => void deleteActiveThread()}>
                      Delete
                    </Button>
                  </Tooltip>
                </>
              )}
              <Tooltip content="Start a blank conversation (title updates from first question)">
                <Button size="sm" variant="outline" onClick={() => void startNewChat()}>
                  New chat
                </Button>
              </Tooltip>
            </div>
          </div>
          <div className="flex max-h-64 flex-col gap-1 overflow-y-auto">
            {threads.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No chats yet. Ask from a policy or start a new chat.
              </p>
            )}
            {threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => void openThread(t.id)}
                className={cn(
                  "rounded-sm border px-3 py-2 text-left transition-colors duration-[120ms]",
                  activeThreadId === t.id
                    ? "border-accent bg-secondary/60"
                    : "border-border bg-muted/40 hover:bg-muted",
                )}
              >
                <div className="truncate text-[13px] font-bold">{t.title}</div>
                <div className="mt-0.5 flex items-center gap-2">
                  {t.policy && <TypeBadge type={t.policy.type} compact />}
                  <span className="truncate text-[11px] text-muted-foreground">
                    {t.lastMessage?.content ?? "No messages yet"}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">Grounded Policy Context</h2>
            <span className="rounded-sm bg-success-bg px-2 py-0.5 text-xs font-bold text-success">
              Stored
            </span>
          </div>
          {pinned ? (
            <div className="flex flex-col gap-2 border-t border-border pt-2">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[15px] font-bold leading-5">{pinned.name}</span>
                <TypeBadge type={pinned.type} compact />
              </div>
              {pinned.summary && (
                <p className="text-sm text-muted-foreground">{pinned.summary}</p>
              )}
              <Tooltip content="Start another chat focused on this same policy">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void startNewChat({ policyId: pinned.id, reuse: false })
                  }
                >
                  New chat on this policy
                </Button>
              </Tooltip>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              General advisor thread. Open a policy and choose Ask AI to pin context.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 rounded border border-border bg-card p-4 shadow-sm">
          <h2 className="text-[15px] font-bold">Suggested Questions</h2>
          {SUGGESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setInput(q)}
              className="rounded-sm border border-border bg-muted/60 px-3 py-2 text-left text-sm text-foreground transition-colors duration-[120ms] hover:bg-muted"
            >
              {q}
            </button>
          ))}
        </div>
      </aside>

      <section
        aria-label="AI Policy Advisor Chat"
        className="flex h-[min(72vh,640px)] flex-col overflow-hidden rounded border border-border bg-card shadow-sm lg:col-span-8"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            <StatusPulse active={busy} />
            <h2 className="text-lg font-bold">AI Policy Advisor</h2>
          </div>
          <span
            className={cn(
              "font-mono text-[13px] text-muted-foreground transition-opacity duration-200",
              busy && "text-accent",
            )}
          >
            {waitingReply
              ? "Thinking · Grounded Mode"
              : busy
                ? "Writing · Grounded Mode"
                : "Ready · Grounded Mode"}
          </span>
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollerRef}
            onScroll={onScrollerScroll}
            className="absolute inset-0 flex flex-col gap-4 overflow-y-auto overscroll-contain p-5"
          >
            {!activeThreadId ? (
              <p className="text-sm text-muted-foreground">
                Create a chat or open a policy with Ask AI.
              </p>
            ) : loadingThread ? (
              <ChatSkeleton />
            ) : (
              <>
                {messages.length === 0 && !streaming && !waitingReply && (
                  <p className="chat-msg-enter text-sm text-muted-foreground">
                    {pinned
                      ? `Ask anything about ${pinned.name}. Context is saved on this thread.`
                      : "Ask about waiting periods, exclusions, or scheme eligibility."}
                  </p>
                )}
                {messages.map((m, i) =>
                  m.role === "user" ? (
                    <div
                      key={`${m.id ?? "m"}-${i}`}
                      className="chat-msg-enter flex justify-end"
                      style={{ animationDelay: `${Math.min(i, 6) * 30}ms` }}
                    >
                      <div className="max-w-xl rounded bg-primary px-4 py-3 text-sm text-primary-foreground shadow-sm">
                        {m.content}
                      </div>
                    </div>
                  ) : (
                    <div
                      key={`${m.id ?? "m"}-${i}`}
                      className="chat-msg-enter flex justify-start"
                      style={{ animationDelay: `${Math.min(i, 6) * 30}ms` }}
                    >
                      <div className="flex max-w-2xl flex-col gap-3 rounded border border-border bg-muted/60 px-4 py-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-accent">
                            PolicyMatch Advisor
                          </span>
                          <span className="font-mono text-[13px] text-muted-foreground">
                            Grounded reply
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap text-sm">{m.content}</p>
                      </div>
                    </div>
                  ),
                )}

                {waitingReply && !streaming && <WritingIndicator />}

                {streaming && (
                  <div className="chat-msg-enter flex justify-start">
                    <div className="chat-stream-surface flex max-w-2xl flex-col gap-2.5 rounded border border-border bg-muted/60 px-4 py-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-accent">
                          PolicyMatch Advisor
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
                          Writing response
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap text-sm">
                        {streaming}
                        <span className="chat-stream-caret" aria-hidden />
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {showJumpBottom && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center">
              <Tooltip content="Jump to latest message">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="pointer-events-auto chat-msg-enter shadow-sm"
                  onClick={() => scrollToBottom(true)}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden>
                    arrow_downward
                  </span>
                  Scroll to bottom
                </Button>
              </Tooltip>
            </div>
          )}
        </div>

        <form
          className={cn(
            "flex shrink-0 items-center gap-2.5 border-t border-border bg-muted/40 p-4",
            busy && "chat-composer-busy",
          )}
          onSubmit={onSubmit}
        >
          <label htmlFor="advisor-prompt" className="sr-only">
            Ask a policy question
          </label>
          <Input
            id="advisor-prompt"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about waiting periods, exclusions, or scheme eligibility..."
            className="flex-1 transition-shadow duration-[120ms] focus-visible:shadow-sm"
            disabled={!activeThreadId || busy}
          />
          <Tooltip content="Sends a grounded question into this chat thread">
            <Button type="submit" variant="accent" disabled={busy || !activeThreadId}>
              {busy ? (
                <>
                  <Spinner className="h-3.5 w-3.5" />
                  {waitingReply ? "Thinking…" : "Writing…"}
                </>
              ) : (
                "Send"
              )}
            </Button>
          </Tooltip>
        </form>
      </section>
    </main>
  );
}
