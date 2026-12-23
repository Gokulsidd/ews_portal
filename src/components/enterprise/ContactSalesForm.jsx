"use client";

import { useState } from "react";
import { Check, CheckCircle2, ArrowRight } from "lucide-react";
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
import { Eyebrow } from "../ui/SectionHeader";
import { contact } from "@/config/enterprise";

export default function ContactSalesForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    size: contact.form.fields.find((f) => f.name === "size")?.options[0] || "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.company) {
      setError("Please fill in all required fields.");
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 700);
  };

  const inputClass =
    "mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 text-sm text-fg placeholder:text-fg-subtle transition-colors hover:border-fg-subtle focus:border-accent";

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
      <Reveal className="flex flex-col justify-between">
        <div>
          <Eyebrow>{contact.eyebrow}</Eyebrow>
          <h2 className="text-balance-safe mt-4 text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] text-fg sm:text-4xl">
            {contact.title}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-fg-muted">
            {contact.description}
          </p>

          <ul className="mt-8 space-y-3">
            {contact.points.map((pt) => (
              <li key={pt} className="flex items-center gap-2.5 text-sm font-medium text-fg">
                <span className="grid size-5 shrink-0 place-items-center rounded-md bg-accent-soft text-accent">
                  <Check className="size-3 stroke-[2.5]" />
                </span>
                {pt}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-surface p-5 text-xs text-fg-muted">
          <p className="font-bold text-fg">Enterprise SLA &amp; Dedicated Architecture</p>
          <p className="mt-1.5 leading-relaxed">
            Need private cloud hosting, on-premise deployment, or institutional LMS/IDP migration? Our architecture team runs tailored pilots with guaranteed onboarding support.
          </p>
        </div>
      </Reveal>

      <Reveal delay={100}>
        {isSubmitted ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-line bg-surface-card p-8 text-center shadow-sm sm:p-12">
            <div className="grid size-12 place-items-center rounded-2xl bg-[var(--success-soft)] text-success">
              <CheckCircle2 className="size-6" />
            </div>
            <h3 className="mt-5 text-xl font-bold tracking-tight text-fg">
              {contact.success.title}
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-fg-muted">
              {contact.success.description}
            </p>
            <Button
              type="button"
              variant="secondary"
              className="mt-6"
              onClick={() => {
                setIsSubmitted(false);
                setFormData({
                  name: "",
                  email: "",
                  company: "",
                  size: contact.form.fields.find((f) => f.name === "size")?.options[0] || "",
                  message: "",
                });
              }}
            >
              Send another inquiry
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-line bg-surface-card p-6 shadow-sm sm:p-8"
          >
            {error && (
              <div className="rounded-xl border border-warn/30 bg-[var(--warn-soft)] p-3 text-xs font-medium text-warn">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-fg">
                  Full name <span className="text-danger">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Jane Doe"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-fg">
                  Work email <span className="text-danger">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="jane@company.com"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-company" className="block text-xs font-semibold text-fg">
                  Organization / Company <span className="text-danger">*</span>
                </label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  required
                  autoComplete="organization"
                  value={formData.company}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Acme Corporation"
                />
              </div>

              <div>
                <label htmlFor="contact-size" className="block text-xs font-semibold text-fg">
                  Team size
                </label>
                <select
                  id="contact-size"
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {contact.form.fields
                    .find((f) => f.name === "size")
                    ?.options.map((opt) => (
                      <option key={opt} value={opt} className="bg-canvas text-fg">
                        {opt} employees
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold text-fg">
                How can we help?
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={formData.message}
                onChange={handleChange}
                className="mt-1.5 w-full resize-none rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-fg placeholder:text-fg-subtle transition-colors hover:border-fg-subtle focus:border-accent"
                placeholder="Tell us about your team size, integrations, and security requirements..."
              />
            </div>

            <Button type="submit" variant="google" size="lg" disabled={isSubmitting} className="mt-2 w-full">
              {isSubmitting ? contact.form.submittingLabel : contact.form.submitLabel}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </form>
        )}
      </Reveal>
    </div>
  );
}
