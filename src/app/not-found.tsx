import Link from "next/link";
import { MapPin } from "lucide-react";

export const metadata = {
  title: "Page introuvable",
};

export default function NotFound() {
  return (
    <section className="section-green min-h-[70vh] flex items-center">
      <div className="container-section text-center">
        <p className="text-8xl font-bold text-white/10 select-none">404</p>

        <div className="mt-4 flex justify-center">
          <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center">
            <MapPin className="h-7 w-7 text-[#EBE2D6]" />
          </div>
        </div>

        <h1 className="mt-4 text-2xl md:text-3xl font-bold text-white">
          Page introuvable
        </h1>
        <p className="mt-3 text-white/70 max-w-md mx-auto">
          Cette page n&apos;existe pas ou a été déplacée. Revenez à l&apos;accueil pour
          explorer le chalet.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="btn-secondary">
            Retour à l&apos;accueil
          </Link>
          <Link href="/contact" className="inline-flex items-center justify-center rounded-full border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10">
            Nous contacter
          </Link>
        </div>
      </div>
    </section>
  );
}
