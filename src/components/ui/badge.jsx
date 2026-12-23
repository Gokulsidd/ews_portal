import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight transition-colors",
  {
    variants: {
      variant: {
        default:
          "border border-transparent bg-fg text-canvas",
        secondary:
          "border border-line bg-surface-subtle text-fg-muted",
        destructive:
          "border border-danger/25 bg-[var(--danger-soft)] text-danger",
        outline:
          "text-fg border border-line-strong",
        google:
          "border border-accent/25 bg-accent-soft text-accent",
        gemini:
          "border border-teal/25 bg-teal-soft text-teal",
        success:
          "border border-success/25 bg-[var(--success-soft)] text-success",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
