import { cn } from "@/lib/utils";

export function TypingDots({ className }: { className?: string }) {
  return (
    <span
      className={cn("chat-typing-dots inline-flex items-center gap-1", className)}
      aria-label="Advisor is writing"
      role="status"
    >
      <span />
      <span />
      <span />
    </span>
  );
}

export function WritingIndicator() {
  return (
    <div className="chat-msg-enter flex justify-start">
      <div className="flex max-w-xs flex-col gap-2 rounded border border-border bg-muted/60 px-4 py-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-accent">PolicyMatch Advisor</span>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            Writing
          </span>
        </div>
        <TypingDots />
      </div>
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading messages">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={cn(
            "chat-skeleton flex",
            i % 2 === 0 ? "justify-end" : "justify-start",
          )}
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div
            className={cn(
              "h-16 rounded bg-muted",
              i % 2 === 0 ? "w-2/5 max-w-xs" : "w-3/5 max-w-md",
            )}
          />
        </div>
      ))}
    </div>
  );
}

export function StatusPulse({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-block h-2 w-2 rounded-full bg-accent transition-transform duration-200",
        active && "chat-status-pulse scale-110",
      )}
      aria-hidden
    />
  );
}
