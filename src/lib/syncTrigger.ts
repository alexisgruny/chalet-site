import "server-only";
import { after } from "next/server";
import { getRedis } from "@/lib/calendar";
import { SITE_URL } from "@/lib/seo";

/**
 * Synchro « à la demande » des calendriers importés.
 *
 * Les tâches planifiées GitHub Actions ne tournent en pratique que toutes les 6 à 9 h sur un
 * dépôt gratuit peu actif. Pour que le calendrier affiché reste frais, chaque affichage du
 * calendrier vérifie l'âge de la dernière synchro et, si elle a plus de STALE_AFTER, relance
 * la route de synchro après l'envoi de la page (aucun ralentissement pour le visiteur).
 */

export const LAST_SYNC_KEY = "calendar:last-sync";
const LOCK_KEY = "calendar:sync-trigger-lock";
const STALE_AFTER_MS = 15 * 60_000;
const LOCK_SECONDS = 5 * 60;

export function scheduleSyncIfStale(): void {
  // Production uniquement (les previews n'ont pas les flux), et jamais pendant le build.
  if (process.env.VERCEL_ENV !== "production" || process.env.NEXT_PHASE === "phase-production-build") return;
  const secret = process.env.CRON_SECRET;
  if (!secret) return;

  after(async () => {
    try {
      const redis = getRedis();
      const lastSync = Number((await redis.get<number>(LAST_SYNC_KEY)) ?? 0);
      if (Date.now() - lastSync < STALE_AFTER_MS) return;
      // Un seul déclenchement à la fois, même si plusieurs visiteurs arrivent ensemble.
      if ((await redis.set(LOCK_KEY, Date.now(), { nx: true, ex: LOCK_SECONDS })) === null) return;

      const res = await fetch(`${SITE_URL}/api/cron/sync-calendars`, {
        headers: { Authorization: `Bearer ${secret}` },
        cache: "no-store",
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) console.error("[sync à la demande] HTTP", res.status);
    } catch (error) {
      console.error("[sync à la demande]", error);
    }
  });
}
