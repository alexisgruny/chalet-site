import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";
import { getBlockedRanges } from "@/lib/calendar";
import { parisToday } from "@/lib/icalImport";
import type { Range } from "@/lib/stayRange";

export const AVAILABILITY_TAG = "availability";

const getCachedRanges = unstable_cache(getBlockedRanges, ["blocked-ranges"], {
  tags: [AVAILABILITY_TAG],
  revalidate: 300,
});

/**
 * Plages occupées pour l'affichage public (mises en cache 5 min, invalidées à chaque
 * synchro ou modification). `null` si Redis est indisponible.
 */
export async function getPublicAvailability(): Promise<{ ranges: Range[]; today: string } | null> {
  const today = parisToday();
  try {
    return { ranges: await getCachedRanges(today), today };
  } catch (error) {
    console.error("[availability]", error);
    return null;
  }
}

/** À appeler après toute écriture des périodes bloquées. */
export function invalidateAvailability(): void {
  revalidateTag(AVAILABILITY_TAG, { expire: 0 });
}
