import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Espace propriétaire",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-[calc(100vh-4rem)] bg-[#EBE2D6]" data-footer-tone="green">{children}</div>;
}
