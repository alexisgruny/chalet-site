import { toneClasses, type Tone } from "@/lib/tone";
import Image from "next/image";
import { getGallery } from "@/lib/content";
import { localizeAlts } from "@/lib/galleryDefaults";
import type { Lang } from "@/lib/i18n";

/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default async function GalleryPreview({ tone = "beige", lang }: { tone?: Tone; lang: Lang }) {
    const gallery = localizeAlts(await getGallery(), lang);
    const featured = gallery.filter((photo) => photo.featured);
    // Les photos marquées d'une étoile dans l'admin, complétées par les premières de la galerie.
    const preview = [...featured, ...gallery.filter((photo) => !photo.featured)].slice(0, 4);

    return (
        <section className={toneClasses(tone).section}>
            <div className="container-section">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
                    {preview.map((photo, i) => (
                        <div
                            key={photo.id}
                            className={`aspect-square overflow-hidden rounded-xl group ${i >= 2 ? "hidden md:block" : ""}`}
                        >
                            <Image
                                src={photo.src}
                                alt={photo.alt}
                                width={600}
                                height={600}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                sizes="(max-width: 768px) 50vw, 25vw"
                                priority={i === 0}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}