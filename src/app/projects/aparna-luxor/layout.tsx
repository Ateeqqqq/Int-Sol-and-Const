import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aparna Luxor Park Interiors, Kondapur | Turnkey Project Gallery",
  description:
    "Explore bespoke turnkey interiors at Aparna Luxor Park, Kondapur / West Hyderabad—featuring BWP modular kitchens, veneer wardrobes, cove-lit false ceilings, and custom pooja units delivered in 45 days.",
  alternates: {
    canonical: "/projects/aparna-luxor",
  },
  openGraph: {
    title: "Aparna Luxor Park Interiors | West Hyderabad Turnkey Portfolio",
    description:
      "29 finished views of luxury apartment interiors at Aparna Luxor Park, Kondapur by Interior Solutions & Constructions.",
    url: "/projects/aparna-luxor",
  },
};

export default function AparnaLuxorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
