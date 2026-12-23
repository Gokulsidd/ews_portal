import Reveal from "../ui/Reveal";

export default function Steps({ steps }) {
  return (
    <ol className="relative grid gap-6 md:grid-cols-3">
      {steps.map(({ n, title, icon: Icon, text }, i) => (
        <Reveal
          as="li"
          key={n}
          delay={i * 90}
          className="relative flex flex-col rounded-2xl border border-line bg-surface-card p-6 sm:p-7 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <span className="grid size-10 place-items-center rounded-xl border border-accent/25 bg-accent-soft text-accent">
              {Icon ? <Icon className="size-4.5" strokeWidth={2} /> : <span className="font-mono text-xs font-bold">{n}</span>}
            </span>
            <span className="font-mono text-xs font-semibold text-fg-subtle">
              STEP {String(n).padStart(2, "0")}
            </span>
          </div>

          <h3 className="mt-5 text-lg font-bold tracking-tight text-fg">{title}</h3>
          <p className="mt-2 text-xs leading-relaxed text-fg-muted sm:text-sm">{text}</p>
        </Reveal>
      ))}
    </ol>
  );
}
