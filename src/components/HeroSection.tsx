"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Compass, Calculator, ArrowUpRight } from "lucide-react";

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
    <section className="relative min-h-[85vh] lg:min-h-[calc(100vh-108px)] w-full bg-[#1A1A1A] text-white overflow-hidden flex items-center selection:bg-[#C19B6C] selection:text-[#1A1A1A]">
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

        {/* Rich dark architectural gradient overlay for crisp left-aligned legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
      </div>

      {/* ====================================================================
          LEFT-ALIGNED EDITORIAL CONTENT CONTAINER
          ==================================================================== */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-20 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="flex flex-col items-start"
        >
          {/* Location Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs text-neutral-200 mb-6">
            <MapPin className="w-3.5 h-3.5 text-[#C19B6C] shrink-0" />
            <span>Transforming Homes in Narsingi, Nallagandla &amp; Kokapet</span>
          </div>

          {/* Hero Headline */}
          <h1 className="font-heading text-4xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.08] tracking-tight max-w-3xl">
            Where Architectural Precision Meets{" "}
            <span className="italic font-serif font-normal text-[#E6C78A]">
              Soulful Living.
            </span>
          </h1>

          {/* Hero Subcopy */}
          <p className="text-neutral-200 text-base sm:text-lg max-w-2xl mt-6 leading-relaxed font-sans">
            From high-rise sky villas in Narsingi to contemporary gated residences in
            Nallagandla, Interior Solutions &amp; Constructions delivers bespoke turnkey
            interiors with a guaranteed 45-day handover.
          </p>

          {/* Dual CTA Button Row */}
          <div className="flex flex-wrap items-center gap-4 mt-8">
            <Link
              href="/projects/aparna-luxor"
              className="bg-[#C19B6C] hover:bg-[#D4AF7A] text-[#1A1A1A] font-semibold px-7 py-4 rounded-xl text-sm flex items-center gap-2 transition-all shadow-lg"
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>Explore Live Projects</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </Link>

            <a
              href="/cost-estimator"
              onClick={handleCalculateCost}
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white font-semibold px-7 py-4 rounded-xl text-sm flex items-center gap-2 transition-all cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-[#E6C78A] shrink-0" />
              <span>Calculate Home Cost</span>
            </a>
          </div>

          {/* Bottom Metrics Strip */}
          <div className="border-t border-white/15 mt-14 pt-8 grid grid-cols-3 gap-6 max-w-xl w-full">
            <div>
              <span className="block font-heading text-2xl sm:text-3xl font-bold text-white">
                1000+
              </span>
              <span className="block text-xs text-neutral-300 mt-1">
                Homes Delivered in West Hyd
              </span>
            </div>

            <div>
              <span className="block font-heading text-2xl sm:text-3xl font-bold text-[#E6C78A]">
                Depends on Project
              </span>
              <span className="block text-xs text-neutral-300 mt-1">
                Turnkey Move-In Promise
              </span>
            </div>

            <div>
              <span className="block font-heading text-2xl sm:text-3xl font-bold text-white">
                14 Yrs
              </span>
              <span className="block text-xs text-neutral-300 mt-1">
                Flat Structural Warranty
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
