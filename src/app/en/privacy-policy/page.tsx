import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

// Traduction de /politique-confidentialite : reporter ici toute modification de la version française.
export const metadata: Metadata = createPageMetadata({
  title: "Privacy policy",
  description:
    "Read the privacy policy of Chalet Jaïa: data collected through the contact form, how long it is kept and how to exercise your GDPR rights.",
  route: "privacy",
  lang: "en",
});

export default function PrivacyPolicyPage() {
  return (
    <>
      <section className="section-green pt-20">
        <div className="container-section">
          <h1 className="text-3xl md:text-5xl font-bold text-white">
            Privacy policy
          </h1>
          <p className="mt-3 text-white/80 text-lg">Last updated 1 June 2025</p>
        </div>
      </section>

      <section className="bg-white text-[#3a4b3c] py-16">
        <div className="container-section space-y-6">

          <p className="text-sm text-muted">
            This is a translation provided for convenience. Only the{" "}
            <Link href={ROUTES.privacy.fr} hrefLang="fr" className="underline hover:text-[#3a4b3c]">
              French version
            </Link>{" "}
            is legally binding.
          </p>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Data collected</h2>
            <p className="text-sm text-muted mb-3">
              When you use the contact form, the following data may be collected:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted">
              <li>Full name (required)</li>
              <li>Email address (required)</li>
              <li>Phone number (optional)</li>
              <li>Planned dates of stay (optional)</li>
              <li>Number of guests (optional)</li>
              <li>Your message (required)</li>
            </ul>
          </div>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Purpose of processing</h2>
            <p className="text-sm text-muted">
              This data is used solely to reply to your enquiries and booking requests. It is neither sold nor
              passed on to third parties, with the exception of the email delivery provider{" "}
              <strong>Resend</strong> (resend.com), which acts as a processor and handles this data under a
              confidentiality agreement.
            </p>
          </div>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Retention period</h2>
            <p className="text-sm text-muted">
              Your data is kept for as long as needed to handle your request, and for no more than 12 months
              after our last exchange.
            </p>
          </div>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Your rights (GDPR)</h2>
            <p className="text-sm text-muted mb-3">
              Under the General Data Protection Regulation (GDPR — EU 2016/679), you have the following rights
              regarding your personal data:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted mb-3">
              <li>Right of access</li>
              <li>Right to rectification</li>
              <li>Right to erasure</li>
              <li>Right to restriction of processing</li>
              <li>Right to data portability</li>
              <li>Right to object</li>
            </ul>
            <p className="text-sm text-muted">
              To exercise these rights, contact us at:{" "}
              <a href="mailto:chaletjaia@gmail.com" className="underline hover:text-[#3a4b3c]">
                chaletjaia@gmail.com
              </a>
            </p>
          </div>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Cookies</h2>
            <p className="text-sm text-muted">
              This website does not use tracking, advertising or analytics cookies. No third-party cookies are
              set while you browse.
            </p>
          </div>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Hosting</h2>
            <p className="text-sm text-muted">
              This website is hosted by <strong>Vercel Inc.</strong>, 340 Pine Street Suite 701,
              San Francisco, CA 94104, USA. Browsing data (server logs) may be stored temporarily on their
              servers, located in Europe or the United States.
            </p>
          </div>

        </div>
      </section>
    </>
  );
}
