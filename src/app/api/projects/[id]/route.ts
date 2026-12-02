import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentSeller } from "@/lib/auth";
import { serializeProject } from "@/lib/projects";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const project = await prisma.project.findFirst({
    where: { OR: [{ id }, { slug: id }] },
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

  if (!project) {
    return NextResponse.json(
      { ok: false, error: "Project not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, project: serializeProject(project) });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const seller = await getCurrentSeller();
  if (!seller) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing || existing.sellerId !== seller.id) {
    return NextResponse.json(
      { ok: false, error: "Project not found or not authorized." },
      { status: 404 }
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

  const data: Record<string, unknown> = {};
  if (typeof body.name === "string" && body.name.trim().length >= 3) {
    data.name = body.name.trim();
  }
  if (typeof body.tagline === "string") data.tagline = body.tagline.trim();
  if (typeof body.description === "string" && body.description.trim().length >= 10) {
    data.description = body.description.trim();
  }
  if (typeof body.region === "string" && body.region.trim()) data.region = body.region.trim();
  if (typeof body.area === "string" && body.area.trim()) data.area = body.area.trim();
  if (body.distanceToMainRoadKm !== undefined) {
    data.distanceToMainRoadKm = Number(body.distanceToMainRoadKm) || 0;
  }
  if (body.lat !== undefined && Number.isFinite(Number(body.lat))) {
    data.lat = Number(body.lat);
  }
  if (body.lng !== undefined && Number.isFinite(Number(body.lng))) {
    data.lng = Number(body.lng);
  }
  if (body.pricePerSqm !== undefined) {
    data.pricePerSqm = Math.max(1, Math.round(Number(body.pricePerSqm)));
  }
  if (body.surveyFee !== undefined) {
    data.surveyFee = Math.max(0, Math.round(Number(body.surveyFee)));
  }
  if (body.installmentMonths !== undefined) {
    data.installmentMonths = Math.max(
      1,
      Math.min(120, Math.round(Number(body.installmentMonths)))
    );
  }
  if (body.depositPercent !== undefined) {
    data.depositPercent = Math.max(
      10,
      Math.min(90, Math.round(Number(body.depositPercent)))
    );
  }
  if (body.status === "published" || body.status === "draft") {
    data.status = body.status;
  }
  if (Array.isArray(body.budgetTiers)) {
    data.budgetTiersJson = JSON.stringify(body.budgetTiers);
  }
  if (Array.isArray(body.images)) {
    data.imagesJson = JSON.stringify(body.images);
    if (body.images[0]?.url) {
      data.coverImage = body.images[0].url;
    }
  }

  // Optional plot status updates
  if (Array.isArray(body.plotUpdates)) {
    for (const u of body.plotUpdates as Array<{
      id: string;
      status?: string;
      price?: number;
    }>) {
      if (!u.id) continue;
      const plotData: Record<string, unknown> = {};
      if (u.status === "available" || u.status === "reserved" || u.status === "sold") {
        plotData.status = u.status;
      }
      if (typeof u.price === "number" && u.price > 0) {
        plotData.price = Math.round(u.price);
      }
      if (Object.keys(plotData).length > 0) {
        await prisma.projectPlot.updateMany({
          where: { id: u.id, projectId: existing.id },
          data: plotData,
        });
      }
    }
  }

  // Optional add new plot to existing project
  if (body.addPlot && typeof body.addPlot === "object") {
    const np = body.addPlot as {
      plotCode?: string;
      sizeSqm?: number;
      widthM?: number;
      lengthM?: number;
      price?: number;
      recommendedUse?: string;
    };
    const sizeSqm = Math.max(100, Math.round(Number(np.sizeSqm) || 400));
    const effectivePricePerSqm =
      typeof data.pricePerSqm === "number"
        ? data.pricePerSqm
        : existing.pricePerSqm;
    await prisma.projectPlot.create({
      data: {
        projectId: existing.id,
        plotCode: np.plotCode?.trim() || `PLOT-${Date.now().toString().slice(-3)}`,
        sizeSqm,
        widthM: np.widthM ? Number(np.widthM) : null,
        lengthM: np.lengthM ? Number(np.lengthM) : null,
        price:
          np.price && Number(np.price) > 0
            ? Math.round(Number(np.price))
            : Math.round(sizeSqm * effectivePricePerSqm),
        status: "available",
        listing: existing.listing,
        lat: existing.lat,
        lng: existing.lng,
        recommendedUse:
          np.recommendedUse?.trim() || "Residential family home or rental units",
      },
    });
  }

  const updated = await prisma.project.update({
    where: { id: existing.id },
    data,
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

  return NextResponse.json({ ok: true, project: serializeProject(updated) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const seller = await getCurrentSeller();
  if (!seller) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing || existing.sellerId !== seller.id) {
    return NextResponse.json(
      { ok: false, error: "Project not found or not authorized." },
      { status: 404 }
    );
  }

  await prisma.project.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
