"use client";

import { Quote } from "lucide-react";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import Reveal from "../ui/Reveal";
import { testimonials as copy } from "@/config/landing";
import { useI18n } from "@/hooks/useI18n";

const testimonialKeys = ["somchai", "arisara", "thanawat"];

export default function TestimonialsSection() {
  const { t } = useI18n();

  const items = copy.items.map((item, idx) => {
    const k = testimonialKeys[idx];
    return {
      quote: t(`testimonials.items.${k}.quote`, { defaultValue: item.quote }),
      author: t(`testimonials.items.${k}.author`, { defaultValue: item.author }),
      role: t(`testimonials.items.${k}.role`, { defaultValue: item.role }),
      org: t(`testimonials.items.${k}.org`, { defaultValue: item.org }),
      metric: t(`testimonials.items.${k}.metric`, { defaultValue: item.metric }),
    };
  });

  return (
    <section className="border-t border-line py-20 sm:py-28">
      <Container>
        <SectionHeader
          eyebrow={t("testimonials.eyebrow", { defaultValue: copy.eyebrow })}
          title={t("testimonials.title", { defaultValue: copy.title })}
          description={t("testimonials.description", { defaultValue: copy.description })}
          className="mb-14"
        />

        <div className="grid gap-5 md:grid-cols-3">
          {items.map((item, idx) => (
            <Reveal key={item.author} delay={idx * 70}>
              <Card className="flex h-full flex-col justify-between border-line bg-surface-card hover:border-line-strong hover:shadow-md">
                <CardContent className="flex flex-1 flex-col justify-between pt-6 sm:pt-7">
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <Quote className="size-5 text-accent/50" />
                      {item.metric && (
                        <Badge variant="gemini" className="font-mono text-[10px]">
                          {item.metric}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed text-fg-muted">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-7 flex items-center gap-3 border-t border-line pt-4">
                    <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-surface font-mono text-xs font-bold text-fg">
                      {item.author
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-fg">{item.author}</p>
                      <p className="truncate text-xs text-fg-subtle">
                        {item.role} · <span className="text-fg-muted">{item.org}</span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
