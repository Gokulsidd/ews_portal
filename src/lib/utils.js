import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility for combining Tailwind classes with clsx and twMerge.
 * Core standard helper for shadcn UI component primitives.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
