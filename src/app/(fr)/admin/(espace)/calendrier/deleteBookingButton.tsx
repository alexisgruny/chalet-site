"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteBookingAction } from "../../actions";

export default function DeleteBookingButton({ id, label }: { id: string; label: string }) {
  const [pending, startTransition] = useTransition();

  function remove() {
    if (!window.confirm(`Libérer les dates ${label} ?`)) return;
    startTransition(async () => {
      const result = await deleteBookingAction(id);
      if (result.error) window.alert(result.error);
    });
  }

  return (
    <button
      type="button"
      onClick={remove}
      disabled={pending}
      aria-label={`Supprimer ${label}`}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
    >
      <Trash2 size={16} /> <span className="hidden sm:inline">{pending ? "Suppression…" : "Supprimer"}</span>
    </button>
  );
}
