import * as React from "react";
import Link from "next/link";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold tracking-[-0.01em] transition-all duration-200 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-fg text-canvas shadow-sm hover:opacity-90",
        primary:
          "bg-fg text-canvas shadow-sm hover:opacity-90",
        secondary:
          "border border-line-strong bg-surface-card text-fg hover:border-fg/25 hover:bg-surface shadow-2xs",
        google:
          "bg-accent text-white shadow-[0_1px_2px_rgba(11,87,208,0.22),0_10px_24px_-8px_rgba(11,87,208,0.45)] hover:bg-accent-strong hover:shadow-[0_2px_6px_rgba(11,87,208,0.3),0_14px_28px_-8px_rgba(11,87,208,0.5)] dark:text-[#051428]",
        dark:
          "bg-[#0b1220] text-white border border-white/10 hover:bg-[#162138] dark:bg-white dark:text-[#0b1220] dark:hover:bg-slate-100 shadow-sm",
        outline:
          "border border-line-strong bg-transparent text-fg hover:border-fg/25 hover:bg-fg/[0.04]",
        ghost:
          "text-fg-muted hover:text-fg hover:bg-fg/[0.05]",
        link:
          "text-accent underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 text-sm",
        sm: "h-9 px-3.5 text-xs",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-6 text-sm sm:text-[15px]",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(
  ({ className, variant, size, href, children, ...props }, ref) => {
    const classes = cn(buttonVariants({ variant, size, className }));

    if (href) {
      return (
        <Link href={href} className={classes} {...props}>
          {children}
        </Link>
      );
    }

    return (
      <button ref={ref} type="button" className={classes} {...props}>
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export default Button;
export { Button, buttonVariants };
