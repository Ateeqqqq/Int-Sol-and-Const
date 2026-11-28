import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aparna Cyber Heights Interiors, Osman Nagar / Tellapur | Gallery",
  description:
    "Tour completed gated community interiors at Aparna Cyber Heights, Osman Nagar / Tellapur, Hyderabad—modular kitchens, acrylic and veneer wardrobes, cove lighting, and 45-day handover.",
  alternates: {
    canonical: "/projects/aparna-cyber-heights",
  },
  openGraph: {
    title: "Aparna Cyber Heights Interiors | Osman Nagar & Tellapur",
    description:
      "19 finished views of turnkey home interiors at Aparna Cyber Heights, Tellapur corridor.",
    url: "/projects/aparna-cyber-heights",
  },
};

export default function AparnaCyberHeightsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
