import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Executive CRM | Interior Solutions & Constructions",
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
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] antialiased selection:bg-[#C19B6C] selection:text-[#09090B]">
      {children}
    </div>
  );
}
