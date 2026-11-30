import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";
import { getRedis } from "@/lib/calendar";
import { DEFAULT_GALLERY, withDescriptiveAlts, type GalleryPhoto } from "@/lib/galleryDefaults";
import { DEFAULT_PRICING, type Pricing } from "@/lib/pricing";

/**
 * Contenu modifiable depuis l'admin (tarifs, galerie), stocké dans Redis.
 * Tant que rien n'a été enregistré, ou si Redis est indisponible, on affiche
 * le contenu d'origine du site.
 */

const PRICING_KEY = "content:pricing";
const GALLERY_KEY = "content:gallery";
export const PRICING_TAG = "pricing";
export const GALLERY_TAG = "gallery";

async function readOr<T>(key: string, fallback: T): Promise<T> {
  try {
    return (await getRedis().get<T>(key)) ?? fallback;
  } catch (error) {
    console.error(`[content] lecture de ${key} impossible :`, error);
    return fallback;
  }
}

// ── Lecture (publique, mise en cache) ──────────────────────────────────────

export const getPricing = unstable_cache(() => readOr<Pricing>(PRICING_KEY, DEFAULT_PRICING), ["pricing"], {
  tags: [PRICING_TAG],
  revalidate: 3600,
});

export const getGallery = unstable_cache(
  async () => withDescriptiveAlts(await readOr<GalleryPhoto[]>(GALLERY_KEY, DEFAULT_GALLERY)),
  ["gallery"],
  { tags: [GALLERY_TAG], revalidate: 3600 },
);

// ── Lecture admin (sans cache) et écriture ─────────────────────────────────

export function getPricingFresh(): Promise<Pricing> {
  return readOr<Pricing>(PRICING_KEY, DEFAULT_PRICING);
}

export async function getGalleryFresh(): Promise<GalleryPhoto[]> {
  return (await getRedis().get<GalleryPhoto[]>(GALLERY_KEY)) ?? DEFAULT_GALLERY;
}

export async function savePricing(pricing: Pricing): Promise<void> {
  await getRedis().set(PRICING_KEY, pricing);
  revalidateTag(PRICING_TAG, { expire: 0 });
}

export async function saveGallery(photos: GalleryPhoto[]): Promise<void> {
  await getRedis().set(GALLERY_KEY, photos);
  revalidateTag(GALLERY_TAG, { expire: 0 });
}
