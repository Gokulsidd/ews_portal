import Reveal from "../ui/Reveal";

export default function FeatureGrid({ items, columns = 2, className = "" }) {
  const cols = columns === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2";
  return (
    <ul
      className={`grid gap-px overflow-hidden rounded-2xl border border-line bg-line ${cols} ${className} shadow-2xs`}
    >
      {items.map(({ icon: Icon, title, text }, i) => (
        <Reveal
          as="li"
          key={title}
          delay={(i % columns) * 60}
          className="group bg-surface-card p-6 transition-colors hover:bg-surface sm:p-7"
        >
          <div className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-fg-muted transition-colors group-hover:border-accent/30 group-hover:bg-accent-soft group-hover:text-accent">
            <Icon className="size-4.5" strokeWidth={1.85} />
          </div>
          <h3 className="mt-5 text-base font-bold tracking-tight text-fg group-hover:text-accent transition-colors">
            {title}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-fg-muted sm:text-sm">{text}</p>
        </Reveal>
      ))}
    </ul>
  );
}
