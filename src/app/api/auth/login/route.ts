import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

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

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "Email and password are required." },
      { status: 400 }
    );
  }

  const seller = await prisma.seller.findUnique({ where: { email } });
  if (!seller) {
    return NextResponse.json(
      { ok: false, error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const valid = await verifyPassword(password, seller.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { ok: false, error: "Invalid email or password." },
      { status: 401 }
    );
  }

  await setSessionCookie({
    sellerId: seller.id,
    email: seller.email,
    name: seller.name,
    companyName: seller.companyName,
  });

  return NextResponse.json({
    ok: true,
    seller: {
      id: seller.id,
      email: seller.email,
      name: seller.name,
      companyName: seller.companyName,
      phone: seller.phone,
      whatsapp: seller.whatsapp,
      role: seller.role,
      verified: seller.verified,
    },
  });
}
