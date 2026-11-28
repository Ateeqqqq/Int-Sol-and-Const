"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  Check,
  ArrowRight,
  X,
  Loader2,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import { submitLeadClient } from "@/lib/submitLead";

interface LocalityOption {
  id: string;
  name: string;
  multiplier: number;
}

interface PropertyConfigOption {
  id: "2bhk" | "3bhk" | "4bhk-sky" | "triplex-villa";
  name: string;
  baseMin: number;
  baseMax: number;
}

interface FinishTierOption {
  id: "essential" | "signature" | "bespoke";
  name: string;
  shortLabel: string;
  description: string;
  multiplier: number;
}

const LOCALITIES: LocalityOption[] = [
  { id: "narsingi", name: "Narsingi", multiplier: 1.02 },
  { id: "nallagandla", name: "Nallagandla", multiplier: 0.98 },
  { id: "kokapet", name: "Kokapet / Neopolis", multiplier: 1.08 },
  { id: "tellapur", name: "Tellapur", multiplier: 1.0 },
  { id: "financial-dist", name: "Financial Dist.", multiplier: 1.06 },
  { id: "gachibowli", name: "Gachibowli", multiplier: 1.04 },
];

const PROPERTY_CONFIGS: PropertyConfigOption[] = [
  { id: "2bhk", name: "2 BHK", baseMin: 9.2, baseMax: 10.6 },
  { id: "3bhk", name: "3 BHK", baseMin: 12.8, baseMax: 14.6 },
  { id: "4bhk-sky", name: "4 BHK Sky", baseMin: 18.5, baseMax: 21.5 },
  { id: "triplex-villa", name: "Triplex Villa", baseMin: 28.0, baseMax: 33.5 },
];

const FINISH_TIERS: FinishTierOption[] = [
  {
    id: "essential",
    name: "Essential",
    shortLabel: "Essential",
    description: "Laminate finish, Hettich basics",
    multiplier: 0.73,
  },
  {
    id: "signature",
    name: "Signature (Popular)",
    shortLabel: "Signature",
    description: "Acrylic + PU, False Ceiling, Blum",
    multiplier: 1.0,
  },
  {
    id: "bespoke",
    name: "Bespoke Luxury",
    shortLabel: "Bespoke Luxury",
    description: "Natural Veneer, Fluted Glass, Smart Home",
    multiplier: 1.45,
  },
];

const INCLUDED_SCOPE = [
  "Modular Kitchen + Tandem Boxes",
  "All Bedroom Wardrobes + Lofts",
  "TV Unit, Pooja Mandir & Foyer",
  "False Ceiling & Cove Lights",
];

export default function PricingEngine() {
  const [localityId, setLocalityId] = useState<string>("tellapur");
  const [configId, setConfigId] = useState<PropertyConfigOption["id"]>("3bhk");
  const [tierId, setTierId] = useState<FinishTierOption["id"]>("signature");

  // Quick lead capture modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const selectedLocality = useMemo(
    () => LOCALITIES.find((l) => l.id === localityId) ?? LOCALITIES[3],
    [localityId]
  );

  const selectedConfig = useMemo(
    () => PROPERTY_CONFIGS.find((c) => c.id === configId) ?? PROPERTY_CONFIGS[1],
    [configId]
  );

  const selectedTier = useMemo(
    () => FINISH_TIERS.find((t) => t.id === tierId) ?? FINISH_TIERS[1],
    [tierId]
  );

  const formattedRange = useMemo(() => {
    const combinedMultiplier =
      selectedLocality.multiplier * selectedTier.multiplier;
    const minVal = (selectedConfig.baseMin * combinedMultiplier).toFixed(1);
    const maxVal = (selectedConfig.baseMax * combinedMultiplier).toFixed(1);
    return `₹${minVal}L – ₹${maxVal}L`;
  }, [selectedLocality, selectedConfig, selectedTier]);

  const whatsappUrl = useMemo(() => {
    const contactLines =
      leadName.trim() || leadPhone.trim()
        ? `\n• Name: ${leadName.trim() || "Not provided"}\n• Phone: ${leadPhone.trim() || "Not provided"}`
        : "";

    const message = `Hello Interior Solutions! I would like an exact floor-plan quote from your Transparent Pricing Engine:
• Property Configuration: ${selectedConfig.name}
• Locality: ${selectedLocality.name}
• Finish Tier: ${selectedTier.name}
• Estimated Package Range: ${formattedRange}${contactLines}

Please share a detailed breakdown and available consultation slots.`;

    return `https://wa.me/919100707409?text=${encodeURIComponent(message)}`;
  }, [
    selectedConfig,
    selectedLocality,
    selectedTier,
    formattedRange,
    leadName,
    leadPhone,
  ]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setFormError(null);
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen, closeModal]);

  const handleOpenModal = () => {
    setIsSubmitted(false);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = leadName.trim();
    const trimmedPhone = leadPhone.trim();

    if (trimmedName.length < 2) {
      setFormError("Please enter your name.");
      return;
    }

    const digitsOnly = trimmedPhone.replace(/\D/g, "");
    if (digitsOnly.length < 10) {
      setFormError("Please enter a valid 10-digit phone or WhatsApp number.");
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      await submitLeadClient({
        source: "Transparent Pricing Engine",
        name: trimmedName,
        phone: trimmedPhone,
        location: selectedLocality.name,
        propertyType: `${selectedConfig.name} (${selectedTier.name})`,
        estimate: formattedRange,
        message: `Configuration: ${selectedConfig.name} • ${selectedLocality.name} • ${selectedTier.name} | Estimate: ${formattedRange}`,
      });
    } catch (error) {
      console.error("[PricingEngine] Lead submission error:", error);
    } finally {
      setIsSubmitting(false);
      setIsSubmitted(true);
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section
      id="pricing-engine"
      className="w-full py-20 sm:py-28 px-4 sm:px-8 lg:px-16 bg-[#FFFFFF] text-[#1A1A1A]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="bg-[#1A1A1A] rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl border border-white/10 text-white">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* LEFT PANEL: Header & Interactive Pricing Controls */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-7">
              <div>
                <span className="block uppercase tracking-widest text-xs font-semibold text-[#C19B6C]">
                  TRANSPARENT PRICING ENGINE
                </span>
                <h2 className="mt-3 font-heading font-bold text-3xl sm:text-5xl text-white leading-[1.1] tracking-tight">
                  Estimate Your Home Interior Cost
                </h2>
                <p className="mt-3 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
                  Tailored to standard carpet areas across West Hyderabad apartments &amp; villas.
                </p>
              </div>

              <div className="space-y-6">
                {/* 1. SELECT YOUR LOCALITY */}
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-3">
                    1. SELECT YOUR LOCALITY
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {LOCALITIES.map((loc) => {
                      const isActive = localityId === loc.id;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => setLocalityId(loc.id)}
                          aria-pressed={isActive}
                          className={`px-3.5 py-3 rounded-xl border text-xs sm:text-sm text-center transition-all cursor-pointer ${
                            isActive
                              ? "bg-[#C19B6C] text-[#1A1A1A] border-[#C19B6C] font-semibold"
                              : "bg-[#232323] text-neutral-200 border-white/10 hover:border-[#C19B6C]/50"
                          }`}
                        >
                          {loc.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. PROPERTY CONFIGURATION */}
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-3">
                    2. PROPERTY CONFIGURATION
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {PROPERTY_CONFIGS.map((config) => {
                      const isActive = configId === config.id;
                      return (
                        <button
                          key={config.id}
                          type="button"
                          onClick={() => setConfigId(config.id)}
                          aria-pressed={isActive}
                          className={`px-3.5 py-3 rounded-xl border text-xs sm:text-sm text-center transition-all cursor-pointer ${
                            isActive
                              ? "bg-[#C19B6C] text-[#1A1A1A] border-[#C19B6C] font-semibold"
                              : "bg-[#232323] text-neutral-200 border-white/10 hover:border-[#C19B6C]/50"
                          }`}
                        >
                          {config.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. FINISH & MATERIAL TIER */}
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-3">
                    3. FINISH &amp; MATERIAL TIER
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {FINISH_TIERS.map((tier) => {
                      const isActive = tierId === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setTierId(tier.id)}
                          aria-pressed={isActive}
                          className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                            isActive
                              ? "bg-[#C19B6C] text-[#1A1A1A] border-[#C19B6C] font-semibold"
                              : "bg-[#232323] text-neutral-200 border-white/10 hover:border-[#C19B6C]/50"
                          }`}
                        >
                          <span
                            className={`font-heading text-sm font-semibold block ${
                              isActive ? "text-[#1A1A1A]" : "text-white"
                            }`}
                          >
                            {tier.name}
                          </span>
                          <span
                            className={`mt-1.5 text-xs leading-snug block font-normal ${
                              isActive ? "text-[#1A1A1A]/85" : "text-neutral-300"
                            }`}
                          >
                            {tier.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: White Summary Quote Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#FFFFFF] text-[#1A1A1A] rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col justify-between h-full">
                <div>
                  {/* Header Row */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="block text-[11px] tracking-[0.18em] uppercase text-neutral-500 font-semibold">
                        ESTIMATED TURNKEY QUOTE
                      </span>
                      <p className="mt-1.5 text-sm text-[#B08958] font-semibold">
                        {selectedConfig.name} • {selectedLocality.name} •{" "}
                        {selectedTier.shortLabel}
                      </p>
                    </div>
                    <div
                      className="w-10 h-10 rounded-full bg-neutral-100 text-neutral-700 flex items-center justify-center font-heading font-bold text-base shrink-0"
                      aria-hidden="true"
                    >
                      ₹
                    </div>
                  </div>

                  <div className="border-t border-neutral-200 my-5" />

                  {/* Price Display */}
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">
                      All-Inclusive Package Range
                    </p>
                    <div className="font-heading text-3xl sm:text-4xl font-bold text-[#1A1A1A] tracking-tight">
                      {formattedRange}
                    </div>
                    <div className="mt-2.5 flex items-start gap-2 text-xs text-neutral-600">
                      <Check className="w-4 h-4 text-[#C19B6C] shrink-0 mt-0.5" />
                      <span>
                        Includes 3D Design, Factory Modulars, Ceiling &amp; Installation
                      </span>
                    </div>
                  </div>

                  {/* Included Scope Box */}
                  <div className="bg-[#FAF8F5] rounded-xl p-4 sm:p-5 my-6 space-y-3 text-sm">
                    {INCLUDED_SCOPE.map((item) => (
                      <div
                        key={item}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="text-[#1A1A1A] font-medium">{item}</span>
                        <span className="text-xs font-semibold text-[#B08958] shrink-0">
                          Included
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Primary CTA Button */}
                <button
                  type="button"
                  onClick={handleOpenModal}
                  className="bg-[#1A1A1A] hover:bg-[#C19B6C] hover:text-[#1A1A1A] text-white font-semibold py-4 px-6 rounded-xl w-full transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Get Exact Floor-Plan Quote →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Lead Capture Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pricing-engine-modal-title"
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white text-[#1A1A1A] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-neutral-200 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close quote modal"
              className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 hover:text-[#1A1A1A] hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {isSubmitted ? (
              <div className="py-4 text-center flex flex-col items-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#C19B6C]/15 border border-[#C19B6C] flex items-center justify-center text-[#C19B6C]">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#C19B6C] font-semibold block">
                    Quote Request Saved
                  </span>
                  <h3
                    id="pricing-engine-modal-title"
                    className="font-heading text-2xl font-bold text-[#1A1A1A] mt-1"
                  >
                    Ready for WhatsApp
                  </h3>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Your {selectedConfig.name} ({selectedTier.name}) estimate of{" "}
                  <strong className="text-[#1A1A1A]">{formattedRange}</strong> for{" "}
                  {selectedLocality.name} has been recorded. Share your floor plan
                  directly with our Hyderabad studio on WhatsApp.
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#1A1A1A] hover:bg-[#C19B6C] hover:text-[#1A1A1A] text-white font-semibold py-3.5 px-5 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open WhatsApp Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            ) : (
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#C19B6C] font-semibold block">
                  TRANSPARENT PRICING ENGINE
                </span>
                <h3
                  id="pricing-engine-modal-title"
                  className="font-heading text-2xl font-bold text-[#1A1A1A] mt-1"
                >
                  Get Exact Floor-Plan Quote
                </h3>

                <div className="mt-4 p-3.5 rounded-xl bg-[#FAF8F5] border border-neutral-200 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="text-neutral-500 block">Selected Package</span>
                    <span className="font-semibold text-[#1A1A1A]">
                      {selectedConfig.name} • {selectedLocality.name} •{" "}
                      {selectedTier.shortLabel}
                    </span>
                  </div>
                  <span className="font-heading font-bold text-sm text-[#B08958] shrink-0">
                    {formattedRange}
                  </span>
                </div>

                <form onSubmit={handleLeadSubmit} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="pricing-lead-name"
                      className="block text-xs font-semibold uppercase tracking-[0.14em] text-neutral-600 mb-1.5"
                    >
                      Your Name *
                    </label>
                    <input
                      id="pricing-lead-name"
                      type="text"
                      required
                      disabled={isSubmitting}
                      placeholder="e.g. Tariq Mansoor"
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      className="w-full rounded-xl border border-neutral-300 focus:border-[#C19B6C] px-4 py-3 text-sm text-[#1A1A1A] placeholder-neutral-400 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pricing-lead-phone"
                      className="block text-xs font-semibold uppercase tracking-[0.14em] text-neutral-600 mb-1.5"
                    >
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="pricing-lead-phone"
                      type="tel"
                      required
                      disabled={isSubmitting}
                      placeholder="+91 98765 43210"
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      className="w-full rounded-xl border border-neutral-300 focus:border-[#C19B6C] px-4 py-3 text-sm text-[#1A1A1A] placeholder-neutral-400 outline-none transition-colors"
                    />
                  </div>

                  {formError && (
                    <p className="text-xs text-red-600 font-medium">{formError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#1A1A1A] hover:bg-[#C19B6C] hover:text-[#1A1A1A] disabled:opacity-70 text-white font-semibold py-4 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Quote...</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4" />
                        <span>Get Exact Quote &amp; Open WhatsApp →</span>
                      </>
                    )}
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center text-xs font-medium text-neutral-500 hover:text-[#B08958] transition-colors pt-1"
                  >
                    Or message us directly on WhatsApp without submitting →
                  </a>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
