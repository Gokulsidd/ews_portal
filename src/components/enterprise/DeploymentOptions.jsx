import Reveal from "../ui/Reveal";
import { deployment } from "@/config/enterprise";

export default function DeploymentOptions() {
  return (
    <div className="flex flex-col items-center">
      <ul className="grid w-full gap-5 md:grid-cols-3">
        {deployment.options.map(({ icon: Icon, title, text }, i) => (
          <Reveal as="li" key={title} delay={i * 70}>
            <div className="studio-card flex h-full flex-col rounded-2xl p-6 sm:p-7">
              <span className="grid size-11 place-items-center rounded-xl border border-accent/25 bg-accent-soft text-accent">
                <Icon className="size-5" strokeWidth={1.85} />
              </span>
              <h3 className="mt-5 text-base font-bold tracking-tight text-fg">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-fg-muted sm:text-sm">{text}</p>
            </div>
          </Reveal>
        ))}
      </ul>
      {deployment.note && (
        <Reveal delay={200}>
          <p className="mt-6 text-center text-xs text-fg-subtle">{deployment.note}</p>
        </Reveal>
      )}
    </div>
  );
}
