import Link from "next/link";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { ArrowLeft, Home, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-[80vh] items-center justify-center overflow-hidden py-24 sm:py-32">
      {/* Background glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-notebook-grid absolute inset-0 opacity-40" />
        <div className="animate-drift absolute left-1/2 top-1/4 h-[480px] w-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(66,133,244,0.18)_0%,rgba(155,114,207,0.12)_45%,transparent_70%)] blur-3xl" />
      </div>

      <Container className="flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-google-blue/40 bg-google-blue/15 px-3 py-1 font-mono text-xs font-semibold text-google-blue">
          <Sparkles className="size-3" />
          404 Not Found
        </span>

        <h1 className="text-gradient mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl">
          Page does not exist
        </h1>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-fg-muted sm:text-base">
          The requested document or workspace page could not be located. It may have moved or been archived.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href="/" variant="google" size="lg">
            <Home className="size-4" />
            Back to Homepage
          </Button>
          <Button href="/pricing" variant="secondary" size="lg">
            View Pricing Plans
          </Button>
        </div>
      </Container>
    </div>
  );
}
