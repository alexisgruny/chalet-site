"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { addBookingAction, type ActionResult } from "../../actions";

const dayFormatter = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const formatDay = (day: string) => dayFormatter.format(new Date(`${day}T00:00:00Z`));

export default function BookingForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(addBookingAction, {});
  const [start, setStart] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.ok) return;
    formRef.current?.reset();
    // Réinitialise le minimum de la date de départ après un ajout réussi.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStart("");
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="start" className="label-field">
            Arrivée (première nuit)
          </label>
          <input
            id="start"
            name="start"
            type="date"
            required
            min={today}
            onChange={(e) => setStart(e.target.value)}
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="end" className="label-field">
            Départ
          </label>
          <input id="end" name="end" type="date" required min={start || today} className="input-field" />
        </div>
      </div>
      <div>
        <label htmlFor="note" className="label-field">
          Note <span className="font-normal text-[#3a4b3c]/40">(visible uniquement ici)</span>
        </label>
        <input
          id="note"
          name="note"
          type="text"
          maxLength={200}
          placeholder="Ex. Famille Martin, 4 pers. — ou « Travaux »"
          className="input-field"
        />
      </div>

      {state.conflicts && (
        <div role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">{state.error}</p>
          <ul className="mt-1 list-disc pl-5">
            {state.conflicts.map((conflict) => (
              <li key={`${conflict.start}-${conflict.source}`}>
                {formatDay(conflict.start)} → {formatDay(conflict.end)} (
                {conflict.source === "direct" ? "bloqué sur le site" : conflict.source})
              </li>
            ))}
          </ul>
          <label className="mt-3 flex items-center gap-2 font-semibold">
            <input type="checkbox" name="force" className="h-4 w-4 accent-[#3a4b3c]" /> Bloquer quand même
          </label>
        </div>
      )}
      {state.error && !state.conflicts && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary gap-2 disabled:opacity-60">
        <CalendarPlus size={18} /> {pending ? "Enregistrement…" : "Bloquer ces dates"}
      </button>
    </form>
  );
}
