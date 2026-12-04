import { ESTATE_PROJECTS, type EstateProject } from "@/data/estateProjects";
import { getPublishedProjects } from "@/lib/projects";
import { EstateProjectsClient } from "@/components/home/EstateProjectsClient";

/**
 * Server wrapper for the home-page Estate Projects section.
 * Loads published projects from Prisma and maps them into the EstateProject model,
 * falling back to sample data in data/estateProjects.ts if no DB records exist.
 */
export async function FeaturedProjectsStrip() {
  let projects: EstateProject[] = ESTATE_PROJECTS;

  try {
    const dbProjects = await getPublishedProjects();
    if (dbProjects.length > 0) {
      projects = dbProjects.slice(0, 4).map((p) => {
        const available = p.plots.filter((pl) => pl.status === "available").length;
        const sizes =
          p.allowedPlotSizes.length > 0 ? p.allowedPlotSizes : [400, 800];
        const fallback = ESTATE_PROJECTS.find((e) => e.slug === p.slug);

        return {
          id: p.id,
          slug: p.slug,
          name: p.name,
          location: `${p.area}, ${p.region}`,
          kmToTarmac: p.distanceToMainRoadKm,
          description: p.tagline || p.description,
          pricePerSqm: p.pricePerSqm,
          sizes,
          available,
          image: p.coverImage,
          brokerId: fallback?.brokerId,
        };
      });
    }
  } catch {
    projects = ESTATE_PROJECTS;
  }

  if (projects.length === 0) return null;

  return <EstateProjectsClient projects={projects} />;
}
