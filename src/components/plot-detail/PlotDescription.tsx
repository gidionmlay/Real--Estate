"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

type PlotDescriptionProps = {
  description: string;
};

export function PlotDescription({ description }: PlotDescriptionProps) {
  const [expanded, setExpanded] = useState(false);

  const paragraphs = description
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const isLong = description.length > 360 || paragraphs.length > 1;

  return (
    <section aria-labelledby="description-heading" className="py-8">
      <h2
        id="description-heading"
        className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted"
      >
        Description
      </h2>

      <div
        id="plot-description-body"
        className={`mt-4 space-y-4 text-[15.5px] leading-[1.7] text-ink-slate ${
          isLong && !expanded ? "max-h-[10.2em] overflow-hidden" : ""
        }`}
      >
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-controls="plot-description-body"
          className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-navy transition-opacity hover:opacity-75 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy rounded-xs"
        >
          {expanded ? (
            <>
              <span>Show less</span>
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </>
          ) : (
            <>
              <span>Read more</span>
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      )}
    </section>
  );
}

