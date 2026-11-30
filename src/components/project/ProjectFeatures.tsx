import {
  Droplets,
  Fence,
  Mountain,
  Route,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { project, type ProjectFeatureIcon } from "@/data/project";

const FEATURE_ICON_MAP: Record<ProjectFeatureIcon, LucideIcon> = {
  Droplets,
  Zap,
  Route,
  Fence,
  Mountain,
  ShieldCheck,
};

/**
 * Icon grid highlighting the key infrastructure and site features of the featured project.
 */
export function ProjectFeatures() {
  return (
    <div className="rounded-[24px] bg-surface-white p-6 sm:p-8 shadow-sm ring-1 ring-brand-navy/8">
      <h3 className="text-[20px] font-medium tracking-[-0.02em] text-brand-navy">
        Plot features
      </h3>
      <p className="mt-1 text-[14px] text-ink-muted">
        Key utilities, access, and site readiness highlights.
      </p>

      <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {project.features.map((item) => {
          const Icon = FEATURE_ICON_MAP[item.icon];
          return (
            <li
              key={item.label}
              className="flex items-center gap-3 rounded-[14px] bg-surface-section px-4 py-3.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-surface-white text-brand-navy shadow-xs">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[14px] font-medium text-brand-navy">
                {item.label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
