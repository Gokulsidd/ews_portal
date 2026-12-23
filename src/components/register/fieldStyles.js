/**
 * Shared enterprise field styling: crisp rounded-xl corners, clean 1px hairline,
 * focused border tint without harsh browser outlines.
 */
export const fieldBase =
  "h-11 w-full rounded-xl border bg-[var(--rg-field)] text-sm text-fg placeholder:text-fg-subtle outline-none focus:outline-none focus:ring-2 focus:ring-accent/15 transition-all duration-150";

export function fieldState({ error, locked } = {}) {
  if (error) return "border-[var(--rg-err)] focus:border-[var(--rg-err)] focus:ring-danger/15";
  if (locked) return "border-[var(--rg-ok)]/55 focus:border-[var(--rg-ok)]/55";
  return "border-line-strong hover:border-fg-subtle focus:border-[var(--rg-accent)]";
}

export const fieldClass = (state, extra = "") => `${fieldBase} ${fieldState(state)} ${extra}`;
