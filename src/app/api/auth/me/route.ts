import { NextResponse } from "next/server";
import { getCurrentSeller } from "@/lib/auth";

export async function GET() {
  const seller = await getCurrentSeller();
  return NextResponse.json({ ok: true, seller });
}
