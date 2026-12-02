import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentSeller } from "@/lib/auth";
import { getSellerQuotes, serializeProject } from "@/lib/projects";
import {
  buildProjectQuoteWhatsAppUrl,
  calculateProjectQuote,
} from "@/lib/quoteMath";

export async function GET() {
  const seller = await getCurrentSeller();
  if (!seller) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const quotes = await getSellerQuotes(seller.id);
  return NextResponse.json({ ok: true, quotes });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const projectId =
    typeof body.projectId === "string" ? body.projectId.trim() : "";
  const plotId =
    typeof body.plotId === "string" && body.plotId.trim()
      ? body.plotId.trim()
      : null;
  const buyerName =
    typeof body.buyerName === "string" ? body.buyerName.trim() : "";
  const buyerPhone =
    typeof body.buyerPhone === "string" ? body.buyerPhone.trim() : "";
  const buyerEmail =
    typeof body.buyerEmail === "string" && body.buyerEmail.trim()
      ? body.buyerEmail.trim()
      : null;
  const paymentPlan = body.paymentPlan === "installment" ? "installment" : "cash";
  const buildTierId =
    typeof body.buildTierId === "string" && body.buildTierId.trim()
      ? body.buildTierId.trim()
      : null;
  const notes =
    typeof body.notes === "string" && body.notes.trim()
      ? body.notes.trim()
      : null;

  if (!projectId) {
    return NextResponse.json(
      { ok: false, error: "Project ID is required." },
      { status: 400 }
    );
  }
  if (buyerName.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name." },
      { status: 400 }
    );
  }
  if (buyerPhone.replace(/[^\d+]/g, "").length < 9) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid phone / WhatsApp number." },
      { status: 400 }
    );
  }

  const projectRow = await prisma.project.findUnique({
    where: { id: projectId },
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

  if (!projectRow) {
    return NextResponse.json(
      { ok: false, error: "Project not found." },
      { status: 404 }
    );
  }

  const project = serializeProject(projectRow);
  const selectedPlot = plotId
    ? project.plots.find((p) => p.id === plotId) ?? null
    : null;

  const requestedSizeSqm =
    selectedPlot?.sizeSqm ??
    Math.max(100, Math.round(Number(body.selectedSizeSqm) || project.allowedPlotSizes[0] || 400));

  const buildTier = buildTierId
    ? project.budgetTiers.find((t) => t.id === buildTierId) ?? null
    : null;

  const breakdown = calculateProjectQuote({
    sizeSqm: requestedSizeSqm,
    explicitPlotPrice: selectedPlot?.price ?? null,
    pricePerSqm: project.pricePerSqm,
    surveyFee: project.surveyFee,
    depositPercent: project.depositPercent,
    installmentMonths: project.installmentMonths,
    paymentPlan,
    buildTier,
    currency: project.currency,
  });

  const saved = await prisma.buyerQuote.create({
    data: {
      projectId: project.id,
      plotId: selectedPlot?.id ?? null,
      sellerId: project.sellerId,
      buyerName,
      buyerPhone,
      buyerEmail,
      selectedSizeSqm: breakdown.sizeSqm,
      paymentPlan,
      selectedBuildTier: buildTier?.name ?? null,
      landTotal: breakdown.landTotal,
      feesTotal: breakdown.feesTotal,
      estimatedBuildCost: buildTier ? breakdown.estimatedBuildCost : null,
      grandTotal: breakdown.grandTotal,
      currency: project.currency,
      notes,
      status: "new",
    },
  });

  const whatsappUrl = buildProjectQuoteWhatsAppUrl({
    whatsapp: project.seller.whatsapp,
    projectName: project.name,
    area: project.area,
    region: project.region,
    plotCode: selectedPlot?.plotCode ?? null,
    sizeSqm: breakdown.sizeSqm,
    paymentPlan,
    landTotal: breakdown.landTotal,
    feesTotal: breakdown.feesTotal,
    buildTierName: buildTier?.name ?? null,
    estimatedBuildCost: buildTier ? breakdown.estimatedBuildCost : null,
    grandTotal: breakdown.grandTotal,
    currency: project.currency,
    buyerName,
  });

  return NextResponse.json(
    {
      ok: true,
      quoteId: saved.id,
      breakdown,
      whatsappUrl,
    },
    { status: 201 }
  );
}
