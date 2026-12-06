import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-bold",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        insurance: "bg-insurance text-insurance-fg",
        government: "bg-govt text-govt-fg",
        success: "bg-success-bg text-success",
        warning: "bg-govt text-govt-fg",
        outline: "border border-border text-muted-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
