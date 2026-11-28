import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luxury Triplex Villa Interiors, West Hyderabad | Turnkey Portfolio",
  description:
    "Bespoke luxury triplex villa interiors in West Hyderabad featuring double-height living spaces, BWP kitchens, natural veneer wardrobes, cove-lit false ceilings, and custom pooja units.",
  alternates: {
    canonical: "/projects/villa",
  },
  openGraph: {
    title: "Luxury Triplex Villa Interiors | West Hyderabad Turnkey Showcase",
    description:
      "Full-scale villa architecture, civil execution, and bespoke turnkey interiors across West Hyderabad.",
    url: "/projects/villa",
  },
};

export default function VillaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
