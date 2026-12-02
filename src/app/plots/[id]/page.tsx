import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Breadcrumbs } from "@/components/plot-detail/Breadcrumbs";
import { BrokerCard } from "@/components/plot-detail/BrokerCard";
import { ContactCard } from "@/components/plot-detail/ContactCard";
import { EnquiryForm } from "@/components/plot-detail/EnquiryForm";
import { MobileContactBar } from "@/components/plot-detail/MobileContactBar";
import { PlotDescription } from "@/components/plot-detail/PlotDescription";
import { PlotFacts } from "@/components/plot-detail/PlotFacts";
import { PlotFeatures } from "@/components/plot-detail/PlotFeatures";
import { PlotGallery } from "@/components/plot-detail/PlotGallery";
import { PlotHeader } from "@/components/plot-detail/PlotHeader";
import { PlotMap } from "@/components/plot-detail/PlotMap";
import { PlotArchitectureStudio } from "@/components/visualizer/PlotArchitectureStudio";
import { SectionReveal } from "@/components/plot-detail/SectionReveal";
import { SimilarPlots } from "@/components/plot-detail/SimilarPlots";
import { BROKERS, getBrokerById } from "@/data/brokers";
import { getPlotById, getPlots, PLOTS } from "@/data/plots";
import { getSimilarPlots } from "@/lib/similarPlots";

function truncateDescription(text: string, maxLength = 155): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

export function generateStaticParams() {
  return PLOTS.map((plot) => ({ id: plot.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const plot = await getPlotById(id);

  if (!plot) {
    return {
      title: "Plot not found | Ardhi",
      description: "The requested land plot listing could not be found.",
    };
  }

  const description = truncateDescription(plot.description, 155);
  const primaryImage = plot.gallery[0] ?? plot.image;

  return {
    title: `${plot.title} | Ardhi`,
    description,
    openGraph: {
      title: `${plot.title} | Ardhi`,
      description,
      type: "website",
      images: primaryImage
        ? [
            {
              url: primaryImage,
              alt: `${plot.title} in ${plot.area}, ${plot.region}`,
            },
          ]
        : undefined,
    },
  };
}

export default async function PlotDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [plot, allPlots] = await Promise.all([getPlotById(id), getPlots()]);

  if (!plot) {
    notFound();
  }

  const broker = (await getBrokerById(plot.brokerId)) ?? BROKERS[0];
  const similarPlots = getSimilarPlots(plot, allPlots, 3);
  const galleryImages =
    plot.gallery.length > 0 ? plot.gallery : [plot.image];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: plot.title,
    description: truncateDescription(plot.description, 300),
    datePosted: plot.createdAt,
    image: galleryImages,
    offers: {
      "@type": "Offer",
      price: plot.price,
      priceCurrency: "TZS",
      availability: "https://schema.org/InStock",
      businessFunction:
        plot.listing === "sale"
          ? "http://purl.org/goodrelations/v1#Sell"
          : "http://purl.org/goodrelations/v1#LeaseOut",
    },
    contentLocation: {
      "@type": "Place",
      name: `${plot.area}, ${plot.region}, Tanzania`,
      geo: {
        "@type": "GeoCoordinates",
        latitude: plot.lat,
        longitude: plot.lng,
      },
    },
  };

  return (
    <div className="min-h-screen bg-surface-section">
      {/* Structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Smart sticky / hide-on-scroll-down navbar */}
      <Navbar />

      <main className="mx-auto w-full max-w-[var(--spacing-container-max)] px-5 sm:px-6 pt-8 pb-28 md:px-10 lg:pb-20">
        {/* 1. Breadcrumbs */}
        <Breadcrumbs region={plot.region} title={plot.title} />

        {/* 2. Full-width gallery with lightbox */}
        <PlotGallery
          images={galleryImages}
          title={plot.title}
          area={plot.area}
          region={plot.region}
        />

        {/* 3. Two-column body (65% left / 35% right, 32px gap on desktop) */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,65%)_minmax(0,35%)] lg:items-start">
          {/* Left column */}
          <div className="divide-y divide-black/[0.08]">
            <PlotHeader plot={plot} />

            <SectionReveal>
              <PlotFacts plot={plot} />
            </SectionReveal>

            <SectionReveal>
              <PlotDescription description={plot.description} />
            </SectionReveal>

            {plot.features.length > 0 && (
              <SectionReveal>
                <PlotFeatures features={plot.features} />
              </SectionReveal>
            )}

            <SectionReveal className="py-8">
              <PlotArchitectureStudio
                plotLabel={`${plot.area}, ${plot.region}`}
                initialSizeSqm={plot.sizeSqm}
                plotType={plot.type}
              />
            </SectionReveal>

            <SectionReveal>
              <PlotMap
                lat={plot.lat}
                lng={plot.lng}
                area={plot.area}
                region={plot.region}
                sizeSqm={plot.sizeSqm}
              />
            </SectionReveal>

            <SectionReveal>
              <BrokerCard broker={broker} plot={plot} />
            </SectionReveal>

            {/* Mobile-only site visit form so <1024px visitors can also submit an enquiry */}
            <SectionReveal className="py-8 lg:hidden">
              <section aria-labelledby="mobile-enquiry-heading">
                <h2
                  id="mobile-enquiry-heading"
                  className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted"
                >
                  Book a site visit
                </h2>
                <div className="mt-4 rounded-[20px] border border-black/[0.06] bg-surface-white p-5">
                  <p className="mb-4 text-[13.5px] text-ink-muted">
                    Send a note to {broker.name} to arrange an in-person
                    inspection.
                  </p>
                  <EnquiryForm plotId={plot.id} brokerName={broker.name} />
                </div>
              </section>
            </SectionReveal>
          </div>

          {/* Right column: sticky ContactCard (desktop >=1024px) */}
          <div className="hidden lg:block">
            <ContactCard plot={plot} broker={broker} />
          </div>
        </div>

        {/* 4. Similar plots (hidden automatically if < 2) */}
        <SectionReveal>
          <SimilarPlots plots={similarPlots} />
        </SectionReveal>
      </main>

      {/* Fixed bottom contact bar on mobile (<1024px) */}
      <MobileContactBar plot={plot} broker={broker} />
    </div>
  );
}
