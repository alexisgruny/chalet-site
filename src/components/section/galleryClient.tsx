"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
    CATEGORY_LABELS_EN,
    PHOTO_CATEGORIES,
    type GalleryPhoto,
    type PhotoCategory,
} from "@/lib/galleryDefaults";
import type { Lang, Translations } from "@/lib/i18n";

type Category = "Tout" | PhotoCategory;

const categories: Category[] = ["Tout", ...PHOTO_CATEGORIES];

const TEXTS: Translations<{
    imageAlt: string;
    title: string;
    intro: string;
    filters: string;
    photo: string;
    photos: string;
    scrollHint: string;
    filterByRoom: string;
    category: (category: Category) => string;
    openPhoto: string;
    lightbox: string;
    previous: string;
    next: string;
    closeGallery: string;
    close: string;
}> = {
    fr: {
        imageAlt: "Galerie — Chalet Jaïa",
        title: "Photos du Chalet Jaïa",
        intro: "Découvrez le Chalet Jaïa pièce par pièce : séjour, cuisine, chambres et espaces de vie.",
        filters: "Filtres de la galerie",
        photo: "photo",
        photos: "photos",
        scrollHint: "Faites défiler les filtres →",
        filterByRoom: "Filtrer les photos par pièce",
        category: (category) => category,
        openPhoto: "Ouvrir la photo",
        lightbox: "Galerie agrandie",
        previous: "Photo précédente",
        next: "Photo suivante",
        closeGallery: "Fermer la galerie",
        close: "Fermer",
    },
    en: {
        imageAlt: "Gallery — Chalet Jaïa",
        title: "Photos of Chalet Jaïa",
        intro: "Explore Chalet Jaïa room by room: living room, kitchen, bedrooms and living spaces.",
        filters: "Gallery filters",
        photo: "photo",
        photos: "photos",
        scrollHint: "Scroll through the filters →",
        filterByRoom: "Filter photos by room",
        category: (category) => (category === "Tout" ? "All" : CATEGORY_LABELS_EN[category]),
        openPhoto: "Open photo",
        lightbox: "Enlarged gallery",
        previous: "Previous photo",
        next: "Next photo",
        closeGallery: "Close gallery",
        close: "Close",
    },
};

export default function GalleryClient({ photos, lang }: { photos: GalleryPhoto[]; lang: Lang }) {
    const texts = TEXTS[lang];
    const [active, setActive] = useState<Category>("Tout");
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const filtered = useMemo(() => {
        if (active === "Tout") return photos;
        return photos.filter((p) => p.category === active);
    }, [active, photos]);

    const open = (i: number) => setOpenIndex(i);
    const close = () => setOpenIndex(null);

    const prev = () =>
        setOpenIndex((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
    const next = () =>
        setOpenIndex((i) => (i === null ? null : (i + 1) % filtered.length));

    return (
        <>
            {/* Hero */}
            <section className="w-full relative">
                <div className="relative h-[40vh] min-h-[320px] w-full">
                    <Image
                        src="/images/chalet/salon/salon1.jpeg"
                        alt={texts.imageAlt}
                        fill
                        priority
                        className="object-cover"
                        sizes="100vw"
                    />
                    <div className="absolute inset-0 bg-black/50" />
                    <div className="absolute inset-0 flex items-end">
                        <div className="container-section pb-8 space-y-4">
                            <div className="space-y-2">
                                <h1 className="text-3xl md:text-5xl font-bold text-white">
                                    {texts.title}
                                </h1>
                                <p className="text-white/85 text-lg">
                                    {texts.intro}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-[#EBE2D6] py-5 sm:py-6" aria-label={texts.filters}>
                <div className="container-section">
                    <div className="flex items-center justify-between gap-4 mb-3">
                        <p className="text-sm font-semibold text-[#3a4b3c]">
                            {filtered.length} {filtered.length === 1 ? texts.photo : texts.photos}
                        </p>
                        <p className="text-xs text-[#3a4b3c]/60 md:hidden">{texts.scrollHint}</p>
                    </div>
                    <div
                        role="group"
                        aria-label={texts.filterByRoom}
                        className="flex gap-2 overflow-x-auto pb-2 md:flex-wrap md:overflow-visible"
                    >
                        {categories.filter((c) => c === "Tout" || photos.some((p) => p.category === c)).map((c) => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setActive(c)}
                                aria-pressed={active === c}
                                className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition
                                    ${active === c
                                        ? "bg-[#3a4b3c] text-white"
                                        : "bg-white text-[#3a4b3c] hover:bg-[#3a4b3c]/10"
                                    }`}
                            >
                                {texts.category(c)}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Grille premium full width */}
            <div className="w-full px-4 sm:px-6 lg:px-12 pb-14 mt-5 md:mt-8">
                {/* Rangée premium (1 grande + 4 petites) */}
                {filtered.length >= 5 && (
                    <div className="grid gap-3 md:gap-4 md:grid-cols-2 mb-4">
                        {/* grande */}
                        <button
                            onClick={() => open(0)}
                            className="relative overflow-hidden rounded-2xl h-[320px] md:h-[520px] group"
                            aria-label={texts.openPhoto}
                        >
                            <Image
                                src={filtered[0].src}
                                alt={filtered[0].alt}
                                fill
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                                sizes="(max-width: 768px) 100vw, 50vw"
                                priority
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
                        </button>

                        {/* 4 petites */}
                        <div className="grid grid-cols-2 gap-3 md:gap-4">
                            {[1, 2, 3, 4].map((idx) => (
                                <button
                                    key={idx}
                                    onClick={() => open(idx)}
                                    className="relative overflow-hidden rounded-2xl h-[156px] md:h-[252px] group"
                                    aria-label={texts.openPhoto}
                                >
                                    <Image
                                        src={filtered[idx].src}
                                        alt={filtered[idx].alt}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        sizes="(max-width: 768px) 50vw, 25vw"
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Grille standard pour le reste */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                    {filtered.slice(filtered.length >= 5 ? 5 : 0).map((p, i) => {
                        const realIndex = (filtered.length >= 5 ? 5 : 0) + i;
                        return (
                            <button
                                key={`${p.src}-${i}`}
                                onClick={() => open(realIndex)}
                                className="relative aspect-square overflow-hidden rounded-2xl group"
                                aria-label={texts.openPhoto}
                            >
                                <Image
                                    src={p.src}
                                    alt={p.alt}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    sizes="(max-width: 768px) 50vw, 25vw"
                                    loading="lazy"
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Lightbox simple */}
            {openIndex !== null && (
                <div
                    className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-label={texts.lightbox}
                    onClick={close}
                >
                    <div
                        className="relative w-full max-w-5xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative w-full h-[70vh] overflow-hidden rounded-2xl bg-black">
                            <Image
                                src={filtered[openIndex].src}
                                alt={filtered[openIndex].alt}
                                fill
                                className="object-contain"
                                sizes="100vw"
                                priority
                            />
                        </div>

                        <div className="mt-3 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <p className="text-sm opacity-90 truncate">{filtered[openIndex].alt}</p>

                            <div className="flex gap-2 justify-center sm:justify-end flex-shrink-0">
                                <button
                                    onClick={prev}
                                    aria-label={texts.previous}
                                    className="flex-1 sm:flex-none px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-lg"
                                >
                                    ←
                                </button>
                                <button
                                    onClick={next}
                                    aria-label={texts.next}
                                    className="flex-1 sm:flex-none px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-lg"
                                >
                                    →
                                </button>
                                <button
                                    onClick={close}
                                    aria-label={texts.closeGallery}
                                    className="flex-1 sm:flex-none px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium"
                                >
                                    {texts.close}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}