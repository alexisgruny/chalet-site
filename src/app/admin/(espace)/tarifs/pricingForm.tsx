"use client";

import { useState, useTransition } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { formatEuro, type DateRange, type Pricing, type Season } from "@/lib/pricing";
import { savePricingAction, type ActionResult } from "../../actions";

function AmountField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="label-field">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
          className="input-field pr-9"
          required
        />
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-[#3a4b3c]/50">€</span>
      </div>
    </div>
  );
}

/** Plages de dates d'une saison (utilisées pour calculer le prix des réservations en ligne). */
function SeasonDates({
  index,
  dates,
  isDefault,
  onChange,
}: {
  index: number;
  dates: DateRange[];
  isDefault: boolean;
  onChange: (dates: DateRange[]) => void;
}) {
  return (
    <div className="space-y-2 border-t border-gray-100 pt-3">
      <p className="label-field mb-0">Dates de la saison</p>
      {dates.length === 0 && (
        <p className="text-xs text-[#3a4b3c]/60">
          {isDefault
            ? "Aucune date : cette saison s'applique à toutes les nuits non couvertes par une autre saison."
            : "Aucune date : cette saison ne sera jamais appliquée aux réservations en ligne."}
        </p>
      )}
      {dates.map((range, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            type="date"
            aria-label={`Début de la plage ${i + 1}`}
            value={range.start}
            onChange={(e) => onChange(dates.map((r, j) => (j === i ? { ...r, start: e.target.value } : r)))}
            className="input-field px-2 py-2 text-xs"
            required
          />
          <span className="text-xs text-[#3a4b3c]/50">→</span>
          <input
            type="date"
            aria-label={`Fin de la plage ${i + 1} (jour de départ)`}
            value={range.end}
            min={range.start || undefined}
            onChange={(e) => onChange(dates.map((r, j) => (j === i ? { ...r, end: e.target.value } : r)))}
            className="input-field px-2 py-2 text-xs"
            required
          />
          <button
            type="button"
            onClick={() => onChange(dates.filter((_, j) => j !== i))}
            className="shrink-0 rounded-full p-2 text-red-700 transition hover:bg-red-50"
            aria-label={`Supprimer la plage ${i + 1}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button
        type="button"
        id={`add-dates-${index}`}
        onClick={() => onChange([...dates, { start: "", end: "" }])}
        className="inline-flex items-center gap-1 text-xs font-semibold text-[#3a4b3c] hover:underline"
      >
        <Plus size={14} /> Ajouter une période
      </button>
    </div>
  );
}

export default function PricingForm({ initial }: { initial: Pricing }) {
  const [pricing, setPricing] = useState(initial);
  const [supplements, setSupplements] = useState(initial.supplements.join("\n"));
  const [result, setResult] = useState<ActionResult>({});
  const [pending, startTransition] = useTransition();
  const [dirty, setDirty] = useState(false);

  function updateSeason(index: number, changes: Partial<Season>) {
    setDirty(true);
    setPricing((current) => ({
      ...current,
      seasons: current.seasons.map((season, i) => {
        if (changes.highlight) return { ...season, highlight: i === index };
        return i === index ? { ...season, ...changes } : season;
      }),
    }));
  }

  function addSeason() {
    setDirty(true);
    setPricing((current) => ({
      ...current,
      seasons: [...current.seasons, { label: "Nouvelle saison", period: "", week: 0, weekend: 0, extraNight: 0, highlight: false }],
    }));
  }

  function removeSeason(index: number) {
    if (!window.confirm(`Supprimer la saison « ${pricing.seasons[index].label} » ?`)) return;
    setDirty(true);
    setPricing((current) => ({ ...current, seasons: current.seasons.filter((_, i) => i !== index) }));
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const next = await savePricingAction({ ...pricing, supplements: supplements.split("\n") });
      setResult(next);
      if (next.ok) setDirty(false);
    });
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3">
        {pricing.seasons.map((season, index) => (
          <fieldset key={index} className={`card space-y-4 ${season.highlight ? "ring-2 ring-[#3a4b3c]" : ""}`}>
            <legend className="sr-only">Saison {index + 1}</legend>
            <div>
              <label htmlFor={`label-${index}`} className="label-field">
                Nom de la saison
              </label>
              <input
                id={`label-${index}`}
                value={season.label}
                maxLength={120}
                required
                onChange={(e) => updateSeason(index, { label: e.target.value })}
                className="input-field font-semibold"
              />
            </div>
            <div>
              <label htmlFor={`period-${index}`} className="label-field">
                Période
              </label>
              <input
                id={`period-${index}`}
                value={season.period}
                maxLength={120}
                placeholder="Ex. Vacances scolaires"
                onChange={(e) => updateSeason(index, { period: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <AmountField id={`week-${index}`} label="Semaine" value={season.week} onChange={(week) => updateSeason(index, { week })} />
              <AmountField
                id={`weekend-${index}`}
                label="Week-end"
                value={season.weekend}
                onChange={(weekend) => updateSeason(index, { weekend })}
              />
            </div>
            <AmountField
              id={`extra-${index}`}
              label="Nuit supplémentaire"
              value={season.extraNight}
              onChange={(extraNight) => updateSeason(index, { extraNight })}
            />
            <SeasonDates
              index={index}
              dates={season.dates ?? []}
              isDefault={index === 0}
              onChange={(dates) => updateSeason(index, { dates })}
            />
            <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-[#3a4b3c]">
                <input
                  type="radio"
                  name="highlight"
                  checked={season.highlight}
                  onChange={() => updateSeason(index, { highlight: true })}
                  className="h-4 w-4 accent-[#3a4b3c]"
                />
                « Le plus demandé »
              </label>
              {pricing.seasons.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSeason(index)}
                  className="rounded-full p-2 text-red-700 transition hover:bg-red-50"
                  aria-label={`Supprimer la saison ${season.label}`}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </fieldset>
        ))}
      </div>

      {pricing.seasons.length < 6 && (
        <button
          type="button"
          onClick={addSeason}
          className="inline-flex items-center gap-2 rounded-full border border-[#3a4b3c]/20 bg-white px-4 py-2 text-sm font-semibold text-[#3a4b3c] transition hover:border-[#3a4b3c]/50"
        >
          <Plus size={16} /> Ajouter une saison
        </button>
      )}

      <div className="card grid gap-6 md:grid-cols-[220px_1fr]">
        <div className="space-y-4">
          <AmountField
            id="cleaning"
            label="Forfait ménage"
            value={pricing.cleaningFee}
            onChange={(cleaningFee) => {
              setDirty(true);
              setPricing((current) => ({ ...current, cleaningFee }));
            }}
          />
          <div>
            <label htmlFor="deposit" className="label-field">
              Acompte en ligne
            </label>
            <div className="relative">
              <input
                id="deposit"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={1}
                value={pricing.depositPercent ?? 30}
                onChange={(e) => {
                  setDirty(true);
                  setPricing((current) => ({ ...current, depositPercent: e.target.value === "" ? NaN : Number(e.target.value) }));
                }}
                className="input-field pr-9"
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-[#3a4b3c]/50">%</span>
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="supplements" className="label-field">
            Autres suppléments <span className="font-normal text-[#3a4b3c]/40">(un par ligne)</span>
          </label>
          <textarea
            id="supplements"
            rows={4}
            value={supplements}
            onChange={(e) => {
              setDirty(true);
              setSupplements(e.target.value);
            }}
            className="input-field resize-y"
          />
          <p className="mt-1 text-xs text-[#3a4b3c]/50">
            Le forfait ménage ({Number.isFinite(pricing.cleaningFee) ? formatEuro(pricing.cleaningFee) : "—"}) est ajouté
            automatiquement en tête de liste.
          </p>
        </div>
      </div>

      <div className="sticky bottom-4 z-20 flex flex-col items-start gap-3 rounded-2xl bg-white/95 p-4 shadow-lg ring-1 ring-black/5 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div aria-live="polite" className="text-sm">
          {result.error && <p className="text-red-700">{result.error}</p>}
          {result.ok && !dirty && <p className="text-green-800">{result.message}</p>}
          {dirty && <p className="text-[#3a4b3c]/70">Modifications non enregistrées</p>}
        </div>
        <button type="submit" disabled={pending || !dirty} className="btn-primary gap-2 disabled:opacity-50">
          <Save size={18} /> {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
