"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProjectCtaBanner from "@/components/ProjectCtaBanner";
import ProjectOverviewCard from "@/components/ProjectOverviewCard";

const VILLA_FILES = [
  "image-01-page-01.jpeg",
  "image-03-page-02.jpeg",
  "image-05-page-03.jpeg",
  "image-06-page-04.jpeg",
  "image-07-page-05.jpeg",
  "image-08-page-06.jpeg",
  "image-09-page-07.jpeg",
  "image-11-page-08.jpeg",
  "image-12-page-09.jpeg",
  "image-14-page-10.jpeg",
  "image-15-page-11.jpeg",
  "image-16-page-12.jpeg",
  "image-17-page-13.jpeg",
  "image-18-page-14.jpeg",
  "image-19-page-15.jpeg",
  "image-20-page-16.jpeg",
  "image-22-page-17.jpeg",
  "image-23-page-18.jpeg",
  "image-24-page-19.jpeg",
  "image-25-page-20.jpeg",
  "image-26-page-21.jpeg",
  "image-27-page-22.jpeg",
  "image-28-page-23.jpeg",
  "image-29-page-24.jpeg",
  "image-30-page-25.jpeg",
  "image-31-page-26.jpeg",
  "image-32-page-27.jpeg",
  "image-33-page-28.jpeg",
  "image-34-page-29.jpeg",
  "image-35-page-30.jpeg",
  "image-36-page-31.jpeg",
  "image-37-page-32.jpeg",
  "image-38-page-33.jpeg",
  "image-39-page-34.jpeg",
  "image-40-page-35.jpeg",
  "image-41-page-36.jpeg",
  "image-42-page-37.jpeg",
  "image-43-page-38.jpeg",
  "image-44-page-39.jpeg",
  "image-45-page-40.jpeg",
  "image-46-page-41.jpeg",
];

const ALT_ZONES = [
  "Double-height luxury living room and feature wall",
  "BWP marine-grade plywood modular villa kitchen",
  "Master villa bedroom suite with natural veneer and PU wardrobes",
  "Multi-layered false ceiling with warm cove lighting",
  "Carved timber and Italian marble custom pooja unit",
  "Grand dining room and bespoke foyer millwork",
];

const galleryImages = VILLA_FILES.map((file, idx) => ({
  src: `https://raw.githubusercontent.com/ateequddin/int-villa/refs/heads/main/${file}`,
  alt: `${ALT_ZONES[idx % ALT_ZONES.length]} at Luxury Triplex Villa, West Hyderabad - View ${idx + 1}`,
}));

const BLUEPRINT_BG_URL =
  "https://raw.githubusercontent.com/Ateeqqqq/interior-solutions-ho-/refs/heads/main/WhatsApp%20Image%202026-11-16%20at%203.24.56%20PM.jpeg";

export default function VillaPage() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleNext = useCallback(() => {
    if (selectedIndex !== null) {
      setSelectedIndex((prev) => (prev! + 1) % galleryImages.length);
    }
  }, [selectedIndex]);

  const handlePrev = useCallback(() => {
    if (selectedIndex !== null) {
      setSelectedIndex(
        (prev) => (prev! - 1 + galleryImages.length) % galleryImages.length
      );
    }
  }, [selectedIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };

    if (selectedIndex !== null) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedIndex, handleNext, handlePrev]);

  return (
    <div className="w-full min-h-screen flex flex-col bg-white text-[#1A1A1A]">
      <Header />

      <main className="flex-1 w-full">
        <section className="relative w-full h-[55vh] min-h-[460px] flex items-center justify-center overflow-hidden bg-[#1A1A1A]">
          <Image
            src={galleryImages[0].src}
            alt="Luxury Triplex Villa turnkey living room interior in West Hyderabad"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />

          <div className="absolute inset-0 bg-black/60" />

          <div className="relative z-10 max-w-4xl mx-auto px-6 text-center flex flex-col items-center">
            <span className="text-[#C19B6C] text-xs sm:text-sm uppercase tracking-[0.3em] font-mono font-semibold mb-3">
              <Link href="/" className="hover:underline transition-all">
                Home
              </Link>{" "}
              / Luxury Triplex Villa
            </span>

            <h1 className="font-heading font-extrabold text-4xl sm:text-6xl lg:text-7xl uppercase tracking-tight text-white leading-[1.05]">
              Luxury Triplex Villa
            </h1>

            <p className="mt-4 text-xs sm:text-sm font-mono uppercase tracking-[0.22em] text-white/70">
              Curated Architectural Portfolio · {galleryImages.length} Finished Views
            </p>
          </div>
        </section>

        <section className="relative w-full py-24 px-6 sm:px-10 lg:px-16 bg-white overflow-hidden">
          <div className="absolute inset-0 opacity-[0.05] pointer-events-none select-none">
            <Image
              src={BLUEPRINT_BG_URL}
              alt="Architectural Blueprint Texture"
              fill
              loading="lazy"
              sizes="100vw"
              className="object-cover"
            />
          </div>

          <div className="max-w-7xl mx-auto relative z-10 mb-10 text-center">
            <span className="text-[#C19B6C] text-xs uppercase tracking-[0.28em] font-mono font-semibold block mb-2">
              PORTFOLIO ARCHIVE
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-4xl uppercase tracking-tight text-[#1A1A1A]">
              Space Gallery &amp; Details
            </h2>
          </div>

          <ProjectOverviewCard
            projectName="Luxury Triplex Villa"
            location="Luxury Triplex Villa, West Hyderabad"
            description="Crafted for multi-generational living across three expansive levels, this Luxury Triplex Villa in West Hyderabad demonstrates our comprehensive turnkey execution and residential civil capabilities. Anchored by a BWP marine-grade plywood modular kitchen with island breakfast counter and tall appliance towers, the interior palette pairs natural walnut veneer with satin PU and fluted glass wardrobe shutters across four spacious bedroom suites. Above the double-height formal living room, a multi-layered false ceiling integrates warm cove lighting, recessed magnetic tracks, and acoustic panelling. A dedicated carved pooja unit in solid timber and Italian marble forms a tranquil spiritual centerpiece off the main dining foyer. From structural modifications and electrical automation to factory-finished modular joinery, every element was coordinated under strict timelines for a seamless 45-day handover finish."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-7xl mx-auto relative z-10">
            {galleryImages.map((image, index) => (
              <div
                key={image.src}
                onClick={() => setSelectedIndex(index)}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer bg-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-200/70"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
                  <span className="text-[10px] font-mono text-white/90 uppercase tracking-widest">
                    View {String(index + 1).padStart(2, "0")} / {galleryImages.length}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {selectedIndex !== null && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 select-none"
            onClick={() => setSelectedIndex(null)}
          >
            <div className="absolute top-6 left-6 right-6 z-50 flex items-center justify-between text-white pointer-events-none">
              <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#C19B6C] bg-black/50 px-3.5 py-1.5 rounded-full border border-white/10 pointer-events-auto">
                {String(selectedIndex + 1).padStart(2, "0")} / {galleryImages.length}
              </span>

              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                className="pointer-events-auto p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border border-white/20 transition-all focus:outline-none"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border border-white/20 transition-all focus:outline-none"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border border-white/20 transition-all focus:outline-none"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <div
              className="relative max-w-6xl max-h-[85vh] w-full h-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-full max-h-[80vh]">
                <Image
                  src={galleryImages[selectedIndex].src}
                  alt={galleryImages[selectedIndex].alt}
                  fill
                  className="object-contain rounded-lg"
                  sizes="(max-width: 1280px) 95vw, 1200px"
                />
              </div>
            </div>
          </div>
        )}

        <ProjectCtaBanner projectName="Villa Portfolio" />
      </main>

      <Footer />
    </div>
  );
}
