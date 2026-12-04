import { NextResponse } from "next/server";

type EnquiryPayload = {
  plotId?: unknown;
  source?: unknown;
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  message?: unknown;
  preferredDate?: unknown;
  website?: unknown; // honeypot
  elapsedMs?: unknown;
  consent?: unknown;
};

type FieldErrors = {
  plotId?: string;
  source?: string;
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
  preferredDate?: string;
  consent?: string;
};

const TZ_PHONE_REGEX = /^(\+255[67]\d{8}|0[67]\d{8})$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Simple in-memory IP rate limiter (stub only — will not survive serverless restarts or multi-instance deployments).
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const ipRequests = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipRequests.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequests.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipRequests.set(ip, recent);
  return false;
}

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many enquiries sent. Please wait a minute and try again.",
      },
      { status: 429 }
    );
  }

  let body: EnquiryPayload;
  try {
    body = (await request.json()) as EnquiryPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  // Honeypot spam check: silently accept bots without logging or forwarding
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const errors: FieldErrors = {};

  const plotId = typeof body.plotId === "string" ? body.plotId.trim() : "";
  const source = body.source === "home" || body.source === "plot" ? body.source : "plot";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  let normalizedPhone = rawPhone.replace(/[\s\-()]/g, "");
  if (/^0[67]\d{8}$/.test(normalizedPhone)) {
    normalizedPhone = `+255${normalizedPhone.slice(1)}`;
  } else if (/^255[67]\d{8}$/.test(normalizedPhone)) {
    normalizedPhone = `+${normalizedPhone}`;
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const preferredDate =
    typeof body.preferredDate === "string" ? body.preferredDate.trim() : "";
  const elapsedMs = typeof body.elapsedMs === "number" ? body.elapsedMs : 10_000;
  const consent = body.consent === true;

  if (source === "home" && !consent) {
    errors.consent = "Please agree before submitting.";
  }

  if (source === "home" && elapsedMs < 3000) {
    return NextResponse.json(
      { ok: false, error: "Please review your details before submitting." },
      { status: 400 }
    );
  }

  if (source === "plot" && !plotId) {
    errors.plotId = "Plot ID is required.";
  }

  if (source !== "home" && source !== "plot") {
    errors.source = "Invalid enquiry source.";
  }

  if (name.length < 2) {
    errors.name = "Please enter your name.";
  }

  if (!normalizedPhone) {
    errors.phone = "Please enter your phone number.";
  } else if (!TZ_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone =
      "Use a Tanzanian number like +255 712 345 678 or 0712 345 678.";
  }

  if (email && !EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (source === "plot" && message.length < 5) {
    errors.message = "Please include a short message.";
  }

  if (message.length > 1000) {
    errors.message = "Please keep your message to 1000 characters.";
  }

  if (preferredDate && !ISO_DATE_REGEX.test(preferredDate)) {
    errors.preferredDate = "Please provide a valid date (YYYY-MM-DD).";
  }

  if (source === "home" && !body.consent) {
    errors.consent = "You must accept the terms and conditions.";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  // TODO: send email / WhatsApp notification / save to database
  console.log("[Ardhi Enquiry]", {
    plotId,
    source,
    name,
    phone: normalizedPhone,
    email: email || null,
    preferredDate: preferredDate || null,
    message,
    receivedAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}

