import { NextResponse } from "next/server";
import { getPublishedProjects } from "@/lib/projects";
import { formatMoneyCompact } from "@/lib/quoteMath";

/**
 * Meta WhatsApp Business Cloud API Webhook
 * - GET: Handles webhook verification challenge (`hub.verify_token` & `hub.challenge`)
 * - POST: Processes incoming buyer WhatsApp messages and optionally replies via Graph API
 *         when WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID are set in .env.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken =
    process.env.WHATSAPP_VERIFY_TOKEN || "kellys-whatsapp-verify-2026";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new Response(challenge, { status: 200 });
  }

  return NextResponse.json(
    { ok: false, error: "Webhook verification failed." },
    { status: 403 }
  );
}

export async function POST(request: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Extract incoming WhatsApp text message if present
  const entries = Array.isArray(payload.entry) ? payload.entry : [];
  const firstChange = (
    entries[0] as {
      changes?: Array<{
        value?: {
          messages?: Array<{ from?: string; text?: { body?: string } }>;
        };
      }>;
    }
  )?.changes?.[0]?.value;

  const incomingMsg = firstChange?.messages?.[0];
  const fromPhone = incomingMsg?.from;
  const textBody = incomingMsg?.text?.body?.trim() ?? "";

  if (fromPhone && textBody) {
    const projects = await getPublishedProjects();
    const topLines = projects.slice(0, 3).map((p) => {
      const avail = p.plots.filter((pl) => pl.status === "available").length;
      const startPrice =
        (p.allowedPlotSizes[0] ?? 400) * p.pricePerSqm;
      return `• *${p.name}* (${p.area}, ${p.region}) — ${avail} plots (${p.allowedPlotSizes.join("/")} m²) from ${formatMoneyCompact(startPrice, p.currency)}`;
    });

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
    const replyText = [
      "Welcome to *Kelly's Real Estate*! Here are our top surveyed estate projects:",
      ...topLines,
      `Explore interactive 2D/3D views & instant quotes: ${siteUrl}/projects`,
    ].join("\n");

    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (accessToken && phoneNumberId) {
      await fetch(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: fromPhone,
            type: "text",
            text: { body: replyText },
          }),
        }
      ).catch(() => null);
    }
  }

  return NextResponse.json({ ok: true });
}
