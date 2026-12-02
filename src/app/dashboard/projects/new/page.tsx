import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentSeller } from "@/lib/auth";
import { NewProjectStudio } from "@/components/dashboard/NewProjectStudio";

export const metadata: Metadata = {
  title: "New Land Project | Seller Dashboard",
  description:
    "Create a land project, capture GPS from site photos, subdivide 400 & 800 sqm plots, and configure area budgets.",
};

async function AuthenticatedNewProjectLoader() {
  const seller = await getCurrentSeller();
  if (!seller) {
    redirect("/login");
  }
  return <NewProjectStudio companyName={seller.companyName} />;
}

export default function NewProjectPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-section flex items-center justify-center">
          <div className="rounded-[18px] bg-white px-6 py-4 text-[14px] font-medium text-brand-navy shadow-sm ring-1 ring-black/[0.06]">
            Loading Project Studio…
          </div>
        </div>
      }
    >
      <AuthenticatedNewProjectLoader />
    </Suspense>
  );
}
