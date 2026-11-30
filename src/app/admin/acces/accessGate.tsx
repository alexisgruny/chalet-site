"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2 } from "lucide-react";
import { accessAction } from "../actions";

type State = "checking" | "no-key" | "error";

export default function AccessGate({ alreadyAdmin, loggedOut }: { alreadyAdmin: boolean; loggedOut: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<State>("checking");
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const key = decodeURIComponent(window.location.hash.slice(1));
    // On retire la clé de la barre d'adresse et de l'historique avant toute autre chose.
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);

    if (!key) {
      if (alreadyAdmin) router.replace("/admin");
      // Le # n'existe que côté navigateur : impossible de le lire pendant le rendu sans écart d'hydratation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      else setState("no-key");
      return;
    }

    accessAction(key).then((result) => {
      if (result.ok) router.replace("/admin");
      else {
        setError(result.error ?? "Accès refusé.");
        setState("error");
      }
    });
  }, [alreadyAdmin, router]);

  if (state === "checking") {
    return (
      <p className="mt-6 flex items-center justify-center gap-2 text-sm text-[#3a4b3c]/70" aria-live="polite">
        <Loader2 size={18} className="animate-spin" /> Ouverture de votre espace…
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-4" aria-live="polite">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3a4b3c]/10 text-[#3a4b3c]">
        <KeyRound size={22} />
      </span>
      {state === "error" && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <p className="text-body-sm">
        {loggedOut && state === "no-key" ? "Vous êtes déconnecté. " : ""}
        Pour accéder à l&apos;espace propriétaire, ouvrez votre <strong>lien d&apos;accès personnel</strong> (gardez-le
        dans vos favoris ou vos notes).
      </p>
      <p className="text-xs text-[#3a4b3c]/50">Lien perdu ou expiré ? Demandez-en un nouveau à votre webmaster.</p>
      <Link href="/" className="inline-block text-sm font-semibold text-[#3a4b3c] hover:underline">
        Retour au site
      </Link>
    </div>
  );
}
