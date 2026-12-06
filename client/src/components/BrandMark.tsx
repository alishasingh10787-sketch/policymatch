import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  title = "PolicyMatch",
}: {
  className?: string;
  title?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2 text-foreground", className)}>
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-accent text-accent-foreground">
        <span className="material-symbols-outlined text-[18px]" aria-hidden>
          policy
        </span>
      </span>
      <span className="font-display text-lg font-bold tracking-tight">{title}</span>
    </span>
  );
}
