import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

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

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const companyName =
    typeof body.companyName === "string" ? body.companyName.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const whatsapp =
    typeof body.whatsapp === "string" && body.whatsapp.trim()
      ? body.whatsapp.trim()
      : phone;

  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your full name." },
      { status: 400 }
    );
  }
  if (companyName.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your agency or company name." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { ok: false, error: "Password must be at least 6 characters." },
      { status: 400 }
    );
  }
  if (phone.length < 9) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid phone / WhatsApp number." },
      { status: 400 }
    );
  }

  const existing = await prisma.seller.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { ok: false, error: "A seller account with this email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);
  const seller = await prisma.seller.create({
    data: {
      email,
      passwordHash,
      name,
      companyName,
      phone,
      whatsapp,
      role: "seller",
      verified: true,
    },
    select: {
      id: true,
      email: true,
      name: true,
      companyName: true,
      phone: true,
      whatsapp: true,
      role: true,
      verified: true,
    },
  });

  await setSessionCookie({
    sellerId: seller.id,
    email: seller.email,
    name: seller.name,
    companyName: seller.companyName,
  });

  return NextResponse.json({ ok: true, seller }, { status: 201 });
}
