import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentSeller } from "@/lib/auth";
import { getSellerProjects, getSellerQuotes } from "@/lib/projects";
import { SellerDashboardClient } from "@/components/dashboard/SellerDashboardClient";

export const metadata: Metadata = {
  title: "Seller Dashboard | Kelly's Real Estate",
  description:
    "Manage your surveyed land projects, plot availability, area budgets, and incoming buyer quotes.",
};

async function DashboardDataLoader() {
  const seller = await getCurrentSeller();
  if (!seller) {
    redirect("/login");
  }

  const [projects, quotes] = await Promise.all([
    getSellerProjects(seller.id),
    getSellerQuotes(seller.id),
  ]);

  return (
    <SellerDashboardClient
      seller={seller}
      initialProjects={projects}
      initialQuotes={quotes}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-section flex items-center justify-center">
          <div className="rounded-[18px] bg-white px-6 py-4 text-[14px] font-medium text-brand-navy shadow-sm ring-1 ring-black/[0.06]">
            Loading Seller Dashboard…
          </div>
        </div>
      }
    >
      <DashboardDataLoader />
    </Suspense>
  );
}
