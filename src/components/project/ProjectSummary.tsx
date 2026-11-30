import { ArrowUpRight, Droplets, FileCheck2, MapPin, Maximize2, MessageCircle, Route, Zap } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { BROKERS } from "@/data/brokers";
import { PLOTS } from "@/data/plots";
import { project } from "@/data/project";
import { buildWhatsAppUrl } from "@/lib/contact";
import {
  formatArea,
  formatPlotType,
  formatPriceDetail,
  formatRoadAccess,
  formatTitleDeedShort,
} from "@/lib/format";

/**
 * Right-hand project summary card with pricing, key land facts, and broker CTAs.
 */
export function ProjectSummary() {
  const linkedPlot = PLOTS.find((p) => p.id === project.plotId) ?? PLOTS[0];
  const broker =
    BROKERS.find((b) => b.id === project.brokerId) ?? BROKERS[0];
  const whatsappUrl = buildWhatsAppUrl(broker, {
    ...linkedPlot,
    title: project.name,
    price: project.price,
    listing: project.listing,
  });

  const facts = [
    {
      icon: Maximize2,
      label: "Plot size",
      value: formatArea(project.sizeSqm, project.type),
    },
    {
      icon: FileCheck2,
      label: "Title deed",
      value: formatTitleDeedShort(project.titleDeed),
    },
    {
      icon: Route,
      label: "Road access",
      value: formatRoadAccess(project.roadAccess),
    },
    {
      icon: Droplets,
      label: "Water",
      value: project.water,
    },
    {
      icon: Zap,
      label: "Electricity",
      value: project.electricity,
    },
  ];

  return (
    <aside
      aria-label="Project summary"
      className="h-full rounded-[24px] bg-surface-white p-6 sm:p-8 shadow-sm ring-1 ring-brand-navy/8"
    >
      <div className="grid h-full grid-cols-1 gap-6 md:grid-cols-2 md:items-start md:gap-8 lg:flex lg:flex-col lg:justify-between lg:gap-0">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="type">{formatPlotType(project.type)}</Badge>
            <Badge variant="status" className="ring-1 ring-brand-navy/12">
              {project.listing.toUpperCase()}
            </Badge>
          </div>

          <h3 className="mt-4 text-[24px] sm:text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-brand-navy">
            {project.name}
          </h3>

          <p className="mt-2 inline-flex items-center gap-1.5 text-[14px] text-ink-slate">
            <MapPin className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <span>{project.location}</span>
          </p>

          <div className="mt-6 border-t border-brand-navy/10 pt-5">
            <span className="block text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
              Guide price
            </span>
            <p className="mt-1 text-[28px] sm:text-[32px] font-semibold leading-tight tracking-[-0.02em] text-brand-navy">
              {formatPriceDetail(project.price, project.listing)}
            </p>
          </div>

          <div className="mt-6 hidden md:flex lg:hidden flex-col gap-3">
            <Button
              variant="dark"
              href={`/plots/${project.plotId}`}
              className="flex-1 gap-2 px-5 py-3 text-[14px]"
            >
              <span>View plot details</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Button
              variant="light"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 gap-2 px-5 py-3 text-[14px] ring-1 ring-brand-navy/15 hover:bg-surface-section focus-visible:outline-brand-navy"
            >
              <MessageCircle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>WhatsApp broker</span>
            </Button>
          </div>
        </div>

        <dl className="divide-y divide-brand-navy/8 border-y border-brand-navy/10 lg:mt-6 lg:w-full">
          {facts.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4 py-3 text-[14px]"
            >
              <dt className="flex items-center gap-2 text-ink-slate">
                <Icon className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <span>{label}</span>
              </dt>
              <dd className="font-medium text-brand-navy text-right">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col gap-3 sm:flex-row md:hidden lg:mt-7 lg:flex lg:w-full lg:flex-col xl:flex-row">
          <Button
            variant="dark"
            href={`/plots/${project.plotId}`}
            className="flex-1 gap-2 px-5 py-3 text-[14px]"
          >
            <span>View plot details</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>

          <Button
            variant="light"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 gap-2 px-5 py-3 text-[14px] ring-1 ring-brand-navy/15 hover:bg-surface-section focus-visible:outline-brand-navy"
          >
            <MessageCircle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>WhatsApp broker</span>
          </Button>
        </div>
      </div>
    </aside>
  );
}
