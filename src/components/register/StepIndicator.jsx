"use client";

/**
 * Ultra-clean minimal step progress bar for the right registration canvas.
 * Keeps visual noise near zero on desktop (where the left panel displays the full ledger)
 * while giving crisp orientation on mobile and desktop alike.
 */
export default function StepIndicator({ steps, current, completed, reachable, onSelect }) {
  const activeStep = steps[current];

  return (
    <nav aria-label="Registration progress" className="w-full">
      <div className="mb-2.5 flex items-center justify-between text-[11px]">
        <span className="font-mono font-semibold uppercase tracking-[0.08em] text-[var(--rg-accent)]">
          Step {current + 1} of {steps.length}
        </span>
        <span className="font-semibold text-fg-muted lg:hidden">
          {activeStep?.label}
        </span>
      </div>

      <ol
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((step, i) => {
          const isDone = completed[i];
          const isActive = i === current;
          const isReachable = reachable[i] && !isActive;

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!isReachable}
                onClick={() => onSelect(i)}
                aria-label={`Step ${i + 1}: ${step.label}`}
                aria-current={isActive ? "step" : undefined}
                className={`block h-1.5 w-full rounded-full transition-all duration-300 ${
                  isReachable ? "cursor-pointer" : "cursor-default"
                } ${
                  isDone
                    ? "bg-[var(--rg-ok)]"
                    : isActive
                      ? "bg-[var(--rg-accent)]"
                      : "bg-line-strong/60"
                }`}
              />
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
