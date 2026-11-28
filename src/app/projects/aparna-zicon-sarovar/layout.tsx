import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aparna Sarovar Zicon Interiors, Nallagandla | Turnkey Showcase",
  description:
    "Discover completed turnkey apartment interiors at Aparna Sarovar Zicon, Nallagandla, West Hyderabad—BWP modular kitchens, acrylic wardrobes, custom pooja mandirs, and false ceilings.",
  alternates: {
    canonical: "/projects/aparna-zicon-sarovar",
  },
  openGraph: {
    title: "Aparna Sarovar Zicon, Nallagandla | Turnkey Interior Portfolio",
    description:
      "22 completed interior views at Aparna Sarovar Zicon, Nallagandla by Interior Solutions & Constructions.",
    url: "/projects/aparna-zicon-sarovar",
  },
};

export default function AparnaZiconSarovarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
