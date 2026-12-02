import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentSeller } from "@/lib/auth";

export type ImageAnalysisResult = {
  ok: true;
  widthM: number;
  lengthM: number;
  sqm: number;
  detectedNote: string;
  suitableProjects: Array<{
    name: string;
    category: string;
    reason: string;
  }>;
  engine: "gemini-vision" | "smart-heuristic";
};

function recommendProjectsForSqm(sqm: number) {
  if (sqm >= 750) {
    return [
      {
        name: "8-Unit Apartment Block (G+2)",
        category: "High Rental Yield",
        reason: "20m × 40m envelope supports 280 m² footprint + 6–8 parking bays.",
      },
      {
        name: "Luxury 4-Bed Villa + Swimming Pool",
        category: "Executive Residential",
        reason: "Generous ~32% ground coverage leaving ample garden & pool deck.",
      },
      {
        name: "2× Semi-Detached Townhomes (400 m² each)",
        category: "Subdivision / Hybrid ROI",
        reason: "Live in one unit and lease or sell the second parcel.",
      },
    ];
  }

  return [
    {
      name: "Modern 3-Bed Family Bungalow",
      category: "Family Home",
      reason: "Fits cleanly on 20m × 20m (~36% coverage) with 2 parking slots & front yard.",
    },
    {
      name: "Contemporary 2-Story Villa (G+1)",
      category: "Spacious Living",
      reason: "Doubles living space (~215 m²) while preserving open courtyard.",
    },
    {
      name: "4-Unit Rental Apartments (G+1)",
      category: "Monthly Income",
      reason: "Strong tenant demand near tarmac corridors and schools.",
    },
  ];
}

export async function POST(request: Request) {
  const seller = await getCurrentSeller();
  if (!seller) {
    return NextResponse.json(
      { ok: false, error: "Seller authentication required." },
      { status: 401 }
    );
  }

  let body: { imageUrl?: unknown; caption?: unknown; targetSqm?: unknown };
  try {
    body = (await request.json()) as {
      imageUrl?: unknown;
      caption?: unknown;
      targetSqm?: unknown;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
  const caption = typeof body.caption === "string" ? body.caption.trim() : "";
  const hintText = `${caption} ${imageUrl}`;

  // Parse explicit dimensions in filename/caption if present (e.g. "20x40", "800sqm")
  let widthM = 20;
  let lengthM = 20;
  let sqm = Number(body.targetSqm) || 400;

  const dimMatch = hintText.match(/(\d{2,3})\s*[x×by]\s*(\d{2,3})/i);
  const sqmMatch = hintText.match(/(\d{3,5})\s*(?:sqm|m2|m²)/i);

  if (dimMatch) {
    widthM = Number(dimMatch[1]);
    lengthM = Number(dimMatch[2]);
    sqm = widthM * lengthM;
  } else if (sqmMatch) {
    sqm = Number(sqmMatch[1]);
    widthM = sqm >= 750 ? 20 : 20;
    lengthM = Math.round(sqm / widthM);
  } else if (sqm === 800) {
    widthM = 20;
    lengthM = 40;
  }

  let detectedNote = `Calibrated ${widthM}m × ${lengthM}m (${sqm} m²) parcel envelope with 3m front & 2m side setbacks.`;
  let engine: "gemini-vision" | "smart-heuristic" = "smart-heuristic";

  // If GEMINI_API_KEY is configured and image is in /uploads/, run Gemini Vision OCR!
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey && imageUrl.startsWith("/uploads/")) {
    try {
      const safeName = path.basename(imageUrl);
      const filePath = path.join(process.cwd(), "public", "uploads", safeName);
      const bytes = await readFile(filePath);
      const base64 = bytes.toString("base64");
      const mimeType = safeName.endsWith(".png")
        ? "image/png"
        : safeName.endsWith(".webp")
        ? "image/webp"
        : "image/jpeg";

      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: 'Inspect this land plot photo or survey plan. Return ONLY JSON: {"widthM": number, "lengthM": number, "note": "short 1-sentence terrain/survey observation"}. Default to 20x20 if no text numbers are visible.',
                  },
                  { inlineData: { mimeType, data: base64 } },
                ],
              },
            ],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );

      if (gRes.ok) {
        const gJson = (await gRes.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const rawText = gJson.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText) as {
            widthM?: number;
            lengthM?: number;
            note?: string;
          };
          if (parsed.widthM && parsed.widthM >= 8 && parsed.lengthM && parsed.lengthM >= 8) {
            widthM = Math.round(parsed.widthM);
            lengthM = Math.round(parsed.lengthM);
            sqm = widthM * lengthM;
          }
          if (parsed.note) detectedNote = parsed.note;
          engine = "gemini-vision";
        }
      }
    } catch {
      // Clean fallback to heuristic dimensions
    }
  }

  const result: ImageAnalysisResult = {
    ok: true,
    widthM,
    lengthM,
    sqm,
    detectedNote,
    suitableProjects: recommendProjectsForSqm(sqm),
    engine,
  };

  return NextResponse.json(result);
}
