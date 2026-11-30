"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";

const BRAND_LOGO_URL =
  "https://raw.githubusercontent.com/Ateeqqqq/intho-assets/refs/heads/main/interior_solutions_logo_black_bg_hq.png";

const recentProjectItems = [
  {
    title: "APARNA LUXOR",
    href: "/projects/aparna-luxor",
  },
  {
    title: "APARNA BION",
    href: "/projects/aparna-bion",
  },
  {
    title: "APARNA ZICON",
    href: "/projects/aparna-zicon-sarovar",
  },
  {
    title: "VILLA",
    href: "/projects/villa",
  },
  {
    title: "APARNA ZENON",
    href: "/projects/aparna-zenon",
  },
  {
    title: "APARNA CYBER HEIGHTS",
    href: "/projects/aparna-cyber-heights",
  },
  {
    title: "LANSUM ELDORADO",
    href: "/projects/lansum-eldorado",
  },
];

export default function Header() {
  const pathname = usePathname();
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProjectsOpen, setMobileProjectsOpen] = useState(false);
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setProjectsOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleMouseEnter = () => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setProjectsOpen(true);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setProjectsOpen(false);
    }, 160);
  };

  const isProjectsActive = pathname.startsWith("/projects");

  return (
    <header role="banner" className="sticky top-0 z-50 w-full">
      {/* ====================================================================
          1. TOP ANNOUNCEMENT BAR
          ==================================================================== */}
      <div className="w-full bg-[#0F0F11] text-white py-2 px-4 sm:px-8 lg:px-10 text-xs border-b border-white/[0.08]">
        {/* Mobile Single-Line Concise Strip */}
        <div className="flex md:hidden items-center justify-center gap-2 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="font-semibold tracking-[0.14em] uppercase text-[#C19B6C] text-[11px] truncate">
            ACTIVE SITES IN WEST HYDERABAD
          </span>
        </div>

        {/* Desktop Announcement Strip (md+ untouched) */}
        <div className="hidden md:flex max-w-7xl mx-auto items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="font-semibold tracking-wider uppercase text-[#C19B6C] whitespace-nowrap">
              ACTIVE SITES IN WEST HYDERABAD
            </span>
            <span className="hidden lg:inline text-neutral-600">|</span>
            <span className="hidden md:inline text-[#E4E4E7]/80 truncate">
              Narsingi • Nallagandla • Kokapet • Tellapur • Financial District
            </span>
          </div>

          <Link
            href="/contact"
            className="text-white hover:text-[#C19B6C] underline underline-offset-4 decoration-[#C19B6C]/60 font-medium transition-colors whitespace-nowrap shrink-0"
          >
            Schedule a Live Site Walkthrough →
          </Link>
        </div>
      </div>

      {/* ====================================================================
          2. MAIN NAVIGATION BAR
          ==================================================================== */}
      <div className="w-full bg-[#FFFFFF]/95 backdrop-blur-md border-b border-black/[0.08] shadow-[0_4px_24px_-12px_rgba(0,0,0,0.08)]">
        <div className="max-w-7xl mx-auto px-4 py-3 md:py-0 sm:px-8 lg:px-10 md:h-[78px] flex items-center justify-between gap-2 md:gap-4">
          {/* Left Brand Lockup */}
          <Link
            href="/"
            className="flex items-center gap-2.5 md:gap-3 group focus:outline-none min-w-0 md:shrink-0"
            aria-label="Interior Solutions & Constructions - Return to homepage"
          >
            <Image
              src={BRAND_LOGO_URL}
              alt="Interior Solutions & Constructions Logo"
              width={564}
              height={443}
              priority
              className="w-9 h-9 md:w-12 md:h-12 object-contain rounded-lg bg-[#1A1A1A] p-0.5 shadow-sm transition-transform duration-300 group-hover:scale-105 shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-heading text-xs sm:text-sm md:text-base font-bold tracking-[0.08em] md:tracking-[0.14em] uppercase text-[#1A1A1A] group-hover:text-[#C19B6C] transition-colors leading-tight truncate">
                INTERIOR SOLUTIONS &amp; CONSTRUCTIONS
              </span>
              <span className="text-[10px] md:text-xs uppercase tracking-[0.16em] md:tracking-[0.2em] text-[#C19B6C] font-mono font-semibold mt-0.5 truncate">
                TOLICHOWKI • HYDERABAD
              </span>
            </div>
          </Link>

          {/* Center Nav Links */}
          <nav
            role="navigation"
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-[#1A1A1A]"
          >
            <Link
              href="/"
              className={`whitespace-nowrap transition-colors py-2 ${
                pathname === "/"
                  ? "text-[#C19B6C] font-semibold"
                  : "text-[#1A1A1A] hover:text-[#C19B6C]"
              }`}
            >
              Home
            </Link>

            <Link
              href="/about"
              className={`whitespace-nowrap transition-colors py-2 ${
                pathname === "/about"
                  ? "text-[#C19B6C] font-semibold"
                  : "text-[#1A1A1A] hover:text-[#C19B6C]"
              }`}
            >
              About
            </Link>

            <Link
              href="/services"
              className={`whitespace-nowrap transition-colors py-2 ${
                pathname === "/services"
                  ? "text-[#C19B6C] font-semibold"
                  : "text-[#1A1A1A] hover:text-[#C19B6C]"
              }`}
            >
              Services
            </Link>

            {/* Recent Projects Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setProjectsOpen((prev) => !prev)}
                aria-expanded={projectsOpen}
                aria-haspopup="true"
                className={`inline-flex items-center gap-1.5 whitespace-nowrap transition-colors focus:outline-none cursor-pointer ${
                  projectsOpen || isProjectsActive
                    ? "text-[#C19B6C] font-semibold"
                    : "text-[#1A1A1A] hover:text-[#C19B6C]"
                }`}
              >
                <span>Recent Projects</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#C19B6C] transition-transform duration-200 ${
                    projectsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {projectsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-full left-1/2 -translate-x-1/2 w-72 pt-2.5 z-50"
                  >
                    <div className="bg-white border border-neutral-200 border-t-2 border-t-[#C19B6C] rounded-xl shadow-2xl p-2">
                      <div className="px-3 py-2 border-b border-neutral-100 flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#C19B6C] font-semibold">
                          Curated Portfolios
                        </span>
                        <span className="text-[10px] font-semibold text-neutral-400">
                          7 Projects
                        </span>
                      </div>

                      <div className="py-1 flex flex-col">
                        {recentProjectItems.map((item) => {
                          const isCurrent = pathname === item.href;
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setProjectsOpen(false)}
                              className={`group flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
                                isCurrent
                                  ? "bg-[#C19B6C]/10 text-[#1A1A1A]"
                                  : "hover:bg-neutral-50 text-[#1A1A1A]"
                              }`}
                            >
                              <span
                                className={`text-xs font-heading font-bold uppercase tracking-wider transition-colors ${
                                  isCurrent
                                    ? "text-[#C19B6C]"
                                    : "text-[#1A1A1A] group-hover:text-[#C19B6C]"
                                }`}
                              >
                                {item.title}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#C19B6C] group-hover:translate-x-0.5 transition-all shrink-0" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/cost-estimator"
              className={`whitespace-nowrap transition-colors py-2 ${
                pathname === "/cost-estimator"
                  ? "text-[#C19B6C] font-semibold"
                  : "text-[#1A1A1A] hover:text-[#C19B6C]"
              }`}
            >
              Cost Estimator
            </Link>

            <Link
              href="/contact"
              className={`whitespace-nowrap transition-colors py-2 ${
                pathname === "/contact"
                  ? "text-[#C19B6C] font-semibold"
                  : "text-[#1A1A1A] hover:text-[#C19B6C]"
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Right Primary CTA & Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="group hidden lg:inline-flex items-center justify-center gap-1.5 bg-[#1A1A1A] hover:bg-[#C19B6C] text-white hover:text-[#1A1A1A] border border-[#1A1A1A] hover:border-[#C19B6C] px-5 py-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all shadow-sm whitespace-nowrap"
            >
              <span>Book Free Design Visit</span>
              <ArrowUpRight className="w-4 h-4 text-[#C19B6C] group-hover:text-[#1A1A1A] transition-colors" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-10 h-10 rounded-xl border border-black/10 bg-[#FAFAFA] flex items-center justify-center text-[#1A1A1A] hover:text-[#C19B6C] hover:border-[#C19B6C] transition-colors focus:outline-none shrink-0"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
          3. MOBILE DRAWER NAVIGATION (Luxury Dark Editorial Drawer)
          ==================================================================== */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden w-full bg-[#111114] text-white border-b border-[#C19B6C]/30 px-5 py-6 overflow-hidden shadow-2xl"
          >
            <div className="flex flex-col">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-base font-semibold py-3.5 border-b border-white/[0.06] transition-colors flex items-center justify-between ${
                  pathname === "/" ? "text-[#C19B6C]" : "text-white hover:text-[#C19B6C]"
                }`}
              >
                <span>Home</span>
                {pathname === "/" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C19B6C]" />
                )}
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-base font-semibold py-3.5 border-b border-white/[0.06] transition-colors flex items-center justify-between ${
                  pathname === "/about" ? "text-[#C19B6C]" : "text-white hover:text-[#C19B6C]"
                }`}
              >
                <span>About</span>
                {pathname === "/about" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C19B6C]" />
                )}
              </Link>
              <Link
                href="/services"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-base font-semibold py-3.5 border-b border-white/[0.06] transition-colors flex items-center justify-between ${
                  pathname === "/services" ? "text-[#C19B6C]" : "text-white hover:text-[#C19B6C]"
                }`}
              >
                <span>Services</span>
                {pathname === "/services" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C19B6C]" />
                )}
              </Link>

              {/* Mobile Recent Projects Group */}
              <div className="border-b border-white/[0.06] py-3.5">
                <button
                  type="button"
                  onClick={() => setMobileProjectsOpen((prev) => !prev)}
                  className={`w-full flex items-center justify-between text-base font-semibold transition-colors ${
                    isProjectsActive ? "text-[#C19B6C]" : "text-white"
                  }`}
                >
                  <span>Recent Projects</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#C19B6C] transition-transform ${
                      mobileProjectsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {mobileProjectsOpen && (
                  <div className="mt-3 flex flex-col space-y-2">
                    {recentProjectItems.map((item) => {
                      const isCurrent = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center justify-between px-3.5 py-3 rounded-xl border text-xs font-heading font-bold tracking-wider uppercase transition-colors ${
                            isCurrent
                              ? "bg-[#C19B6C]/15 border-[#C19B6C]/50 text-[#C19B6C]"
                              : "bg-[#18181C] border-white/[0.07] text-white/90 hover:border-[#C19B6C]/40 hover:text-[#C19B6C]"
                          }`}
                        >
                          <span>{item.title}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#C19B6C]" />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <Link
                href="/cost-estimator"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-base font-semibold py-3.5 border-b border-white/[0.06] transition-colors flex items-center justify-between ${
                  pathname === "/cost-estimator"
                    ? "text-[#C19B6C]"
                    : "text-white hover:text-[#C19B6C]"
                }`}
              >
                <span>Cost Estimator</span>
                {pathname === "/cost-estimator" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C19B6C]" />
                )}
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-base font-semibold py-3.5 transition-colors flex items-center justify-between ${
                  pathname === "/contact" ? "text-[#C19B6C]" : "text-white hover:text-[#C19B6C]"
                }`}
              >
                <span>Contact</span>
                {pathname === "/contact" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C19B6C]" />
                )}
              </Link>

              <div className="pt-4">
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#C19B6C] hover:bg-[#D4AF7A] text-[#111114] px-5 py-3.5 rounded-xl text-sm font-bold tracking-wide transition-colors shadow-lg"
                >
                  <span>Book Free Design Visit</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
