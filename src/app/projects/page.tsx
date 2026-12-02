import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Layers, MapPin } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { getPublishedProjects } from "@/lib/projects";
import { formatMoney, formatMoneyCompact } from "@/lib/quoteMath";

export const metadata: Metadata = {
  title: "Land Development Projects | Kelly's Real Estate",
  description:
    "Explore surveyed estate land projects with 400 sqm & 800 sqm plots, transparent area budgets, and instant buyer quotes.",
};

async function ProjectsGridContent() {
  const projects = await getPublishedProjects();

  if (projects.length === 0) {
    return (
      <div className="rounded-[24px] bg-surface-white p-12 text-center ring-1 ring-black/[0.06]">
        <Building2 className="mx-auto h-10 w-10 text-ink-muted" />
        <h2 className="mt-3 text-[20px] font-semibold text-brand-navy">
          No published projects yet
        </h2>
        <p className="mt-1 text-[14px] text-ink-muted">
          Sellers can sign in to publish surveyed land projects.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => {
        const availablePlots = project.plots.filter(
          (p) => p.status === "available"
        );
        const minPlotPrice =
          availablePlots.length > 0
            ? Math.min(...availablePlots.map((p) => p.price))
            : (project.allowedPlotSizes[0] ?? 400) * project.pricePerSqm;

        return (
          <Link
            key={project.id}
            href={`/projects/${project.slug}`}
            className="group flex flex-col overflow-hidden rounded-[22px] bg-surface-white shadow-xs ring-1 ring-black/[0.06] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-navy/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.coverImage}
                alt={project.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-brand-navy/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-white backdrop-blur-sm">
                  {availablePlots.length} Plots Available
                </span>
                <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-navy">
                  {project.distanceToMainRoadKm} km to main road
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink-muted">
                <MapPin className="h-3.5 w-3.5 text-brand-navy" />
                <span>
                  {project.area}, {project.region}
                </span>
              </div>

              <h2 className="mt-1.5 text-[21px] font-semibold tracking-[-0.02em] text-brand-navy group-hover:opacity-85">
                {project.name}
              </h2>

              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-slate line-clamp-2">
                {project.tagline || project.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.allowedPlotSizes.map((size) => (
                  <span
                    key={size}
                    className="inline-flex items-center gap-1 rounded-full bg-surface-section px-2.5 py-1 text-[11.5px] font-semibold text-brand-navy"
                  >
                    <Layers className="h-3 w-3" />
                    {size.toLocaleString()} sqm
                  </span>
                ))}
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11.5px] font-semibold text-emerald-700">
                  {project.installmentMonths} mo installments
                </span>
              </div>

              <div className="mt-auto pt-5">
                <div className="flex items-end justify-between border-t border-black/[0.06] pt-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      Starting from
                    </p>
                    <p className="text-[19px] font-bold text-brand-navy">
                      {formatMoneyCompact(minPlotPrice, project.currency)}
                    </p>
                    <p className="text-[11.5px] text-ink-muted">
                      {formatMoney(project.pricePerSqm, project.currency)} / sqm
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-[10px] bg-brand-navy px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors group-hover:bg-brand-navy-hover">
                    Get Quote
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>By {project.seller.companyName}</span>
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export default function ProjectsDirectoryPage() {
  return (
    <div className="min-h-screen bg-surface-section">
      <div className="bg-brand-navy pb-12 text-white">
        <Navbar />
        <div className="mx-auto mt-10 w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-amber-300">
            Surveyed Estate Projects
          </span>
          <h1 className="mt-3 font-serif text-[40px] sm:text-[52px] leading-[1.06] tracking-[-0.02em]">
            Land Projects &amp; Instant Area Quotes
          </h1>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-white/75">
            Browse verified developer projects like{" "}
            <strong className="text-white">Kiseriani 2Km Project</strong>. Choose
            a 400 sqm or 800 sqm parcel, compare architectural build budgets, and
            get an instant quote—no account required.
          </p>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 py-10 md:px-10">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-[22px] bg-white/70"
                />
              ))}
            </div>
          }
        >
          <ProjectsGridContent />
        </Suspense>
      </main>
    </div>
  );
}
