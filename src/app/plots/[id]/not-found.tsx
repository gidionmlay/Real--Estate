import { MapPinOff } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";

export default function PlotNotFound() {
  return (
    <div className="min-h-screen bg-surface-section flex flex-col">
      <div className="bg-brand-navy pb-6">
        <Navbar />
      </div>

      <main className="mx-auto flex w-full max-w-[var(--spacing-container-max)] flex-1 flex-col items-center justify-center px-6 py-20 text-center md:px-10">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-badge-peach text-badge-brown">
          <MapPinOff className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
        </div>

        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          404 &middot; Listing unavailable
        </p>

        <h1 className="mt-2 text-[32px] sm:text-[40px] font-semibold tracking-[-0.03em] text-brand-navy">
          Plot not found
        </h1>

        <p className="mt-3 max-w-md text-[15.5px] leading-relaxed text-ink-slate">
          This land listing may have been sold, removed, or the link might be
          incorrect. Explore our currently available verified plots across
          Tanzania.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            href="/plots"
            variant="dark"
            className="min-h-[44px] px-7 py-3 text-[14.5px]"
          >
            Browse all plots
          </Button>
          <Button
            href="/"
            variant="light"
            className="min-h-[44px] border border-black/[0.1] px-7 py-3 text-[14.5px]"
          >
            Back to Home
          </Button>
        </div>
      </main>
    </div>
  );
}

