import Link from "next/link";
import { ArrowRight, Layers, MapPin, Sparkles } from "lucide-react";
import { getPublishedProjects } from "@/lib/projects";
import { formatMoney, formatMoneyCompact } from "@/lib/quoteMath";

export async function FeaturedProjectsStrip() {
  const projects = await getPublishedProjects();
  if (projects.length === 0) return null;

  return (
    <section
      aria-labelledby="home-estate-projects-heading"
      className="w-full bg-brand-navy py-16 md:py-20 text-white border-b border-white/10"
    >
      <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Master-Planned Estate Projects
            </span>
            <h2
              id="home-estate-projects-heading"
              className="mt-2.5 font-serif text-[34px] sm:text-[42px] leading-[1.08] tracking-[-0.02em] text-white"
            >
              Choose a 400 or 800 m² plot &amp; get an instant quote
            </h2>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 self-start md:self-auto rounded-full bg-white/12 px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-white/20 transition-colors"
          >
            <span>All Estate Projects</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.slice(0, 4).map((project) => {
            const avail = project.plots.filter((p) => p.status === "available");
            const minPrice =
              avail.length > 0
                ? Math.min(...avail.map((p) => p.price))
                : (project.allowedPlotSizes[0] ?? 400) * project.pricePerSqm;

            return (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="group flex flex-col sm:flex-row overflow-hidden rounded-[22px] bg-white/[0.06] ring-1 ring-white/12 transition-all duration-200 hover:bg-white/[0.1] hover:ring-amber-300/40"
              >
                <div className="relative aspect-[16/10] sm:aspect-auto sm:w-56 shrink-0 overflow-hidden bg-black/25">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.coverImage}
                    alt={project.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.05em] text-white">
                    {avail.length} Available
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-white/70">
                      <span className="inline-flex items-center gap-1 font-medium text-amber-300">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {project.area}, {project.region}
                      </span>
                      <span>·</span>
                      <span>{project.distanceToMainRoadKm} km to tarmac</span>
                    </div>

                    <h3 className="mt-1.5 text-[20px] font-semibold tracking-[-0.02em] text-white">
                      {project.name}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-white/70 line-clamp-2">
                      {project.tagline || project.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-3.5">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.06em] text-white/55">
                        From ({formatMoney(project.pricePerSqm, project.currency)}/m²)
                      </p>
                      <p className="text-[18px] font-bold text-white tabular-nums">
                        {formatMoneyCompact(minPrice, project.currency)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {project.allowedPlotSizes.map((sz) => (
                        <span
                          key={sz}
                          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/90"
                        >
                          <Layers className="h-3 w-3 text-amber-300" aria-hidden="true" />
                          {sz} m²
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
