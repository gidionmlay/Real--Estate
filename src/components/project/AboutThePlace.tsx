import {
  Building2,
  Cross,
  GraduationCap,
  Plane,
  Signpost,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { project, type ProjectDistanceIcon } from "@/data/project";

const DISTANCE_ICON_MAP: Record<ProjectDistanceIcon, LucideIcon> = {
  Building2,
  Plane,
  Cross,
  GraduationCap,
  Waves,
  Signpost,
};

/**
 * Neighbourhood context and approximate driving distances for the featured project.
 */
export function AboutThePlace() {
  return (
    <div className="rounded-[24px] bg-surface-white p-6 sm:p-8 shadow-sm ring-1 ring-brand-navy/8">
      <h3 className="text-[20px] font-medium tracking-[-0.02em] text-brand-navy">
        About the place
      </h3>

      <div className="mt-3 space-y-3 text-[14px] leading-[1.65] text-ink-slate">
        {project.about.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      <div className="mt-6 border-t border-brand-navy/10 pt-5">
        <h4 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
          Approximate distances
        </h4>

        <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {project.distances.map((item) => {
            const Icon = DISTANCE_ICON_MAP[item.icon];
            return (
              <li
                key={item.label}
                className="flex items-center justify-between gap-3 rounded-[12px] bg-surface-section px-3.5 py-2.5 text-[13px]"
              >
                <span className="flex items-center gap-2 text-ink-slate">
                  <Icon
                    className="h-4 w-4 shrink-0 text-ink-muted"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                <span className="font-semibold text-brand-navy whitespace-nowrap">
                  ~{item.km} km
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
