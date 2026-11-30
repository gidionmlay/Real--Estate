import { Hero } from "@/components/home/Hero";
import { PlotsSection } from "@/components/plots/PlotsSection";
import { DiscoverSection } from "@/components/about/DiscoverSection";
import { ProjectSection } from "@/components/project/ProjectSection";
import { ShowreelSection } from "@/components/showreel/ShowreelSection";
import { AreasSection } from "@/components/areas/AreasSection";
import { getPlots } from "@/data/plots";

export default async function HomePage() {
  const plots = await getPlots();

  return (
    <main>
      <Hero />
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
    </main>
  );
}
