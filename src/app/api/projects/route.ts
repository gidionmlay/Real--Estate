import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentSeller } from "@/lib/auth";
import {
  getPublishedProjects,
  getSellerProjects,
  serializeProject,
} from "@/lib/projects";
import { slugifyProjectName } from "@/lib/quoteMath";
import {
  DEFAULT_BUDGET_TIERS,
  type ArchitecturalBudgetTier,
  type ProjectCurrency,
  type ProjectImageItem,
} from "@/types/project";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mine = searchParams.get("mine") === "1";

  if (mine) {
    const seller = await getCurrentSeller();
    if (!seller) {
      return NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401 }
      );
    }
    const projects = await getSellerProjects(seller.id);
    return NextResponse.json({ ok: true, projects });
  }

  const projects = await getPublishedProjects();
  return NextResponse.json({ ok: true, projects });
}

type PlotDraftInput = {
  plotCode: string;
  sizeSqm: number;
  widthM?: number | null;
  lengthM?: number | null;
  price?: number;
  status?: "available" | "reserved" | "sold";
  listing?: "sale" | "rent";
  recommendedUse?: string;
};

export async function POST(request: Request) {
  const seller = await getCurrentSeller();
  if (!seller) {
    return NextResponse.json(
      { ok: false, error: "Please sign in as a seller to create a project." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const tagline = typeof body.tagline === "string" ? body.tagline.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const region = typeof body.region === "string" ? body.region.trim() : "";
  const area = typeof body.area === "string" ? body.area.trim() : "";

  if (name.length < 3) {
    return NextResponse.json(
      { ok: false, error: "Project name must be at least 3 characters." },
      { status: 400 }
    );
  }
  if (!region || !area) {
    return NextResponse.json(
      { ok: false, error: "Region and area are required." },
      { status: 400 }
    );
  }
  if (description.length < 15) {
    return NextResponse.json(
      { ok: false, error: "Please add a short project description (15+ chars)." },
      { status: 400 }
    );
  }

  const distanceToMainRoadKm = Number(body.distanceToMainRoadKm ?? 2) || 0;
  const roadAccess =
    body.roadAccess === "tarmac" || body.roadAccess === "footpath"
      ? body.roadAccess
      : "murram";
  const titleDeed =
    body.titleDeed === "customary" || body.titleDeed === "village"
      ? body.titleDeed
      : "title-deed";
  const listing = body.listing === "rent" ? "rent" : "sale";

  const lat = Number(body.lat);
  const lng = Number(body.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { ok: false, error: "Valid latitude and longitude are required." },
      { status: 400 }
    );
  }

  const currency: ProjectCurrency =
    body.currency === "KES" || body.currency === "USD" ? body.currency : "TZS";
  const pricePerSqm = Math.max(1, Math.round(Number(body.pricePerSqm ?? 35000)));
  const surveyFee = Math.max(0, Math.round(Number(body.surveyFee ?? 0)));
  const installmentMonths = Math.max(
    1,
    Math.min(120, Math.round(Number(body.installmentMonths ?? 12)))
  );
  const depositPercent = Math.max(
    10,
    Math.min(90, Math.round(Number(body.depositPercent ?? 30)))
  );

  const allowedPlotSizes = Array.isArray(body.allowedPlotSizes)
    ? body.allowedPlotSizes
        .map((n) => Math.round(Number(n)))
        .filter((n) => Number.isFinite(n) && n >= 100)
    : [400, 800];

  const features = Array.isArray(body.features)
    ? body.features.filter((f): f is string => typeof f === "string")
    : [];

  const images = Array.isArray(body.images)
    ? (body.images as ProjectImageItem[]).filter(
        (img) => img && typeof img.url === "string" && img.url.trim().length > 0
      )
    : [];

  const coverImage =
    (typeof body.coverImage === "string" && body.coverImage.trim()) ||
    images[0]?.url ||
    "/images/plots/land-1.jpg";

  const budgetTiers: ArchitecturalBudgetTier[] =
    Array.isArray(body.budgetTiers) && body.budgetTiers.length > 0
      ? (body.budgetTiers as ArchitecturalBudgetTier[])
      : DEFAULT_BUDGET_TIERS;

  const plotsInput = Array.isArray(body.plots)
    ? (body.plots as PlotDraftInput[])
    : [];

  const totalAreaSqm =
    plotsInput.length > 0
      ? plotsInput.reduce((acc, p) => acc + Math.max(100, Math.round(Number(p.sizeSqm) || 400)), 0)
      : Math.max(400, Math.round(Number(body.totalAreaSqm) || 1600));

  const status = body.status === "draft" ? "draft" : "published";

  // Ensure unique slug
  const baseSlug = slugifyProjectName(name);
  let slug = baseSlug;
  let suffix = 2;
  while (await prisma.project.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const created = await prisma.project.create({
    data: {
      slug,
      sellerId: seller.id,
      name,
      tagline,
      description,
      region,
      area,
      distanceToMainRoadKm,
      roadAccess,
      titleDeed,
      listing,
      lat,
      lng,
      totalAreaSqm,
      allowedPlotSizesJson: JSON.stringify(
        allowedPlotSizes.length > 0 ? allowedPlotSizes : [400, 800]
      ),
      currency,
      pricePerSqm,
      surveyFee,
      installmentMonths,
      depositPercent,
      budgetTiersJson: JSON.stringify(budgetTiers),
      featuresJson: JSON.stringify(features),
      coverImage,
      imagesJson: JSON.stringify(images),
      status,
      plots: {
        create: plotsInput.map((plot, idx) => {
          const sizeSqm = Math.max(100, Math.round(Number(plot.sizeSqm) || 400));
          const computedPrice =
            plot.price && Number(plot.price) > 0
              ? Math.round(Number(plot.price))
              : Math.round(sizeSqm * pricePerSqm);
          return {
            plotCode:
              plot.plotCode?.trim() ||
              `${baseSlug.slice(0, 3).toUpperCase()}-${String(idx + 1).padStart(2, "0")}`,
            sizeSqm,
            widthM: plot.widthM ? Number(plot.widthM) : null,
            lengthM: plot.lengthM ? Number(plot.lengthM) : null,
            price: computedPrice,
            status:
              plot.status === "reserved" || plot.status === "sold"
                ? plot.status
                : "available",
            listing: plot.listing === "rent" ? "rent" : listing,
            lat,
            lng,
            recommendedUse:
              plot.recommendedUse?.trim() ||
              (sizeSqm >= 800
                ? "8-Unit Apartments (G+2) or Luxury Villa"
                : "Modern 3-Bed Bungalow or 4-Unit Rentals"),
          };
        }),
      },
    },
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

  return NextResponse.json(
    { ok: true, project: serializeProject(created) },
    { status: 201 }
  );
}
