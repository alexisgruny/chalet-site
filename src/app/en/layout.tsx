import SiteLayout, { createSiteMetadata } from "@/components/layout/siteLayout";

export const metadata = createSiteMetadata("en");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="en">{children}</SiteLayout>;
}
