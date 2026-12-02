import { NextResponse } from "next/server";
import { PLOTS } from "@/data/plots";
import { getPublishedProjects } from "@/lib/projects";
import { formatMoneyCompact } from "@/lib/quoteMath";
import { formatPriceCompact } from "@/lib/format";

export type AgentRecommendationItem = {
  kind: "project" | "plot";
  id: string;
  title: string;
  location: string;
  sizeLabel: string;
  priceLabel: string;
  href: string;
  highlight: string;
};

export type AgentActionPayload = {
  type: "apply_plot_filters" | "open_project" | "open_plot";
  label: string;
  href: string;
};

export type AgentReplyResponse = {
  ok: true;
  reply: string;
  recommendations: AgentRecommendationItem[];
  actions: AgentActionPayload[];
  whatsappUrl: string;
  engine: "gemini" | "smart-local";
};

function parseBudgetMaxTzs(q: string): number | null {
  // Match patterns like "50m", "50 million", "90M", "3.5m"
  const mMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:m|mil|million|milioni)\b/i);
  if (mMatch) {
    return Math.round(Number(mMatch[1]) * 1_000_000);
  }
  const rawMatch = q.match(/\b(\d{7,10})\b/);
  if (rawMatch) {
    return Number(rawMatch[1]);
  }
  return null;
}

function parseTargetSqm(q: string): number | null {
  const sqmMatch = q.match(/(\d{3,5})\s*(?:sqm|m2|m²|square\s*met(?:er|re)s?)/i);
  if (sqmMatch) return Number(sqmMatch[1]);
  if (/\b400\b/.test(q)) return 400;
  if (/\b600\b/.test(q)) return 600;
  if (/\b800\b/.test(q)) return 800;
  if (/\b1200\b/.test(q)) return 1200;
  return null;
}

export async function POST(request: Request) {
  let body: { message?: unknown; history?: unknown };
  try {
    body = (await request.json()) as { message?: unknown; history?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const rawMessage =
    typeof body.message === "string" ? body.message.trim() : "";
  if (!rawMessage) {
    return NextResponse.json(
      { ok: false, error: "Message is required." },
      { status: 400 }
    );
  }

  const q = rawMessage.toLowerCase();
  const projects = await getPublishedProjects();

  // Extract structured intent from user's natural language (English + Swahili)
  const isSwahili =
    /\b(nionyeshe|nataka|kiwanja|viwanja|bei|kukodisha|kununua|nyumba|mradi|wapi)\b/i.test(
      q
    );
  const wantsRent = /\b(rent|lease|kukodisha|pango|monthly)\b/i.test(q);
  const wantsSale = /\b(buy|sale|purchase|kununua|uzwa)\b/i.test(q);
  const maxBudget = parseBudgetMaxTzs(q);
  const targetSqm = parseTargetSqm(q);

  const matchedRegion = [
    "Arusha",
    "Dar es Salaam",
    "Zanzibar",
    "Dodoma",
    "Kilimanjaro",
    "Mwanza",
    "Pwani",
    "Mbeya",
    "Morogoro",
  ].find((r) => q.includes(r.toLowerCase()) || (r === "Dar es Salaam" && /\bdar\b/i.test(q)));

  const wantsBeach = /\b(beach|ocean|coast|bahari|nungwi|kigamboni)\b/i.test(q);
  const wantsTarmac = /\b(tarmac|lami|main road|barabara|highway)\b/i.test(q);
  const wantsBuildAdvice =
    /\b(build|house|villa|apartment|bungalow|fit|suitable|design|3d|jenga|nyumba|ramani)\b/i.test(
      q
    );

  // Score Estate Projects
  const scoredProjects = projects
    .map((prj) => {
      let score = 10;
      const availPlots = prj.plots.filter((p) => p.status === "available");
      if (availPlots.length > 0) score += 5;
      if (
        matchedRegion &&
        prj.region.toLowerCase() === matchedRegion.toLowerCase()
      ) {
        score += 25;
      }
      if (q.includes(prj.area.toLowerCase()) || q.includes(prj.name.toLowerCase())) {
        score += 35;
      }
      if (targetSqm && prj.allowedPlotSizes.some((s) => Math.abs(s - targetSqm) <= 150)) {
        score += 22;
      }
      const minPlotPrice =
        availPlots.length > 0
          ? Math.min(...availPlots.map((p) => p.price))
          : (prj.allowedPlotSizes[0] ?? 400) * prj.pricePerSqm;
      if (maxBudget && minPlotPrice <= maxBudget) {
        score += 18;
      }
      if (wantsBeach && prj.features.includes("near-beach")) score += 18;
      return { prj, score, minPlotPrice, availCount: availPlots.length };
    })
    .sort((a, b) => b.score - a.score);

  // Score Individual Plots
  const scoredPlots = PLOTS.filter((pl) => {
    if (wantsRent && pl.listing !== "rent") return false;
    if (wantsSale && pl.listing !== "sale") return false;
    if (matchedRegion && pl.region.toLowerCase() !== matchedRegion.toLowerCase()) {
      return false;
    }
    if (maxBudget && pl.price > maxBudget * 1.15) return false;
    return true;
  })
    .map((pl) => {
      let score = 8;
      if (targetSqm) {
        const diff = Math.abs(pl.sizeSqm - targetSqm);
        if (diff <= 250) score += 22;
        else if (diff <= 600) score += 10;
      }
      if (wantsBeach && (pl.type === "beachfront" || pl.features.includes("near-beach"))) {
        score += 24;
      }
      if (wantsTarmac && pl.roadAccess === "tarmac") score += 15;
      if (pl.titleDeed === "title-deed") score += 6;
      if (q.includes(pl.area.toLowerCase())) score += 30;
      return { pl, score };
    })
    .sort((a, b) => b.score - a.score);

  const recommendations: AgentRecommendationItem[] = [];

  for (const item of scoredProjects.slice(0, 2)) {
    recommendations.push({
      kind: "project",
      id: item.prj.id,
      title: item.prj.name,
      location: `${item.prj.area}, ${item.prj.region} (${item.prj.distanceToMainRoadKm} km to road)`,
      sizeLabel: item.prj.allowedPlotSizes.map((s) => `${s} m²`).join(" / "),
      priceLabel: `From ${formatMoneyCompact(item.minPlotPrice, item.prj.currency)}`,
      href: `/projects/${item.prj.slug}`,
      highlight: `${item.availCount} plots available · ${item.prj.installmentMonths} mo installments + 2D/3D Studio`,
    });
  }

  for (const item of scoredPlots.slice(0, 3)) {
    recommendations.push({
      kind: "plot",
      id: item.pl.id,
      title: item.pl.title,
      location: `${item.pl.area}, ${item.pl.region}`,
      sizeLabel: `${item.pl.sizeSqm.toLocaleString()} m²`,
      priceLabel: formatPriceCompact(item.pl.price, item.pl.listing),
      href: `/plots/${item.pl.id}`,
      highlight: `${item.pl.roadAccess} road · ${item.pl.titleDeed.replace("-", " ")}`,
    });
  }

  // Build Agentic UI navigation actions
  const actions: AgentActionPayload[] = [];
  const filterParams = new URLSearchParams();
  if (matchedRegion) filterParams.set("region", matchedRegion);
  if (wantsRent) filterParams.set("listing", "rent");
  else if (wantsSale) filterParams.set("listing", "sale");
  if (maxBudget) filterParams.set("maxPrice", String(maxBudget));
  if (targetSqm) {
    filterParams.set("minSize", String(Math.max(200, targetSqm - 200)));
    filterParams.set("maxSize", String(targetSqm + 450));
  }
  if (wantsTarmac) filterParams.set("features", "tarmac");
  else if (wantsBeach) filterParams.set("features", "near-beach");

  if ([...filterParams.keys()].length > 0) {
    actions.push({
      type: "apply_plot_filters",
      label: "Apply Filters on Plots Map & Grid",
      href: `/plots?${filterParams.toString()}`,
    });
  }

  if (scoredProjects[0]) {
    actions.push({
      type: "open_project",
      label: `Open ${scoredProjects[0].prj.name} in 3D & Quote`,
      href: `/projects/${scoredProjects[0].prj.slug}`,
    });
  }

  // Construct intelligent advisory reply (uses Gemini API if GEMINI_API_KEY is set!)
  let reply = "";
  let engine: "gemini" | "smart-local" = "smart-local";

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const contextSummary = recommendations
        .map(
          (r, i) =>
            `${i + 1}. [${r.kind.toUpperCase()}] ${r.title} (${r.location}) — ${r.sizeLabel} — ${r.priceLabel} (${r.highlight})`
        )
        .join("\n");

      const systemPrompt = `You are Kelly's Real Estate AI Land & Architecture Advisor for Tanzania & East Africa.
Reply concisely (3-5 short sentences max) in ${isSwahili ? "Swahili" : "English"}.
Help the buyer compare suitable plots/projects, explain what architecture fits on their target sqm (e.g. 400 sqm fits a 3-Bed Bungalow, 2-Story Villa, or 4-Unit Rentals; 800 sqm fits an 8-Unit Apartment Block G+2 or Villa + Pool), and invite them to open the 2D/3D Studio or send the shortlist to WhatsApp.
Top live matches from our database:
${contextSummary}`;

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemPrompt}\n\nBuyer request: ${rawMessage}` }],
              },
            ],
            generationConfig: { temperature: 0.4, maxOutputTokens: 280 },
          }),
        }
      );

      if (geminiRes.ok) {
        const gData = (await geminiRes.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const text = gData.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          reply = text;
          engine = "gemini";
        }
      }
    } catch {
      // Fall back cleanly to smart-local reasoning below
    }
  }

  if (!reply) {
    if (isSwahili) {
      reply = `Nimechambua miradi na viwanja vyetu kulingana na hitaji lako${
        matchedRegion ? ` maeneo ya ${matchedRegion}` : ""
      }${targetSqm ? ` (~${targetSqm} m²)` : ""}. Kwa kiwanja cha 400 m² unaweza kujenga Bungalow ya vyumba 3, Villa ya ghorofa moja (G+1), au vyumba 4 vya kupangisha; kwa 800 m² unaweza kujenga Apartment 8 (G+2). Bonyeza mradi hapa chini kuona ramani ya satelaiti na 3D au tuma uchaguzi huu moja kwa moja WhatsApp!`;
    } else if (wantsBuildAdvice || targetSqm) {
      const sqmNote =
        targetSqm && targetSqm >= 750
          ? `On ${targetSqm} m² (typically 20m × 40m), you can comfortably build an 8-Unit Apartment Block (G+2), Dual Townhomes, or a Luxury 4-Bed Villa + Swimming Pool within standard setbacks.`
          : `On ${targetSqm ?? 400} m² (typically 20m × 20m), a Modern 3-Bed Bungalow (~36% coverage), Contemporary 2-Story Villa (G+1), or 4-Unit Rental Apartments fit cleanly inside setbacks with 2–4 parking bays.`;
      reply = `${sqmNote} I've matched our top surveyed estate projects and individual plots below—tap any card to resize the house live in 3D or send this shortlist straight to WhatsApp.`;
    } else {
      reply = `I sorted our verified estate projects and plots${
        matchedRegion ? ` in ${matchedRegion}` : ""
      }${maxBudget ? ` within ~TZS ${(maxBudget / 1_000_000).toFixed(0)}M` : ""}${
        wantsRent ? " available for lease" : ""
      }. You can apply these exact filters to the interactive map & grid, preview any parcel in realistic 2D/3D, or continue directly with an advisor on WhatsApp.`;
    }
  }

  const waSummaryLines = [
    `Hello Kelly's Real Estate! I used the AI Land Advisor regarding: "${rawMessage}"`,
    ...recommendations
      .slice(0, 3)
      .map((r) => `• ${r.title} (${r.sizeLabel} · ${r.priceLabel})`),
    "Please share availability and site-visit options.",
  ];
  const whatsappUrl = `https://wa.me/255754123456?text=${encodeURIComponent(
    waSummaryLines.join("\n")
  )}`;

  const response: AgentReplyResponse = {
    ok: true,
    reply,
    recommendations: recommendations.slice(0, 4),
    actions,
    whatsappUrl,
    engine,
  };

  return NextResponse.json(response);
}
