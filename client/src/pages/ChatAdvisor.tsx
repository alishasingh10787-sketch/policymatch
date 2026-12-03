import { type FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, getToken } from "@/lib/api";

type Msg = { id?: string; role: string; content: string };

export function ChatAdvisor() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void api<{ messages: Msg[] }>("/api/chat/history").then((data) =>
      setMessages(data.messages),
    );
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || busy) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setBusy(true);
    setStreaming("");

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ message: userMsg }),
    });

    if (!res.body) {
      setBusy(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let assistant = "";
    let buffer = "";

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
          assistant += payload.content;
          setStreaming(assistant);
        }
        if (payload.type === "fallback" && payload.message) {
          assistant = payload.message;
          setStreaming(assistant);
        }
        if (payload.type === "error" && payload.message) {
          assistant = payload.message;
          setStreaming(assistant);
        }
      }
    }

    setMessages((prev) => [...prev, { role: "assistant", content: assistant }]);
    setStreaming("");
    setBusy(false);
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-1 flex-col px-6 py-8">
      <h1 className="font-display text-2xl font-bold">AI Policy Advisor</h1>
      <p className="mt-1 text-xs text-muted-foreground">
        Answers use your profile and catalog data; may be incomplete.
      </p>

      <div className="mt-6 flex-1 space-y-3 rounded-lg border border-border bg-card p-4 shadow-sm">
        {messages.map((m, i) => (
          <div
            key={`${m.role}-${i}`}
            className={`max-w-[85%] rounded-md px-3 py-2 text-sm ${
              m.role === "user"
                ? "ml-auto bg-primary text-primary-foreground"
                : "bg-muted text-foreground"
            }`}
          >
            {m.content}
          </div>
        ))}
        {streaming && (
          <div className="max-w-[85%] rounded-md bg-muted px-3 py-2 text-sm">
            {streaming}
            <span className="animate-pulse">▍</span>
          </div>
        )}
      </div>

      <form className="mt-4 flex gap-2" onSubmit={onSubmit}>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Best health cover under ₹10,000?"
        />
        <Button type="submit" variant="accent" disabled={busy}>
          Send
        </Button>
      </form>
    </main>
  );
}
