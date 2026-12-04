import { Suspense } from "react";
import { Hero } from "@/components/home/Hero";
import { FeaturedProjectsStrip } from "@/components/home/FeaturedProjectsStrip";
import { PlotsSection } from "@/components/plots/PlotsSection";
import { DiscoverSection } from "@/components/about/DiscoverSection";
import { ProjectSection } from "@/components/project/ProjectSection";
import { ShowreelSection } from "@/components/showreel/ShowreelSection";
import { AreasSection } from "@/components/areas/AreasSection";
import { FaqSection } from "@/components/faq/FaqSection";
import { EnquirySection } from "@/components/enquiry/EnquirySection";
import { getPlots } from "@/data/plots";

export default async function HomePage() {
  const plots = await getPlots();

  return (
    <main>
      <Hero />
      <Suspense fallback={null}>
        <FeaturedProjectsStrip />
      </Suspense>
      <PlotsSection
        plots={plots}
        heading="Featured plots in Tanzania"
        maxItems={9}
        showViewAllButton
      />
      <DiscoverSection />
      <ProjectSection />
      <ShowreelSection />
      <AreasSection plots={plots} />
      {/* TODO: Reviews and Brokers sections go here, between Areas and FAQ */}
      <FaqSection />
      <EnquirySection />
    </main>
  );
}
