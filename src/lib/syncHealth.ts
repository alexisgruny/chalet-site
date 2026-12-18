import "server-only";
import { Resend } from "resend";
import { getRedis } from "@/lib/calendar";
import { SITE_URL } from "@/lib/seo";

/**
 * Suivi des pannes de synchro iCal.
 *
 * Quand un flux échoue, la dernière version enregistrée reste affichée : le site paraît normal
 * alors que les nouvelles réservations n'arrivent plus. Après ALERT_AFTER de panne continue, le
 * propriétaire reçoit un email (une seule fois par panne) et l'admin affiche un bandeau rouge.
 * Un email de rétablissement part quand le flux répond de nouveau.
 */

const FAILURES_KEY = "calendar:sync-failures";
const ALERTED_KEY = "calendar:sync-alerted";
export const ALERT_AFTER_MS = 24 * 60 * 60_000;

export interface SyncFailure {
  /** Début de la panne (ms). */
  since: number;
  error: string;
}

export interface SyncOutcome {
  source: string;
  ok: boolean;
  error?: string;
}

const dateTime = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

export async function getSyncFailures(): Promise<Record<string, SyncFailure>> {
  return (await getRedis().hgetall<Record<string, SyncFailure>>(FAILURES_KEY)) ?? {};
}

/** Pannes de plus de ALERT_AFTER, triées de la plus ancienne à la plus récente. */
export async function getLongSyncFailures(now = Date.now()): Promise<(SyncFailure & { source: string })[]> {
  return Object.entries(await getSyncFailures())
    .filter(([, failure]) => now - failure.since >= ALERT_AFTER_MS)
    .map(([source, failure]) => ({ source, ...failure }))
    .sort((a, b) => a.since - b.since);
}

/** Enregistre le résultat d'une synchro et envoie les emails de panne ou de rétablissement. */
export async function recordSyncOutcomes(
  outcomes: SyncOutcome[],
  { now = Date.now(), prune = true }: { now?: number; prune?: boolean } = {},
): Promise<void> {
  const redis = getRedis();
  const failures = await getSyncFailures();

  // Un flux retiré de ICAL_IMPORT_URLS ne doit pas laisser une panne fantôme.
  if (prune) {
    const stale = Object.keys(failures).filter((source) => !outcomes.some((o) => o.source === source));
    if (stale.length > 0) {
      await redis.hdel(FAILURES_KEY, ...stale);
      await redis.hdel(ALERTED_KEY, ...stale);
    }
  }

  for (const { source, ok, error } of outcomes) {
    if (ok) {
      if (!failures[source]) continue;
      await redis.hdel(FAILURES_KEY, source);
      // N'annonce le rétablissement que si la panne avait été signalée.
      if ((await redis.hdel(ALERTED_KEY, source)) > 0) {
        await notifyOwner(
          `Synchro ${source} rétablie`,
          `Bonne nouvelle : le calendrier ${source} se synchronise de nouveau avec le site.\n\n` +
            `Les dates affichées sur ${SITE_URL}/tarifs sont à jour.`,
        );
      }
      continue;
    }

    const since = failures[source]?.since ?? now;
    await redis.hset(FAILURES_KEY, { [source]: { since, error: error ?? "erreur inconnue" } });
    if (now - since < ALERT_AFTER_MS) continue;
    // hsetnx garantit un seul email par panne, même si deux synchros tournent en même temps.
    if ((await redis.hsetnx(ALERTED_KEY, source, now)) !== 1) continue;
    const sent = await notifyOwner(
      `⚠️ Calendrier ${source} : synchro en panne`,
      `Le calendrier ${source} ne se synchronise plus avec le site depuis le ${dateTime.format(new Date(since))} ` +
        `(erreur : ${error ?? "inconnue"}).\n\n` +
        `Les réservations faites depuis n'apparaissent pas sur le site : vérifiez vos disponibilités dans ` +
        `${source} avant d'accepter une demande.\n\n` +
        `Cause la plus fréquente : le lien d'export iCal a été régénéré. Envoyez le nouveau lien à votre ` +
        `webmaster pour qu'il le mette à jour.\n\nVous recevrez un email quand la synchro sera rétablie.`,
    );
    // Email non parti : on retentera à la prochaine synchro.
    if (!sent) await redis.hdel(ALERTED_KEY, source);
  }
}

async function notifyOwner(subject: string, text: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error("[sync-alert] email non envoyé : RESEND_API_KEY, CONTACT_EMAIL ou RESEND_FROM_EMAIL manquant");
    return false;
  }
  try {
    const { error } = await new Resend(apiKey).emails.send({ from, to, subject, text });
    if (error) console.error("[sync-alert] Resend :", error);
    return !error;
  } catch (error) {
    console.error("[sync-alert]", error);
    return false;
  }
}
