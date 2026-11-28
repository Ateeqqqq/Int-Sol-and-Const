import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aparna Bion Interiors, Hyderabad | Contemporary Turnkey Residence",
  description:
    "View luxury residential interiors for Aparna Bion, Hyderabad—custom BWP marine-plywood kitchens, PU and acrylic wardrobes, false ceiling cove lighting, and 45-day turnkey handover.",
  alternates: {
    canonical: "/projects/aparna-bion",
  },
  openGraph: {
    title: "Aparna Bion Interiors | Hyderabad Turnkey Portfolio",
    description:
      "Bespoke modular woodwork, architectural false ceilings, and turnkey interiors for Aparna Bion, Hyderabad.",
    url: "/projects/aparna-bion",
  },
};

export default function AparnaBionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
