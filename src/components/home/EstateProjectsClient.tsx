"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Layers, MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CountUp } from "@/components/ui/CountUp";
import { BROKERS } from "@/data/brokers";
import type { EstateProject } from "@/data/estateProjects";
import { buildProjectQuoteWhatsAppUrl } from "@/lib/contact";
import { formatPriceCompact } from "@/lib/format";
import { ESTATE_PROJECTS_MOTION } from "@/lib/motion";
import { useRouter } from "next/navigation";

type EstateProjectCardProps = {
  project: EstateProject;
  index: number;
};

function EstateProjectCard({ project, index }: EstateProjectCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const defaultSize = project.sizes[0] ?? 400;
  const [selectedSize, setSelectedSize] = useState<number>(defaultSize);
  const [imageError, setImageError] = useState(false);

  const totalPrice = project.pricePerSqm * selectedSize;
  const formattedTotal = formatPriceCompact(totalPrice, "sale");
  const isSoldOut = project.available <= 0;

  const broker =
    BROKERS.find((b) => b.id === project.brokerId) ?? BROKERS[0];
  const quoteUrl = buildProjectQuoteWhatsAppUrl(broker.whatsapp, {
    size: selectedSize,
    projectName: project.name,
    location: project.location,
    price: formattedTotal,
  });

  const reveal = ESTATE_PROJECTS_MOTION.reveal;
  const router = useRouter();

  return (
    <motion.li
      initial={
        prefersReducedMotion ? false : { opacity: 0, y: reveal.initialY }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={reveal.viewport}
      transition={{
        duration: prefersReducedMotion ? 0 : reveal.duration,
        delay: prefersReducedMotion ? 0 : (index + 1) * reveal.stagger,
        ease: reveal.ease,
      }}
      className="min-w-0 will-change-transform"
    >
      <div
        className="estate-project-card group relative flex h-full overflow-hidden rounded-[24px] border border-white/[0.08] bg-card-dark p-2 transition-[transform,border-color] duration-200 hover:border-white/[0.15] motion-safe:hover:-translate-y-1 focus-within:ring-2 focus-within:ring-badge-peach"
        onClick={(event) => {
          event.stopPropagation();
          router.push(`/projects/${project.slug}`);
        }}
      >
        {/* Stretched overlay link keeps the whole card clickable without nesting interactive controls */}
        <Link
          href={`/projects/${project.slug}`}
          aria-label={`View ${project.name}`}
          className="absolute inset-0 z-10 rounded-[24px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach"
        />

        <div className="estate-project-card-inner pointer-events-none relative flex min-w-0 flex-1">
          {/* Left (~40% on tablet/desktop): inset image with availability badge */}
          <div className="estate-project-image relative shrink-0 overflow-hidden rounded-[18px] bg-[#1E2E3B]">
            {!imageError ? (
              <Image
                src={project.image}
                alt={`${project.name} land plots in ${project.location}`}
                fill
                sizes="(min-width: 1024px) 26vw, (min-width: 768px) 38vw, 92vw"
                onError={() => setImageError(true)}
                className="object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.04]"
              />
            ) : (
              <div
                role="img"
                aria-label={`${project.name} preview placeholder`}
                className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#243645] text-white/50"
              >
                <MapPin className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                <span className="text-[11px] font-medium">{project.location}</span>
              </div>
            )}

            <Badge
              variant="status"
              className="pointer-events-none absolute top-3 left-3 z-10 gap-1.5 shadow-sm"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  isSoldOut ? "bg-ink-muted" : "bg-emerald-600"
                }`}
              />
              <span>
                {isSoldOut ? "Sold out" : `${project.available} Available`}
              </span>
            </Badge>
          </div>

          {/* Right (~60%): details, instant price calculator, size radiogroup, and WhatsApp quote */}
          <div className="estate-project-content relative flex min-w-0 flex-1 flex-col">
            <div>
              {/* Top row: location + distance + 36px circular arrow */}
              <div className="flex min-w-0 items-center justify-between gap-3">
                <p className="flex min-w-0 items-center truncate text-[13px] leading-snug">
                  <span className="inline-flex min-w-0 items-center gap-1 truncate font-medium text-badge-peach">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{project.location}</span>
                  </span>
                  <span className="ml-1.5 shrink-0 truncate text-white/65">
                    · {project.kmToTarmac} km to tarmac
                  </span>
                </p>

                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-transform duration-200 motion-safe:group-hover:rotate-12"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>

              <h3 className="mt-3 font-sans text-[22px] font-medium leading-[1.2] tracking-[-0.02em] text-white sm:text-[24px]">
                {project.name}
              </h3>

              <p className="mt-2 break-words text-[14px] leading-[1.55] text-white/65 line-clamp-2">
                {project.description}
              </p>
            </div>

            <div className="mt-auto">
              <div aria-hidden="true" className="mt-5 h-px w-full bg-white/10" />

              {/* Row A: plot size and segmented size chips */}
              <div className="mt-5 flex min-w-0 flex-wrap items-center gap-2">
                <span className="mr-1 text-[10px] font-medium uppercase tracking-[0.06em] text-white/55">
                  Plot size
                </span>
                <div
                  role="radiogroup"
                  aria-label={`Select plot size for ${project.name}`}
                  onClick={(e) => e.stopPropagation()}
                  className="relative z-20 pointer-events-auto inline-flex min-w-0 flex-wrap items-center gap-1 rounded-full bg-white/10 p-1"
                >
                  {project.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <label
                        key={size}
                        className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors duration-200 select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-badge-peach ${
                          isSelected
                            ? "text-brand-navy"
                            : "text-white hover:text-white/90"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`estate-size-${project.id}`}
                          value={size}
                          checked={isSelected}
                          onChange={() => setSelectedSize(size)}
                          className="sr-only"
                        />
                        {isSelected && (
                          <motion.span
                            layoutId={`size-pill-${project.id}`}
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : ESTATE_PROJECTS_MOTION.chipPill
                            }
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full bg-surface-white shadow-xs"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{size} m²</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Row B: left price information, right compact quote pill */}
              <div className="estate-project-bottom mt-4 flex min-w-0 items-end justify-between gap-3">
                <div className="estate-project-price-block min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-white/65">
                    FROM TZS {project.pricePerSqm.toLocaleString("en-US")}/m²
                  </p>

                  <p className="estate-project-price mt-1.5 whitespace-nowrap text-[clamp(24px,2.2vw,30px)] font-medium leading-none tracking-[-0.02em] text-white tabular-nums">
                    <CountUp
                      value={totalPrice}
                      durationMs={ESTATE_PROJECTS_MOTION.priceCountUpDurationMs}
                      format={(n) => formatPriceCompact(n, "sale")}
                    />
                  </p>

                  <p className="mt-1.5 whitespace-nowrap text-[12px] text-white/65">
                    {selectedSize} m² plot estimate
                  </p>
                </div>

                {isSoldOut ? (
                  <button
                    type="button"
                    disabled
                    className="estate-project-quote relative z-10 inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-4 text-[13px] font-medium text-white/40 cursor-not-allowed"
                  >
                    Sold out
                  </button>
                ) : (
                  <a
                    href={quoteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Get WhatsApp quote for ${selectedSize} m² plot at ${project.name}`}
                    className="estate-project-quote pointer-events-auto relative z-20 inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-4 text-[13px] font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach"
                  >
                    <span>Get quote</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.li>
  );
}

type EstateProjectsClientProps = {
  projects: EstateProject[];
};

/**
 * Restyled "Estate projects" section matching the Framer design language:
 * Inter-only typography, navy/card-dark surfaces, peach accents, and interactive instant-quote chips.
 */
export function EstateProjectsClient({ projects }: EstateProjectsClientProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const reveal = ESTATE_PROJECTS_MOTION.reveal;

  return (
    <section
      aria-labelledby="home-estate-projects-heading"
      className="w-full bg-brand-navy py-20 lg:py-24 text-white"
    >
      <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
        {/* Header row */}
        <motion.div
          initial={
            prefersReducedMotion ? false : { opacity: 0, y: reveal.initialY }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={reveal.viewport}
          transition={{
            duration: prefersReducedMotion ? 0 : reveal.duration,
            ease: reveal.ease,
          }}
          className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between will-change-transform"
        >
          <div className="max-w-[700px]">
            <span className="block text-[12px] font-medium tracking-[0.02em] text-white/65">
              Estate projects
            </span>
            <h2
              id="home-estate-projects-heading"
              className="mt-2 font-sans text-[32px] sm:text-[40px] lg:text-[46px] font-medium leading-[1.08] tracking-[-0.03em] text-white"
            >
              Choose a 400 or 800 m² plot &amp; get an instant quote
            </h2>
          </div>

          <Button
            variant="light"
            href="/projects"
            className="w-full md:w-auto shrink-0 gap-2 px-5 py-3 text-[14px] focus-visible:outline-badge-peach"
          >
            <span>All Estate Projects</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </motion.div>

        {/* Project cards list */}
        <ul className="mt-10 grid min-w-0 grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
          {projects.map((project, index) => (
            <EstateProjectCard
              key={project.id}
              project={project}
              index={index}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

