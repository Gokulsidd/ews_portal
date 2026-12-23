import Reveal from "./Reveal";

export function Eyebrow({ children, className = "", dark = false }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] ${
        dark
          ? "border-white/15 bg-white/[0.06] text-[#6ea4f9]"
          : "border-accent/20 bg-accent-soft text-accent"
      } ${className}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  );
}

export default function SectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
  dark = false,
  className = "",
}) {
  const alignment = align === "center" ? "mx-auto text-center items-center" : "items-start text-left";
  return (
    <Reveal className={`flex max-w-2xl flex-col gap-3.5 ${alignment} ${className}`}>
      {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
      <h2
        className={`text-balance-safe text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] sm:text-4xl md:text-[42px] ${
          dark ? "text-white" : "text-fg"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`text-balance-safe text-sm leading-relaxed sm:text-base ${
            dark ? "text-slate-300" : "text-fg-muted"
          }`}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
