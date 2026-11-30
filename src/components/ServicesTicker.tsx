import React from "react";
import Link from "next/link";

const TICKER_SERVICES = [
  { label: "Turnkey Residential Interiors", href: "/services" },
  { label: "Luxury Villa Architecture", href: "/services" },
  { label: "Modular Kitchens & Wardrobes", href: "/services" },
  { label: "Bespoke False Ceilings & Lighting", href: "/services" },
  { label: "Commercial & Office Fit-Outs", href: "/services" },
  { label: "Civil & Structural Construction", href: "/services" },
  { label: "3D Visualization & Space Planning", href: "/services" },
  { label: "End-to-End Project Execution", href: "/services" },
] as const;

function TickerTrack({ isDuplicate = false }: { isDuplicate?: boolean }) {
  return (
    <div
      aria-hidden={isDuplicate ? "true" : undefined}
      className="flex items-center shrink-0"
    >
      {TICKER_SERVICES.map((service) => (
        <div
          key={`${isDuplicate ? "dup" : "primary"}-${service.label}`}
          className="flex items-center shrink-0"
        >
          <Link
            href={service.href}
            tabIndex={isDuplicate ? -1 : undefined}
            className="px-4 sm:px-6 uppercase tracking-[0.22em] text-xs md:text-sm font-medium text-[#F5F3EF] hover:text-[#C19B6C] transition-colors duration-200 whitespace-nowrap"
          >
            {service.label}
          </Link>
          <span
            aria-hidden="true"
            className="text-[#C19B6C] text-[10px] md:text-xs select-none"
          >
            ◆
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ServicesTicker() {
  return (
    <section
      aria-label="Core Interior and Construction Services"
      className="w-full bg-[#1A1A1A] border-y border-[#C19B6C]/25 py-3.5 sm:py-4 overflow-hidden select-none"
    >
      <div
        className="w-full overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="flex w-max animate-ticker-rtl hover:[animation-play-state:paused] items-center whitespace-nowrap">
          <TickerTrack />
          <TickerTrack isDuplicate />
        </div>
      </div>
    </section>
  );
}
