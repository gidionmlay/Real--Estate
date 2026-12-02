import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentSeller } from "@/lib/auth";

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
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const status = body.status;
  if (
    status !== "new" &&
    status !== "contacted" &&
    status !== "site-visit" &&
    status !== "closed"
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid quote status." },
      { status: 400 }
    );
  }

  const result = await prisma.buyerQuote.updateMany({
    where: { id, sellerId: seller.id },
    data: { status },
  });

  if (result.count === 0) {
    return NextResponse.json(
      { ok: false, error: "Quote not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, status });
}
