import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aparna Zenon Interiors, Puppalaguda / Nanakramguda | Portfolio",
  description:
    "Explore contemporary turnkey interiors at Aparna Zenon, Puppalaguda / Nanakramguda, West Hyderabad—custom BWP kitchens, PU wardrobes, false ceilings, and bespoke pooja units.",
  alternates: {
    canonical: "/projects/aparna-zenon",
  },
  openGraph: {
    title: "Aparna Zenon Interiors | Puppalaguda & Nanakramguda Portfolio",
    description:
      "16 curated views of turnkey apartment interiors at Aparna Zenon, West Hyderabad.",
    url: "/projects/aparna-zenon",
  },
};

export default function AparnaZenonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
