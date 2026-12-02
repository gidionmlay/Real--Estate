import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Calculator, Camera, Layers, MapPin, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { getCurrentSeller } from "@/lib/auth";

async function SellerPortalRedirectCheck() {
  const seller = await getCurrentSeller();
  if (seller) {
    redirect("/dashboard");
  }
  return null;
}

export default function ListPlotsPage() {
  return (
    <div className="min-h-screen bg-brand-navy text-hero-text flex flex-col">
      <Navbar />
      <Suspense fallback={null}>
        <SellerPortalRedirectCheck />
      </Suspense>

      <main className="flex-1 mx-auto flex w-full max-w-[var(--spacing-container-max)] flex-col justify-center px-6 py-14 md:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Seller &amp; Estate Developer Studio
            </span>
            <h1 className="mt-5 font-serif text-[42px] sm:text-[56px] leading-[1.04] tracking-[-0.02em] text-white">
              List land projects, plot sizes &amp; area budgets in minutes.
            </h1>
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/75">
              Publish surveyed projects like <strong className="text-white">Kiseriani 2Km Project</strong>,
              upload site photos with automatic GPS extraction, subdivide into 400 sqm or 800 sqm parcels,
              and let buyers generate live quotes straight to your WhatsApp.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-[12px] bg-surface-white px-6 py-3.5 text-[15px] font-semibold text-brand-navy shadow-md transition-transform hover:scale-[1.01]"
              >
                Seller Sign In
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-[12px] border border-white/25 bg-white/10 px-6 py-3.5 text-[15px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
              >
                Create Seller Account
              </Link>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-[14px] font-medium text-white/80 underline underline-offset-4 hover:text-white"
              >
                Preview buyer project view
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: Camera,
                title: "Smart Photo GPS",
                desc: "Auto-reads EXIF coordinates from site photos and pairs them with your project location.",
              },
              {
                icon: Layers,
                title: "400 / 800 sqm Plotter",
                desc: "Define allowed plot dimensions and generate numbered estate parcels with live availability.",
              },
              {
                icon: Calculator,
                title: "Area Budget Engine",
                desc: "Set price/sqm, installment plans, and build-cost tiers so buyers get instant quotes.",
              },
              {
                icon: MapPin,
                title: "Project Leads Inbox",
                desc: "Track every quote request and jump directly to WhatsApp with the buyer's full brief.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-[20px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm"
              >
                <item.icon className="h-5 w-5 text-amber-300" />
                <h2 className="mt-3 text-[15px] font-semibold text-white">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/70">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
