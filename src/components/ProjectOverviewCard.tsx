import React from "react";
import { MapPin, CheckCircle2 } from "lucide-react";

interface ProjectOverviewCardProps {
  projectName: string;
  location: string;
  description: string;
  specs?: string[];
}

const DEFAULT_SPECS = [
  "Turnkey Execution",
  "45-Day Handover",
  "10-Year Structural Warranty",
  "Bespoke Millwork",
];

/**
 * Compact editorial project overview card rendered above project photo grids
 * to present location context, turnkey material specs, and architectural copy.
 */
export default function ProjectOverviewCard({
  projectName,
  location,
  description,
  specs = DEFAULT_SPECS,
}: ProjectOverviewCardProps) {
  return (
    <div className="max-w-5xl mx-auto relative z-10 mb-12 sm:mb-14 bg-[#FAFAFA] border border-black/[0.06] rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-black/[0.06]">
        <div className="inline-flex items-center gap-2 text-[#C19B6C]">
          <MapPin className="w-4 h-4 shrink-0" />
          <span className="text-[11px] font-mono uppercase tracking-[0.22em] font-semibold">
            {location}
          </span>
        </div>
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#1A1A1A]/50">
          {projectName} · Architectural Case Study
        </span>
      </div>

      <p className="mt-5 font-sans text-sm sm:text-[15px] text-[#1A1A1A]/80 leading-relaxed">
        {description}
      </p>

      <div className="mt-6 pt-5 border-t border-black/[0.06] flex flex-wrap items-center gap-2.5">
        {specs.map((spec) => (
          <span
            key={spec}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-black/[0.08] text-xs font-medium text-[#1A1A1A]"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#C19B6C] shrink-0" />
            <span>{spec}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
