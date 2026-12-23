"use client";

import Image from "next/image";
import { useState } from "react";
import { Mail, Clock, Send, CheckCircle, AlertCircle, ChevronDown } from "lucide-react";
import CallToAction from "@/components/section/callToAction";
import AvailabilityCalendar from "@/components/section/availabilityCalendar";
import type { Lang, Translations } from "@/lib/i18n";
import type { Range } from "@/lib/stayRange";

// ── Infos propriétaires — à personnaliser ──────────────────────────────────
const EMAIL = "chaletjaia@gmail.com";

const TEXTS: Translations<{
  imageAlt: string;
  title: string;
  intro: string;
  details: string;
  availability: string;
  openingHours: string;
  addressNote: string;
  name: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  optional: string;
  dates: string;
  arrival: string;
  departure: string;
  guests: string;
  select: string;
  guestCount: (n: number) => string;
  messagePlaceholder: string;
  sending: string;
  send: string;
  errors: {
    name: string;
    email: string;
    invalidEmail: string;
    message: string;
    dates: string;
    generic: string;
    network: string;
  };
}> = {
  fr: {
    imageAlt: "Contactez le Chalet Jaïa",
    title: "Contactez-nous",
    intro:
      "Une question, une demande de réservation\u00a0? Écrivez-nous, nous vous répondrons personnellement.",
    details: "Nos coordonnées",
    availability: "Disponibilité",
    openingHours: "Lun – Dim, 9 h – 20 h",
    addressNote: "L'adresse exacte du chalet vous sera communiquée avant votre arrivée.",
    name: "Nom complet",
    namePlaceholder: "Jean Dupont",
    emailPlaceholder: "jean@example.com",
    phone: "Téléphone",
    phonePlaceholder: "06 00 00 00 00",
    optional: "facultatif",
    dates: "Vos dates",
    arrival: "Date d'arrivée",
    departure: "Date de départ",
    guests: "Nombre de voyageurs",
    select: "Sélectionner",
    guestCount: (n) => `${n} ${n === 1 ? "personne" : "personnes"}`,
    messagePlaceholder: "Votre demande, question sur le chalet…",
    sending: "Envoi en cours…",
    send: "Envoyer le message",
    errors: {
      name: "Le nom est requis.",
      email: "L'email est requis.",
      invalidEmail: "Email invalide.",
      message: "Le message est requis.",
      dates: "La date de départ doit être après la date d'arrivée.",
      generic: "Une erreur est survenue.",
      network: "Impossible d’envoyer le message. Réessayez plus tard.",
    },
  },
  en: {
    imageAlt: "Contact Chalet Jaïa",
    title: "Contact us",
    intro: "A question or a booking request? Write to us and we will reply to you personally.",
    details: "Contact details",
    availability: "Availability",
    openingHours: "Mon – Sun, 9 am – 8 pm (French time)",
    addressNote: "The exact address of the chalet will be sent to you before you arrive.",
    name: "Full name",
    namePlaceholder: "Jane Smith",
    emailPlaceholder: "jane@example.com",
    phone: "Phone",
    phonePlaceholder: "+44 7000 000000",
    optional: "optional",
    dates: "Your dates",
    arrival: "Arrival date",
    departure: "Departure date",
    guests: "Number of guests",
    select: "Select",
    guestCount: (n) => `${n} ${n === 1 ? "guest" : "guests"}`,
    messagePlaceholder: "Your request, a question about the chalet…",
    sending: "Sending…",
    send: "Send message",
    errors: {
      name: "Please enter your name.",
      email: "Please enter your email address.",
      invalidEmail: "This email address is not valid.",
      message: "Please enter a message.",
      dates: "The departure date must be after the arrival date.",
      generic: "Something went wrong.",
      network: "Your message could not be sent. Please try again later.",
    },
  },
};

// ── Types ──────────────────────────────────────────────────────────────────
type Status = "idle" | "loading" | "success" | "error";

interface FormData {
  name: string;
  email: string;
  phone: string;
  arrival: string;
  departure: string;
  guests: string;
  message: string;
}

const INITIAL: FormData = {
  name: "",
  email: "",
  phone: "",
  arrival: "",
  departure: "",
  guests: "",
  message: "",
};

type FieldErrors = Partial<Record<"name" | "email" | "message", string>>;

// ── Formulaire ─────────────────────────────────────────────────────────────
export default function ContactForm({
  lang,
  initialDates,
  calendar,
}: {
  lang: Lang;
  /** Dates pré-remplies depuis le calendrier des disponibilités (?arrival=…&departure=…). */
  initialDates?: { arrival: string; departure: string };
  /** Périodes occupées ; absent si le calendrier est indisponible (on affiche alors des champs date). */
  calendar?: { ranges: Range[]; today: string };
}) {
  const texts = TEXTS[lang];
  const infos = [
    { icon: Mail, label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
    { icon: Clock, label: texts.availability, value: texts.openingHours, href: null },
  ];
  const [form, setForm] = useState<FormData>({ ...INITIAL, ...initialDates });
  // Incrémenté après un envoi réussi pour remettre le calendrier à zéro.
  const [calendarKey, setCalendarKey] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === "name" || name === "email" || name === "message") {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    let error: string | undefined;
    if (name === "name" && !value.trim()) error = texts.errors.name;
    else if (name === "email") {
      if (!value.trim()) error = texts.errors.email;
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) error = texts.errors.invalidEmail;
    } else if (name === "message" && !value.trim()) error = texts.errors.message;
    setFieldErrors((prev) => ({ ...prev, [name]: error }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors: FieldErrors = {};
    if (!form.name.trim()) errors.name = texts.errors.name;
    if (!form.email.trim()) errors.email = texts.errors.email;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      errors.email = texts.errors.invalidEmail;
    }
    if (!form.message.trim()) errors.message = texts.errors.message;
    setFieldErrors(errors);

    const firstInvalid = (["name", "email", "message"] as const).find(
      (field) => errors[field],
    );
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    if (form.arrival && form.departure && form.departure <= form.arrival) {
      setStatus("error");
      setFeedback(texts.errors.dates);
      document.getElementById("departure")?.focus();
      return;
    }

    setFeedback("");
    setStatus("loading");

    try {
      const res = await fetch(`/api/contact?lang=${lang}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setFeedback(data.message);
        setForm(INITIAL);
        setCalendarKey((key) => key + 1);
        setFieldErrors({});
      } else {
        setStatus("error");
        setFeedback(data.message ?? texts.errors.generic);
      }
    } catch {
      setStatus("error");
      setFeedback(texts.errors.network);
    }
  }

  return (
    <>
      {/* ── Hero ── */}
      <section className="w-full relative">
        <div className="relative h-[40vh] min-h-[320px] w-full">
          <Image
            src="/images/chalet/cuisine/cuisine1.jpg"
            alt={texts.imageAlt}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-0 flex items-end">
            <div className="container-section pb-10">
              <h1 className="text-3xl md:text-5xl font-bold text-white">
                {texts.title}
              </h1>
              <p className="mt-2 text-white/85 text-lg max-w-xl">
                {texts.intro}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Contenu ── */}
      <section className="section-beige">
        <div className="container-section">
          <div className="grid gap-10 lg:grid-cols-3">

            {/* Infos de contact */}
            <div className="space-y-6 order-2 lg:order-1">
              <h2 className="title-section-beige !mb-4">{texts.details}</h2>

              {infos.map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-[#3a4b3c]/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="h-5 w-5 text-[#3a4b3c]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#3a4b3c]/50">
                      {label}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className="font-medium text-[#3a4b3c] hover:underline"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="font-medium text-[#3a4b3c]">{value}</p>
                    )}
                  </div>
                </div>
              ))}

              <div className="card mt-6 text-sm text-muted space-y-2">
                <p>
                  {texts.addressNote}
                </p>
              </div>
            </div>

            {/* Formulaire */}
            <div className="lg:col-span-2 order-1 lg:order-2">
              <div className="card">

                {/* Feedback succès */}
                {status === "success" && (
                  <div role="status" aria-live="polite" className="mb-6 flex items-center gap-3 rounded-xl bg-green-50 border border-green-200 p-4 text-green-800">
                    <CheckCircle className="h-5 w-5 flex-shrink-0" />
                    <p className="text-sm font-medium">{feedback}</p>
                  </div>
                )}

                {/* Feedback erreur */}
                {status === "error" && (
                  <div role="alert" aria-live="assertive" className="mb-6 flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-red-800">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    <p className="text-sm font-medium">{feedback}</p>
                  </div>
                )}

                <form id="formulaire" onSubmit={handleSubmit} className="space-y-5 scroll-mt-24" noValidate>

                  {/* Nom + Email */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className="label-field">
                        {texts.name} <span className="text-red-400">*</span>
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        maxLength={100}
                        autoComplete="name"
                        value={form.name}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? "name-error" : undefined}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder={texts.namePlaceholder}
                        className="input-field"
                      />
                      {fieldErrors.name && (
                        <p id="name-error" className="mt-1 text-xs text-red-500">{fieldErrors.name}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="email" className="label-field">
                        Email <span className="text-red-400">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        maxLength={254}
                        autoComplete="email"
                        value={form.email}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? "email-error" : undefined}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder={texts.emailPlaceholder}
                        className="input-field"
                      />
                      {fieldErrors.email && (
                        <p id="email-error" className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Téléphone */}
                  <div>
                    <label htmlFor="phone" className="label-field">
                      {texts.phone} <span className="text-[#3a4b3c]/40 font-normal">({texts.optional})</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      maxLength={30}
                      autoComplete="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder={texts.phonePlaceholder}
                      className="input-field"
                    />
                  </div>

                  {/* Dates : calendrier des disponibilités, ou champs date si le calendrier est indisponible */}
                  {calendar ? (
                    <fieldset>
                      <legend className="label-field">
                        {texts.dates} <span className="text-[#3a4b3c]/40 font-normal">({texts.optional})</span>
                      </legend>
                      <AvailabilityCalendar
                        key={calendarKey}
                        ranges={calendar.ranges}
                        today={calendar.today}
                        lang={lang}
                        compact
                        initialSelection={{
                          arrival: form.arrival || null,
                          departure: form.departure || null,
                        }}
                        onChange={({ arrival, departure }) =>
                          setForm((prev) => ({ ...prev, arrival: arrival ?? "", departure: departure ?? "" }))
                        }
                      />
                    </fieldset>
                  ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="arrival" className="label-field">
                        {texts.arrival} <span className="text-[#3a4b3c]/40 font-normal">({texts.optional})</span>
                      </label>
                      <input
                        id="arrival"
                        name="arrival"
                        type="date"
                        max={form.departure || undefined}
                        value={form.arrival}
                        onChange={handleChange}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="departure" className="label-field">
                        {texts.departure} <span className="text-[#3a4b3c]/40 font-normal">({texts.optional})</span>
                      </label>
                      <input
                        id="departure"
                        name="departure"
                        type="date"
                        min={form.arrival || undefined}
                        value={form.departure}
                        onChange={handleChange}
                        className="input-field"
                      />
                    </div>
                  </div>
                  )}

                  {/* Nombre de voyageurs */}
                  <div>
                    <label htmlFor="guests" className="label-field">
                      {texts.guests} <span className="text-[#3a4b3c]/40 font-normal">({texts.optional})</span>
                    </label>
                    <div className="relative">
                      <select
                        id="guests"
                        name="guests"
                        value={form.guests}
                        onChange={handleChange}
                        className="input-field appearance-none pr-10"
                      >
                        <option value="">{texts.select}</option>
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {texts.guestCount(n)}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3a4b3c]/40" />
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="message" className="label-field">
                      Message <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      maxLength={3000}
                      value={form.message}
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={fieldErrors.message ? "message-error" : undefined}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder={texts.messagePlaceholder}
                      className="input-field resize-none"
                    />
                    {fieldErrors.message && (
                      <p id="message-error" className="mt-1 text-xs text-red-500">{fieldErrors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {status === "loading" ? (
                      <>
                        <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                        {texts.sending}
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        {texts.send}
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CallToAction hideContact lang={lang} />
    </>
  );
}
