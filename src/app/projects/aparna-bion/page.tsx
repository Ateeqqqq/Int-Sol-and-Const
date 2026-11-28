"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProjectCtaBanner from "@/components/ProjectCtaBanner";
import ProjectOverviewCard from "@/components/ProjectOverviewCard";

const ALT_ZONES = [
  "Open-concept living room with cove-lit false ceiling and TV wall",
  "BWP marine plywood modular kitchen and dining cabinetry",
  "Master bedroom suite with custom PU and veneer wardrobe",
  "Custom pooja unit, foyer millwork, and warm architectural lighting",
  "Contemporary dining area and illuminated crockery cabinet",
  "Guest bedroom wardrobe and study console",
];

const galleryImages = Array.from({ length: 42 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  const zone = ALT_ZONES[idx % ALT_ZONES.length];
  return {
    src: `https://raw.githubusercontent.com/ateequddin/int-images-bion/refs/heads/main/image-${num}-page-${num}.jpeg`,
    alt: `${zone} at Aparna Bion, Hyderabad - View ${idx + 1}`,
  };
});

const BLUEPRINT_BG_URL =
  "https://raw.githubusercontent.com/Ateeqqqq/interior-solutions-ho-/refs/heads/main/WhatsApp%20Image%202026-11-16%20at%203.24.56%20PM.jpeg";

export default function AparnaBionPage() {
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
            alt="Luxury turnkey apartment living room at Aparna Bion, Hyderabad"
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
              / Aparna Bion
            </span>

            <h1 className="font-heading font-extrabold text-4xl sm:text-6xl lg:text-7xl uppercase tracking-tight text-white leading-[1.05]">
              Aparna Bion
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
            projectName="Aparna Bion"
            location="Aparna Bion, Hyderabad"
            description="Designed and executed by Interior Solutions & Constructions, this contemporary residence at Aparna Bion, Hyderabad showcases disciplined spatial planning and full turnkey execution. The heart of the home features a moisture-resistant BWP marine-grade plywood modular kitchen paired with soft-close German hardware, quartz countertops, and seamless pantry storage. Across the private suites, full-height wardrobes combine satin PU, high-gloss acrylic, and warm veneer accents for lasting everyday durability. A sculpted gypsum false ceiling with recessed 2700K cove lighting unifies the open living and dining zone, complemented by a bespoke fluted TV wall and a serene custom pooja unit tucked neatly near the foyer. Engineered through factory-precision manufacturing and supervised daily on site, the entire residence was delivered under our guaranteed 45-day handover commitment with a 10-year structural warranty."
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

        <ProjectCtaBanner projectName="Aparna Bion" />
      </main>

      <Footer />
    </div>
  );
}
