"use client";

import dynamic from "next/dynamic";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import ServicesTicker from "@/components/ServicesTicker";
import ConversionStrip from "@/components/ConversionStrip";
import AnimatedDivider from "@/components/AnimatedDivider";

const PortfolioGrid = dynamic(() => import("@/components/PortfolioGrid"));
const VideoShowcase = dynamic(() => import("@/components/VideoShowcase"));
const BlueprintSection = dynamic(() => import("@/components/BlueprintSection"));
const BeforeAfterSlider = dynamic(
  () => import("@/components/BeforeAfterSlider"),
  { ssr: false }
);
const ProcessTimeline = dynamic(() => import("@/components/ProcessTimeline"));
const ScrollingGallery = dynamic(
  () => import("@/components/ScrollingGallery"),
  { ssr: false }
);
const Services = dynamic(() => import("@/components/Services"));
const PricingEngine = dynamic(() => import("@/components/PricingEngine"), {
  ssr: false,
});
const ContactForm = dynamic(() => import("@/components/ContactForm"));
const GoogleReviewsMarquee = dynamic(
  () => import("@/components/GoogleReviewsMarquee")
);

export default function HomePage() {
  return (
    <div className="w-full flex flex-col bg-white text-[#1A1A1A]">
      {/* Global Navigation Header */}
      <Header />

      {/* Main Page Canvas */}
      <main className="relative z-10 w-full flex-1">
        {/* 1. Full-Width Editorial Hero Section */}
        <HeroSection />

        {/* 1.5. Continuous RTL Architectural Services Ticker */}
        <ServicesTicker />

        {/* Animated Drawing Divider: Hero -> Portfolio */}
        <AnimatedDivider label="Selected Projects" />

        {/* 3. Full-Width Portfolio Showcase */}
        <PortfolioGrid />

        {/* Animated Drawing Divider: Portfolio -> Video Showcase */}
        <AnimatedDivider label="Living Motion" />

        {/* 4. Cinematic Motion Video Showcase */}
        <VideoShowcase />

        {/* Animated Drawing Divider: Video -> Blueprint */}
        <AnimatedDivider label="2D Detailing" />

        {/* 4.4. 2D Detailing & Blueprint Section */}
        <BlueprintSection />

        {/* Inline Conversion Strip: Below 2D Blueprint */}
        <ConversionStrip
          badge="2D / 3D ARCHITECTURAL BLUEPRINTS"
          hook="Have a floor plan ready? Get a tailored 2D/3D layout & quote from our principal architects."
          subhook="Complete spatial planning, false ceiling CAD, electrical layouts, and modular detailing across Hyderabad."
        />

        {/* Animated Drawing Divider: Blueprint -> Transformation */}
        <AnimatedDivider label="Transformation" />

        {/* 4.5. Before & After Interactive Showcase */}
        <BeforeAfterSlider />

        {/* Animated Drawing Divider: Transformation -> Methodology */}
        <AnimatedDivider label="Methodology" />

        {/* 4.6. Process Timeline: From Vision to Sanctuary */}
        <ProcessTimeline />

        {/* Inline Conversion Strip: Below Process Timeline */}
        <ConversionStrip
          badge="DELIBERATE TURNKEY JOURNEY"
          hook="Ready to turn your aspirations into built reality? Book a free site consultation."
          subhook="From initial discovery to final reveal in Tolichowki, Jubilee Hills, Banjara Hills & HITEC City."
        />

        {/* Animated Drawing Divider: Methodology -> Gallery */}
        <AnimatedDivider label="Curated Gallery" />

        {/* 4.7. Auto-Scrolling Portfolio Gallery & Lightbox */}
        <ScrollingGallery />

        {/* Inline Conversion Strip: Below Scrolling Gallery */}
        <ConversionStrip
          badge="BESPOKE RESIDENTIAL FINISHES"
          hook="Inspired by our custom joinery & living spaces? Discuss your floor plan with our designers."
          subhook="Premium acrylics, Italian marble accents, veneer millwork, and high-efficiency modular kitchens."
        />

        {/* Animated Drawing Divider: Gallery -> Core Spaces */}
        <AnimatedDivider label="Core Spaces" />

        {/* 5. Core Services Component (Living, Bedroom, Dining, Kitchen, Accent) */}
        <Services />

        {/* Inline Conversion Strip: Below Core Living Spaces */}
        <ConversionStrip
          badge="HYDERABAD INTERIOR EXPERTISE"
          hook="Transform your apartment, villa, or boutique office with our turnkey delivery team."
          subhook="Full 3D visualization, transparent billing, and dedicated architectural site supervision."
        />

        {/* Animated Drawing Divider: Services -> Estimator */}
        <AnimatedDivider label="Instant Estimate" />

        {/* 5.5 Transparent Pricing Engine */}
        <PricingEngine />

        {/* Animated Drawing Divider: Estimator -> Contact */}
        <AnimatedDivider label="Consultation Desk" />

        {/* 6. Concierge Desk Client Intake Form */}
        <ContactForm />

        {/* Animated Drawing Divider: Contact -> Verified Google Reviews */}
        <AnimatedDivider label="Client Voices" />

        {/* 7. Verified Google Reviews Auto-Scrolling Marquee */}
        <GoogleReviewsMarquee />
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
