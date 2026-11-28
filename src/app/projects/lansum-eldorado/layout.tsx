import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lansum Eldorado Interiors, Narsingi | Luxury Turnkey Gallery",
  description:
    "Discover bespoke luxury high-rise interiors at Lansum Eldorado, Narsingi, West Hyderabad—BWP marine plywood kitchens, PU wardrobes, false ceiling lighting, and custom pooja mandirs.",
  alternates: {
    canonical: "/projects/lansum-eldorado",
  },
  openGraph: {
    title: "Lansum Eldorado Interiors, Narsingi | West Hyderabad",
    description:
      "16 finished interior design views at Lansum Eldorado, Narsingi by Interior Solutions & Constructions.",
    url: "/projects/lansum-eldorado",
  },
};

export default function LansumEldoradoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
