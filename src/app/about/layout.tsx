import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Rehan Ahmed & Hyderabad Interior Studio",
  description:
    "Founded by Rehan Ahmed in Tolichowki, Hyderabad, Interior Solutions & Constructions has delivered 180+ luxury residential interiors and villas across West Hyderabad with a guaranteed 45-day turnkey handover.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Interior Solutions & Constructions | Tolichowki, Hyderabad",
    description:
      "12+ years of architectural interior mastery by Rehan Ahmed. 180+ homes delivered across Jubilee Hills, Banjara Hills, Narsingi, and Kokapet.",
    url: "/about",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
