"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, Lock } from "lucide-react";
import AvailabilityCalendar from "@/components/section/availabilityCalendar";
import { formatEuro, quoteStay, type Pricing } from "@/lib/pricing";
import type { Range, Selection } from "@/lib/stayRange";

const MAX_NIGHTS = 28;

export default function CheckoutForm({
  ranges,
  today,
  pricing,
  initial,
}: {
  ranges: Range[];
  today: string;
  pricing: Pricing;
  initial?: { arrival: string; departure: string };
}) {
  const [selection, setSelection] = useState<Selection>({
    arrival: initial?.arrival ?? null,
    departure: initial?.departure ?? null,
  });
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const { arrival, departure } = selection;
  // Estimation affichée ; le serveur recalcule le montant avant le paiement.
  const quote = useMemo(() => {
    if (!arrival || !departure) return null;
    try {
      return quoteStay(pricing, arrival, departure);
    } catch {
      return null;
    }
  }, [pricing, arrival, departure]);
  const tooLong = quote !== null && quote.nights > MAX_NIGHTS;

  async function pay(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!arrival || !departure) return setError("Choisissez vos dates d'arrivée et de départ dans le calendrier.");
    if (!acceptTerms) return setError("Merci d'accepter les conditions de réservation.");
    setPending(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ arrival, departure, guests, name, email, phone, acceptTerms }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error ?? "Le paiement n'a pas pu être lancé.");
      window.location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Le paiement n'a pas pu être lancé.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={pay} className="grid gap-6 lg:grid-cols-5" noValidate>
      {/* Dates */}
      <div className="card lg:col-span-3">
        <h2 className="mb-4 text-lg font-bold text-[#3a4b3c]">1. Vos dates</h2>
        <AvailabilityCalendar
          ranges={ranges}
          today={today}
          compact
          initialSelection={selection}
          onChange={setSelection}
        />
      </div>

      {/* Coordonnées + récapitulatif */}
      <div className="space-y-6 lg:col-span-2">
        <div className="card space-y-4">
          <h2 className="text-lg font-bold text-[#3a4b3c]">2. Vos coordonnées</h2>
          <div>
            <label htmlFor="guests" className="label-field">Voyageurs</label>
            <select id="guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="input-field">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} voyageur{n > 1 ? "s" : ""}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="name" className="label-field">Nom et prénom</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} autoComplete="name" className="input-field" />
          </div>
          <div>
            <label htmlFor="email" className="label-field">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={200} autoComplete="email" className="input-field" />
          </div>
          <div>
            <label htmlFor="phone" className="label-field">
              Téléphone <span className="font-normal text-[#3a4b3c]/40">(facultatif)</span>
            </label>
            <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} autoComplete="tel" className="input-field" />
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="text-lg font-bold text-[#3a4b3c]">3. Paiement de l&apos;acompte</h2>
          {quote && !tooLong ? (
            <dl className="space-y-2 text-sm text-[#3a4b3c]">
              <div className="flex justify-between gap-4">
                <dt>
                  Hébergement · {quote.nights} nuits
                  {quote.bySeason.length > 1 && (
                    <span className="block text-xs text-[#3a4b3c]/60">
                      {quote.bySeason.map((s) => `${s.nights} n. ${s.label.toLowerCase()}`).join(" + ")}
                    </span>
                  )}
                </dt>
                <dd className="font-semibold">{formatEuro(quote.accommodation)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Forfait ménage</dt>
                <dd className="font-semibold">{formatEuro(quote.cleaningFee)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-gray-100 pt-2">
                <dt className="font-semibold">Total du séjour</dt>
                <dd className="font-bold">{formatEuro(quote.total)}</dd>
              </div>
              <div className="flex justify-between gap-4 rounded-xl bg-[#3a4b3c] px-3 py-2 text-[#EBE2D6]">
                <dt className="font-semibold">Acompte à régler ({quote.depositPercent} %)</dt>
                <dd className="font-bold">{formatEuro(quote.deposit)}</dd>
              </div>
              <p className="text-xs text-[#3a4b3c]/60">
                Solde de {formatEuro(quote.total - quote.deposit)} à régler 30 jours avant l&apos;arrivée. Taxe de séjour en
                sus.
              </p>
            </dl>
          ) : (
            <p className="text-body-sm">
              {tooLong
                ? `Pour un séjour de plus de ${MAX_NIGHTS} nuits, contactez-nous.`
                : "Choisissez vos dates pour voir le prix de votre séjour."}
            </p>
          )}

          <label className="flex items-start gap-3 text-sm text-[#3a4b3c]">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#3a4b3c]"
            />
            <span>
              J&apos;accepte les{" "}
              <Link href="/conditions-generales" target="_blank" className="font-semibold underline underline-offset-2">
                conditions générales de réservation
              </Link>
              .
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending || !quote || tooLong}
            className="btn-primary w-full gap-2 disabled:opacity-50"
          >
            {pending ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />}
            {pending ? "Redirection vers le paiement…" : quote ? `Payer l'acompte de ${formatEuro(quote.deposit)}` : "Payer l'acompte"}
          </button>
          <p className="text-center text-xs text-[#3a4b3c]/50">
            Paiement sécurisé par Stripe. Vos dates sont réservées pendant 30 minutes.
          </p>
        </div>
      </div>
    </form>
  );
}
