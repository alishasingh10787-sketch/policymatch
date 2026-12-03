import { cn } from "@/lib/utils";

export function Spinner({
  className,
  label = "Loading",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent",
        className,
      )}
    />
  );
}

export function PageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16">
      <Spinner className="h-6 w-6 text-accent" label={label} />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function LinearProgress({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function FitMeter({
  score,
  className,
}: {
  score: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const barColor = clamped >= 85 ? "bg-accent" : clamped >= 70 ? "bg-tertiary" : "bg-muted-foreground";
  const textColor =
    clamped >= 85 ? "text-accent" : clamped >= 70 ? "text-tertiary" : "text-muted-foreground";
  return (
    <div className={cn("flex shrink-0 flex-col items-end gap-1", className)}>
      <span className={cn("text-xs font-bold tabular-nums", textColor)}>
        {clamped}% Fit
      </span>
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full", barColor)}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function ButtonLoader({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Spinner className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}
