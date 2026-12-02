import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Box, CheckCircle2, Compass, Layers, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "About Us | Kelly's Real Estate",
  description:
    "Learn how Kelly's Real Estate combines verified land surveying, satellite boundary mapping, and 2D/3D architectural simulation across Tanzania.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-surface-section">
      <Navbar />

      {/* Editorial dark hero banner */}
      <section className="bg-brand-navy py-16 md:py-24 text-white">
        <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-amber-300">
            About Kelly&apos;s Real Estate
          </span>
          <h1 className="mt-4 max-w-3xl font-serif text-[38px] sm:text-[52px] lg:text-[60px] leading-[1.05] tracking-[-0.02em]">
            Bringing clarity, geospatial precision &amp; 3D vision to land ownership.
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-white/75">
            Buying or developing land shouldn&apos;t rely on guesswork. We combine
            Ministry-verified survey records, satellite parcel overlays, nearby amenity
            mapping, and live 2D/3D architectural simulation so every buyer and developer
            can evaluate a parcel with confidence.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 py-14 md:px-10 md:py-20 space-y-16">
        {/* 4 Pillars */}
        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: ShieldCheck,
              title: "Verified Survey & Tenure",
              desc: "Every listed parcel specifies title status—Granted Right of Occupancy, Customary Certificate, or Village Allocation—before you visit.",
            },
            {
              icon: Compass,
              title: "Geospatial Satellite Mapping",
              desc: "Inspect parcel boundaries on high-resolution satellite imagery, measure distances to tarmac roads, and view sorted nearby services.",
            },
            {
              icon: Box,
              title: "Realistic 2D / 3D Studio",
              desc: "Preview realistic homes, villas, and rental apartments on 400 m² to 1,200+ m² parcels—and resize the house footprint live.",
            },
            {
              icon: Layers,
              title: "Transparent Estate Quotes",
              desc: "Compare cash vs. installment plans, survey fees, and optional build budgets directly from verified estate developers.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-[22px] bg-surface-white p-6 shadow-xs ring-1 ring-black/[0.06]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand-navy text-amber-300">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-[17px] font-semibold text-brand-navy">
                {item.title}
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-slate">
                {item.desc}
              </p>
            </div>
          ))}
        </section>

        {/* Two-sided platform callout */}
        <section className="grid grid-cols-1 gap-8 rounded-[28px] bg-surface-white p-7 sm:p-10 ring-1 ring-black/[0.06] lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif text-[32px] sm:text-[40px] leading-[1.08] text-brand-navy">
              Built for both everyday land buyers &amp; estate developers
            </h2>
            <p className="text-[15px] leading-relaxed text-ink-slate">
              Normal buyers never need an account—browse projects like{" "}
              <strong className="text-brand-navy">Kiseriani 2Km Project</strong>,
              simulate your house size in 3D, and request an instant quote on WhatsApp.
              Estate sellers get a dedicated dashboard to upload geotagged site photos,
              subdivide 400 &amp; 800 m² plots, and manage incoming buyer quotes.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-[13.5px] font-medium text-brand-navy">
              {[
                "Arusha, Dar es Salaam, Zanzibar & Dodoma",
                "400 m², 600 m², 800 m² & Acreage Parcels",
                "Instant Cash & Installment Quote Breakdown",
                "Direct Verified Broker & Developer WhatsApp",
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href="/projects"
              className="inline-flex items-center justify-between rounded-[16px] bg-brand-navy px-6 py-4 text-[15px] font-semibold text-white hover:bg-brand-navy-hover transition-colors"
            >
              <span>Explore Estate Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/plots"
              className="inline-flex items-center justify-between rounded-[16px] border border-black/12 bg-surface-section px-6 py-4 text-[15px] font-semibold text-brand-navy hover:bg-black/[0.06] transition-colors"
            >
              <span>Browse Individual Plots</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/list"
              className="inline-flex items-center justify-between rounded-[16px] border border-amber-400/50 bg-amber-50 px-6 py-4 text-[15px] font-semibold text-brand-navy hover:bg-amber-100 transition-colors"
            >
              <span>Open Seller Portal</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
