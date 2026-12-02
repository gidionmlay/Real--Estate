import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, FileCheck, Landmark, Ruler } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Land Buying & Building Guides | Kelly's Real Estate",
  description:
    "Practical guides on verifying Tanzania land titles, understanding 400 vs 800 sqm setbacks, and budgeting your construction.",
};

const GUIDES = [
  {
    step: "01",
    icon: FileCheck,
    title: "Understanding Land Tenure & Title Deeds in Tanzania",
    summary:
      "Know the difference between Granted Right of Occupancy (surveyed urban title deed), Customary Right of Occupancy (CCRO), and Village Land Allocations before paying a deposit.",
    points: [
      "Verify beacon numbers & Ministry survey plan coordinates on site",
      "Run an official title search to confirm ownership & zero encumbrances",
      "Confirm zoning matches your intended build (Residential, Commercial, or Mixed-Use)",
    ],
  },
  {
    step: "02",
    icon: Ruler,
    title: "Choosing Between 400 m², 600 m², and 800 m² Plots",
    summary:
      "How plot dimensions and urban planning setbacks (typically 3m front and 1.5m–2m sides) determine what you can comfortably build.",
    points: [
      "400 m² (20m × 20m): Ideal for a 3-bed bungalow, G+1 family villa, or 4-unit rentals (~35% coverage)",
      "800 m² (20m × 40m): Unlocks 8-unit apartment blocks (G+2), dual townhomes, or a villa with pool",
      "Always reserve space for on-site parking, septic/soak-pit clearance, and green yard",
    ],
  },
  {
    step: "03",
    icon: Landmark,
    title: "Site Inspection, Utilities & Installment Payment Safety",
    summary:
      "Essential due diligence checks during your physical site visit and how structured developer installment plans work.",
    points: [
      "Measure real distance to all-weather tarmac/murram roads, water lines & TANESCO poles",
      "Sign a witnessed Sale Agreement specifying plot code, deposit %, and title transfer timeline",
      "Use bank transfer or verified company receipts for every installment milestone",
    ],
  },
];

export default function GuidesPage() {
  return (
    <div className="min-h-screen bg-surface-section">
      <Navbar />

      <section className="bg-brand-navy py-16 md:py-22 text-white">
        <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-amber-300">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Buyer &amp; Builder Knowledge Base
          </span>
          <h1 className="mt-3.5 max-w-3xl font-serif text-[38px] sm:text-[52px] leading-[1.06] tracking-[-0.02em]">
            Practical guides for buying &amp; developing land with confidence
          </h1>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-white/75">
            Everything you need to verify survey beacons, pick the right plot size for your
            architectural plan, and structure a safe purchase.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 py-14 md:px-10 md:py-20 space-y-6">
        {GUIDES.map((g) => (
          <article
            key={g.step}
            className="rounded-[24px] bg-surface-white p-6 sm:p-8 shadow-xs ring-1 ring-black/[0.06]"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-brand-navy px-3 py-1 text-[11.5px] font-bold text-amber-300">
                    Guide {g.step}
                  </span>
                  <g.icon className="h-4 w-4 text-brand-navy" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-[22px] sm:text-[25px] font-semibold tracking-[-0.02em] text-brand-navy">
                  {g.title}
                </h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-slate">
                  {g.summary}
                </p>
              </div>

              <ul className="lg:w-[42%] space-y-2.5 rounded-[18px] bg-surface-section/75 p-5 text-[13.5px] text-ink-primary">
                {g.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-[24px] bg-brand-navy p-7 sm:p-9 text-white sm:flex-row">
          <div>
            <h2 className="font-serif text-[28px] leading-tight">
              Ready to test a 400 m² or 800 m² house plan in 3D?
            </h2>
            <p className="mt-1 text-[14px] text-white/75">
              Open any live estate project to simulate building sizes and get an instant quote.
            </p>
          </div>
          <Link
            href="/projects/kiseriani-2km-project"
            className="shrink-0 inline-flex items-center gap-2 rounded-full bg-surface-white px-6 py-3.5 text-[14px] font-semibold text-brand-navy hover:bg-amber-300 transition-colors"
          >
            <span>Open 3D Project Studio</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </main>
    </div>
  );
}
