import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CostEstimator from "@/components/CostEstimator";

export const metadata: Metadata = {
  title: "Hyderabad Home Interior Cost Calculator (2BHK, 3BHK, 4BHK & Villa)",
  description:
    "Calculate transparent 2BHK, 3BHK, 4BHK, and Triplex Villa turnkey interior design costs in Hyderabad. Instant estimates for modular kitchens, wardrobes, false ceilings, and 3D design.",
  keywords: [
    "Hyderabad home interior cost calculator",
    "2BHK interior cost Hyderabad",
    "3BHK interior design price Hyderabad",
    "4BHK villa turnkey interior estimate",
    "West Hyderabad interior pricing",
  ],
  alternates: {
    canonical: "/cost-estimator",
  },
  openGraph: {
    title: "Hyderabad Home Interior Cost Calculator | 2BHK, 3BHK, 4BHK & Villa",
    description:
      "Get instant turnkey interior design estimates tailored to West Hyderabad apartments and villas.",
    url: "/cost-estimator",
  },
};

export default function CostEstimatorPage() {
  return (
    <div className="w-full min-h-screen bg-white text-[#1A1A1A] flex flex-col justify-between selection:bg-[#C19B6C] selection:text-white">
      {/* Global Navigation Header */}
      <Header />

      {/* Main Content Area with top padding to clear the header */}
      <main className="relative z-10 w-full flex-1 pt-20 sm:pt-24">
        <CostEstimator />
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
