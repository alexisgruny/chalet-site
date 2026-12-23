import SiteLayout, { createSiteMetadata } from "@/components/layout/siteLayout";

export const metadata = createSiteMetadata("fr");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="fr">{children}</SiteLayout>;
}
