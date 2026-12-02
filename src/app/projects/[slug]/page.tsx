import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { getProjectBySlug } from "@/lib/projects";
import { ProjectQuoteClient } from "@/components/projects/ProjectQuoteClient";

export const metadata: Metadata = {
  title: "Land Project & Quote | Kelly's Real Estate",
  description:
    "View surveyed plots, select 400 or 800 sqm parcels, and calculate an instant land & build quote.",
};

async function ProjectDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-[13px] text-ink-muted"
      >
        <Link href="/" className="hover:text-brand-navy">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/projects" className="hover:text-brand-navy">
          Projects
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-brand-navy">{project.name}</span>
      </nav>

      <ProjectQuoteClient project={project} />
    </>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-surface-section">
      <Navbar />

      <main className="mx-auto w-full max-w-[var(--spacing-container-max)] px-5 sm:px-6 pt-8 pb-20 md:px-10">
        <Suspense
          fallback={
            <div className="h-[520px] animate-pulse rounded-[24px] bg-white/70" />
          }
        >
          <ProjectDetailLoader params={params} />
        </Suspense>
      </main>
    </div>
  );
}
