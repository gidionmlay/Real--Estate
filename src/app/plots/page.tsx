import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { PlotsSection } from "@/components/plots/PlotsSection";
import { getPlots } from "@/data/plots";

export const metadata: Metadata = {
  title: "All Plots in Tanzania — Kelly's Real Estate",
  description:
    "Browse and filter verified residential, commercial, agricultural, beachfront, and industrial land plots across Tanzania.",
};

export default async function PlotsPage() {
  const plots = await getPlots();

  return (
    <div className="min-h-screen bg-surface-section">
      <div className="bg-brand-navy pb-6">
        <Navbar />
      </div>
      <main>
        <PlotsSection
          plots={plots}
          eyebrow="Plots"
          heading="All plots in Tanzania"
          showViewAllButton={false}
        />
      </main>
    </div>
  );
}
