import GalleryClient from "@/components/section/galleryClient";
import CallToAction from "@/components/section/callToAction";
import { getGallery } from "@/lib/content";
import { localizeAlts } from "@/lib/galleryDefaults";
import type { Lang } from "@/lib/i18n";

export default async function GalleryPage({ lang }: { lang: Lang }) {
  const photos = localizeAlts(await getGallery(), lang);

  return (
    <>
      <GalleryClient photos={photos} lang={lang} />
      <CallToAction lang={lang} />
    </>
  );
}
