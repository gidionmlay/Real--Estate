import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type {
  ArchitecturalBudgetTier,
  ProjectCurrency,
  ProjectImageItem,
  SerializedBuyerQuote,
  SerializedProject,
  SerializedProjectPlot,
} from "@/types/project";

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export type ProjectWithRelations = Prisma.ProjectGetPayload<{
  include: {
    seller: {
      select: {
        id: true;
        name: true;
        companyName: true;
        phone: true;
        whatsapp: true;
        verified: true;
      };
    };
    plots: true;
  };
}>;

export function serializeProject(p: ProjectWithRelations): SerializedProject {
  const plots: SerializedProjectPlot[] = p.plots
    .slice()
    .sort((a, b) => a.plotCode.localeCompare(b.plotCode))
    .map((plot) => ({
      id: plot.id,
      projectId: plot.projectId,
      plotCode: plot.plotCode,
      sizeSqm: plot.sizeSqm,
      widthM: plot.widthM,
      lengthM: plot.lengthM,
      price: plot.price,
      status: plot.status as SerializedProjectPlot["status"],
      listing: plot.listing as SerializedProjectPlot["listing"],
      lat: plot.lat,
      lng: plot.lng,
      polygon: safeJsonParse<[number, number][] | null>(plot.polygonJson, null),
      recommendedUse: plot.recommendedUse,
    }));

  return {
    id: p.id,
    slug: p.slug,
    sellerId: p.sellerId,
    seller: p.seller,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    region: p.region,
    area: p.area,
    distanceToMainRoadKm: p.distanceToMainRoadKm,
    roadAccess: p.roadAccess as SerializedProject["roadAccess"],
    titleDeed: p.titleDeed as SerializedProject["titleDeed"],
    listing: p.listing as SerializedProject["listing"],
    lat: p.lat,
    lng: p.lng,
    masterBoundary: safeJsonParse<[number, number][] | null>(
      p.masterBoundaryJson,
      null
    ),
    totalAreaSqm: p.totalAreaSqm,
    allowedPlotSizes: safeJsonParse<number[]>(p.allowedPlotSizesJson, [400, 800]),
    currency: (p.currency as ProjectCurrency) || "TZS",
    pricePerSqm: p.pricePerSqm,
    surveyFee: p.surveyFee,
    installmentMonths: p.installmentMonths,
    depositPercent: p.depositPercent,
    budgetTiers: safeJsonParse<ArchitecturalBudgetTier[]>(p.budgetTiersJson, []),
    features: safeJsonParse<string[]>(p.featuresJson, []),
    coverImage: p.coverImage || "/images/hero.jpg",
    images: safeJsonParse<ProjectImageItem[]>(p.imagesJson, []),
    status: p.status as SerializedProject["status"],
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    plots,
  };
}

export async function getPublishedProjects(): Promise<SerializedProject[]> {
  const rows = await prisma.project.findMany({
    where: { status: "published" },
    include: {
      seller: {
        select: {
          id: true,
          name: true,
          companyName: true,
          phone: true,
          whatsapp: true,
          verified: true,
        },
      },
      plots: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(serializeProject);
}

export async function getProjectBySlug(
  slug: string
): Promise<SerializedProject | null> {
  const row = await prisma.project.findUnique({
    where: { slug },
    include: {
      seller: {
        select: {
          id: true,
          name: true,
          companyName: true,
          phone: true,
          whatsapp: true,
          verified: true,
        },
      },
      plots: true,
    },
  });
  return row ? serializeProject(row) : null;
}

export async function getSellerProjects(
  sellerId: string
): Promise<SerializedProject[]> {
  const rows = await prisma.project.findMany({
    where: { sellerId },
    include: {
      seller: {
        select: {
          id: true,
          name: true,
          companyName: true,
          phone: true,
          whatsapp: true,
          verified: true,
        },
      },
      plots: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(serializeProject);
}

export async function getSellerQuotes(
  sellerId: string
): Promise<SerializedBuyerQuote[]> {
  const rows = await prisma.buyerQuote.findMany({
    where: { sellerId },
    include: {
      project: { select: { name: true, slug: true } },
      plot: { select: { plotCode: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((q) => ({
    id: q.id,
    projectId: q.projectId,
    projectName: q.project.name,
    projectSlug: q.project.slug,
    plotId: q.plotId,
    plotCode: q.plot?.plotCode ?? null,
    buyerName: q.buyerName,
    buyerPhone: q.buyerPhone,
    buyerEmail: q.buyerEmail,
    selectedSizeSqm: q.selectedSizeSqm,
    paymentPlan: q.paymentPlan as SerializedBuyerQuote["paymentPlan"],
    selectedBuildTier: q.selectedBuildTier,
    landTotal: q.landTotal,
    feesTotal: q.feesTotal,
    estimatedBuildCost: q.estimatedBuildCost,
    grandTotal: q.grandTotal,
    currency: (q.currency as ProjectCurrency) || "TZS",
    notes: q.notes,
    status: q.status as SerializedBuyerQuote["status"],
    createdAt: q.createdAt.toISOString(),
  }));
}
