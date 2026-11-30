import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Portal | Interior Solutions & Constructions",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#FFFFFF] text-[#1A1A1A]">{children}</div>;
}
