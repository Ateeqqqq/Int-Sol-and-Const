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
    title: "Luxor",
    subtitle: "Aparna Luxor · Bespoke Premium Living",
    href: "/projects/aparna-luxor",
  },
  {
    title: "AP Bion",
    subtitle: "Aparna Bion · Contemporary Residence",
    href: "/projects/aparna-bion",
  },
  {
    title: "Zicon",
    subtitle: "Aparna Zicon Sarovar · Luxury High-Rise",
    href: "/projects/aparna-zicon-sarovar",
  },
  {
    title: "Villa",
    subtitle: "Custom Architectural Sanctuary",
    href: "/projects/villa",
  },
  {
    title: "Zenon",
    subtitle: "Aparna Zenon · Contemporary Urban Interior",
    href: "/projects/aparna-zenon",
  },
  {
    title: "Aparna Cyber Heights",
    subtitle: "Gated High-Rise Residence · West Hyderabad",
    href: "/projects/aparna-cyber-heights",
  },
  {
    title: "Lansum Eldorado",
    subtitle: "Luxury Sky Residence · West Hyderabad",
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
      <div className="w-full bg-[#1A1A1A] text-white py-2 px-4 sm:px-8 lg:px-12 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="font-semibold tracking-wider uppercase text-[#C19B6C]">
              ACTIVE SITES IN WEST HYDERABAD
            </span>
            <span className="hidden lg:inline text-neutral-500">|</span>
            <span className="hidden md:inline text-neutral-300">
              Narsingi • Nallagandla • Kokapet • Tellapur • Financial District
            </span>
          </div>

          <Link
            href="/contact"
            className="text-white hover:text-[#C19B6C] underline underline-offset-4 font-medium transition-colors whitespace-nowrap"
          >
            Schedule a Live Site Walkthrough →
          </Link>
        </div>
      </div>

      {/* ====================================================================
          2. MAIN NAVIGATION BAR
          ==================================================================== */}
      <div className="w-full bg-[#FFFFFF]/95 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Left Brand Lockup */}
          <Link
            href="/"
            className="flex items-center gap-3 group focus:outline-none shrink-0"
            aria-label="Interior Solutions & Constructions - Return to homepage"
          >
            <Image
              src={BRAND_LOGO_URL}
              alt="Interior Solutions & Constructions Logo"
              width={564}
              height={443}
              priority
              className="h-10 sm:h-11 w-auto object-contain rounded-lg bg-[#1A1A1A] p-0.5 shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="font-heading font-extrabold tracking-[0.08em] text-[11px] sm:text-xs uppercase text-[#1A1A1A] group-hover:text-[#C19B6C] transition-colors leading-tight">
                INTERIOR SOLUTIONS &amp; CONSTRUCTIONS
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[#C19B6C] font-mono font-semibold mt-0.5">
                TOLICHOWKI • HYDERABAD
              </span>
            </div>
          </Link>

          {/* Center Nav Links */}
          <nav
            role="navigation"
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-xs font-medium text-[#1A1A1A]"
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
                              <div className="flex flex-col">
                                <span
                                  className={`text-xs font-heading font-bold uppercase tracking-wider transition-colors ${
                                    isCurrent
                                      ? "text-[#C19B6C]"
                                      : "text-[#1A1A1A] group-hover:text-[#C19B6C]"
                                  }`}
                                >
                                  {item.title}
                                </span>
                                <span className="text-[11px] text-neutral-500">
                                  {item.subtitle}
                                </span>
                              </div>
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
              className="hidden lg:inline-flex items-center justify-center gap-1.5 bg-[#1A1A1A] hover:bg-[#C19B6C] hover:text-[#1A1A1A] text-white px-5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors whitespace-nowrap"
            >
              <span>Book Free Design Visit</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-10 h-10 rounded-lg border border-neutral-200 flex items-center justify-center text-[#1A1A1A] hover:text-[#C19B6C] hover:border-[#C19B6C] transition-colors focus:outline-none"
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
          3. MOBILE DRAWER NAVIGATION
          ==================================================================== */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden w-full bg-white border-b border-neutral-200 px-6 py-6 overflow-hidden shadow-xl"
          >
            <div className="flex flex-col space-y-4">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-semibold py-1 transition-colors ${
                  pathname === "/" ? "text-[#C19B6C]" : "text-[#1A1A1A]"
                }`}
              >
                Home
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-semibold py-1 transition-colors ${
                  pathname === "/about" ? "text-[#C19B6C]" : "text-[#1A1A1A]"
                }`}
              >
                About
              </Link>
              <Link
                href="/services"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-semibold py-1 transition-colors ${
                  pathname === "/services" ? "text-[#C19B6C]" : "text-[#1A1A1A]"
                }`}
              >
                Services
              </Link>

              {/* Mobile Recent Projects Group */}
              <div className="border-y border-neutral-200 py-3">
                <button
                  type="button"
                  onClick={() => setMobileProjectsOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between text-sm font-semibold text-[#1A1A1A]"
                >
                  <span>Recent Projects</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#C19B6C] transition-transform ${
                      mobileProjectsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {mobileProjectsOpen && (
                  <div className="mt-3 flex flex-col space-y-1.5 pl-2">
                    {recentProjectItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-neutral-50 hover:bg-[#C19B6C]/10 text-xs text-[#1A1A1A] transition-colors"
                      >
                        <div>
                          <span className="font-semibold block">{item.title}</span>
                          <span className="text-[11px] text-neutral-500">
                            {item.subtitle}
                          </span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C19B6C]" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/cost-estimator"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-semibold py-1 transition-colors ${
                  pathname === "/cost-estimator"
                    ? "text-[#C19B6C]"
                    : "text-[#1A1A1A]"
                }`}
              >
                Cost Estimator
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-semibold py-1 transition-colors ${
                  pathname === "/contact" ? "text-[#C19B6C]" : "text-[#1A1A1A]"
                }`}
              >
                Contact
              </Link>

              <div className="pt-2">
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#1A1A1A] hover:bg-[#C19B6C] hover:text-[#1A1A1A] text-white px-5 py-3.5 rounded-lg text-xs font-semibold tracking-wide transition-colors"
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
