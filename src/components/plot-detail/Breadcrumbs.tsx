import Link from "next/link";
import { ChevronRight } from "lucide-react";

type BreadcrumbsProps = {
  region: string;
  title: string;
};

export function Breadcrumbs({ region, title }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-ink-muted">
        <li className="inline-flex items-center gap-1.5">
          <Link
            href="/"
            className="transition-colors hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy rounded-xs"
          >
            Home
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-ink-muted/60"
            aria-hidden="true"
          />
        </li>
        <li className="inline-flex items-center gap-1.5">
          <Link
            href="/plots"
            className="transition-colors hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy rounded-xs"
          >
            Plots
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-ink-muted/60"
            aria-hidden="true"
          />
        </li>
        <li className="inline-flex items-center gap-1.5">
          <Link
            href={`/plots?region=${encodeURIComponent(region)}`}
            className="transition-colors hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy rounded-xs"
          >
            {region}
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-ink-muted/60"
            aria-hidden="true"
          />
        </li>
        <li
          aria-current="page"
          className="min-w-0 truncate font-medium text-brand-navy/85 max-w-[260px] sm:max-w-[420px]"
        >
          {title}
        </li>
      </ol>
    </nav>
  );
}

