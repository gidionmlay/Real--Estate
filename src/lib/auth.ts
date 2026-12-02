import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export const SESSION_COOKIE_NAME = "kelly_seller_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "kellys-real-estate-local-dev-jwt-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  sellerId: string;
  email: string;
  name: string;
  companyName: string;
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (typeof payload.sellerId !== "string") return null;
    return {
      sellerId: payload.sellerId,
      email: String(payload.email ?? ""),
      name: String(payload.name ?? ""),
      companyName: String(payload.companyName ?? ""),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14, // 14 days
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export type AuthenticatedSeller = {
  id: string;
  email: string;
  name: string;
  companyName: string;
  phone: string;
  whatsapp: string;
  role: string;
  verified: boolean;
};

/**
 * Reads the HttpOnly session cookie and loads the verified Seller from SQLite.
 * Call inside a <Suspense> boundary in Server Components (required with cacheComponents: true)
 * or inside Route Handlers / Server Actions.
 */
export async function getCurrentSeller(): Promise<AuthenticatedSeller | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const seller = await prisma.seller.findUnique({
    where: { id: session.sellerId },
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

  return seller;
}
