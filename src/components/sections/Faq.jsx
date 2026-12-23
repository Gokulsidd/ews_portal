import { Plus } from "lucide-react";
import Reveal from "../ui/Reveal";

export default function Faq({ items }) {
  return (
    <Reveal as="div" className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface-card">
      {items.map(({ q, a }) => (
        <details key={q} className="group px-5 py-5 transition-colors open:bg-surface/50 sm:px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left text-sm font-bold text-fg transition-colors group-open:text-accent [&::-webkit-details-marker]:hidden sm:text-[15px]">
            <span>{q}</span>
            <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-line bg-surface text-fg-muted transition-all group-hover:border-line-strong group-open:border-accent/30 group-open:bg-accent-soft group-open:text-accent">
              <Plus className="size-3.5 transition-transform duration-200 group-open:rotate-45" />
            </span>
          </summary>
          <p className="mt-3.5 max-w-2xl text-xs leading-relaxed text-fg-muted sm:text-sm">
            {a}
          </p>
        </details>
      ))}
    </Reveal>
  );
}
