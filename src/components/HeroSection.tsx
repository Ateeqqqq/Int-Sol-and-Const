"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Compass, Calculator, ArrowUpRight } from "lucide-react";
import ServicesTicker from "@/components/ServicesTicker";

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export default function HeroSection() {
  const handleCalculateCost = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const pricingEl = document.getElementById("pricing-engine");
    if (pricingEl) {
      e.preventDefault();
      pricingEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-[100svh] md:min-h-[calc(100vh-112px)] w-full bg-[#0F0F11] text-white overflow-hidden overflow-x-hidden flex flex-col justify-between selection:bg-[#C19B6C] selection:text-[#1A1A1A]">
      {/* ====================================================================
          FULL-BLEED AUTOPLAY CLOUDINARY BACKGROUND VIDEO
          ==================================================================== */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
        <video
          src="https://res.cloudinary.com/tweajo9y/video/upload/v1794818166/Architectural_interior_video_mon__8f030a29_1080p.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />

        {/* Directional scrim: stronger mobile contrast + luminous right interior on md+ */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/50 md:from-[#0F0F11]/92 md:via-[#0F0F11]/68 md:to-[#0F0F11]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F11]/55 via-transparent to-[#0F0F11]/15" />
      </div>

      {/* ====================================================================
          LEFT-ALIGNED EDITORIAL CONTENT CONTAINER
          ==================================================================== */}
      <div className="relative z-10 flex-1 flex items-center w-full max-w-7xl mx-auto px-5 pt-8 pb-6 md:px-8 lg:px-10 md:py-16 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="flex flex-col items-start w-full space-y-4 md:space-y-6"
        >
          {/* Location Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-[11px] md:text-sm text-white/95 max-w-full">
            <MapPin className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#C19B6C] shrink-0" />
            <span className="truncate">
              Transforming Homes in Narsingi, Nallagandla &amp; Kokapet
            </span>
          </div>

          {/* Hero Headline */}
          <h1 className="font-heading text-[32px] leading-[1.12] sm:text-4xl md:text-6xl lg:text-[64px] md:leading-[1.08] font-bold text-[#FFFFFF] tracking-tight max-w-4xl">
            Where Architectural Precision Meets{" "}
            <span className="italic font-serif font-normal text-[#E6C78A]">
              Soulful Living.
            </span>
          </h1>

          {/* Hero Subcopy */}
          <p className="text-sm leading-relaxed text-white/90 md:text-lg max-w-2xl font-sans">
            From high-rise sky villas in Narsingi to contemporary gated residences in
            Nallagandla, Interior Solutions &amp; Constructions delivers bespoke turnkey
            interiors with a guaranteed 45-day handover.
          </p>

          {/* Dual CTA Button Row */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto pt-1 md:pt-2">
            <Link
              href="/projects/aparna-luxor"
              className="w-full sm:w-auto justify-center bg-[#C19B6C] hover:bg-[#D4AF7A] text-[#1A1A1A] font-semibold px-6 py-3.5 rounded-xl text-sm md:text-base flex items-center gap-2 transition-all shadow-[0_12px_32px_-8px_rgba(193,155,108,0.45)]"
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>Explore Live Projects</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </Link>

            <a
              href="/cost-estimator"
              onClick={handleCalculateCost}
              className="w-full sm:w-auto justify-center bg-white/[0.08] hover:bg-white/[0.16] backdrop-blur-md border border-white/25 hover:border-[#C19B6C]/60 text-[#FFFFFF] font-semibold px-6 py-3.5 rounded-xl text-sm md:text-base flex items-center gap-2 transition-all cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-[#E6C78A] shrink-0" />
              <span>Calculate Home Cost</span>
            </a>
          </div>

          {/* Aligned 3-Column Bottom Metrics Strip */}
          <div className="border-t border-white/15 pt-4 md:pt-7 md:mt-6 grid grid-cols-3 gap-2 sm:gap-6 md:gap-8 max-w-2xl w-full items-start">
            <div className="flex flex-col">
              <span className="block font-heading text-lg sm:text-xl md:text-3xl font-bold text-[#FFFFFF] leading-none tabular-nums whitespace-nowrap">
                1000+
              </span>
              <span className="block text-[10px] leading-snug sm:text-xs md:text-sm text-white/85 mt-1.5 md:mt-2">
                Homes Delivered in West Hyd
              </span>
            </div>

            <div className="flex flex-col">
              <span className="block font-heading text-lg sm:text-xl md:text-3xl font-bold text-[#E6C78A] leading-none tabular-nums whitespace-nowrap">
                45 Days
              </span>
              <span className="block text-[10px] leading-snug sm:text-xs md:text-sm text-white/85 mt-1.5 md:mt-2">
                Turnkey Move-In Promise
              </span>
            </div>

            <div className="flex flex-col">
              <span className="block font-heading text-lg sm:text-xl md:text-3xl font-bold text-[#FFFFFF] leading-none tabular-nums whitespace-nowrap">
                14 Yrs
              </span>
              <span className="block text-[10px] leading-snug sm:text-xs md:text-sm text-white/85 mt-1.5 md:mt-2">
                Flat Structural Warranty
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ====================================================================
          PINNED GOLDEN SERVICES TICKER (ABOVE THE FOLD)
          ==================================================================== */}
      <div className="relative z-10 w-full overflow-hidden">
        <ServicesTicker />
      </div>
    </section>
  );
}
