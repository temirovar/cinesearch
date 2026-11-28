"use client";

import { ImageOff } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { A11y, FreeMode, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { SlideImage } from "yet-another-react-lightbox";

import "swiper/css";
import "swiper/css/navigation";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { TmdbImage } from "@/components/ui/TmdbImage";
import { buildImageUrl, type ImageSize } from "@/lib/image";
import { fmt } from "@/lib/i18n/format";
import { useI18n } from "@/providers/I18nProvider";
import { useImageBaseUrl } from "@/providers/ImageConfigProvider";

// The lightbox library (JS + CSS) is only downloaded when an image is opened.
const LightboxViewer = dynamic(() => import("./LightboxViewer"), { ssr: false });

export interface GalleryImage {
  path: string;
  width: number;
  height: number;
}

type GalleryKind = "poster" | "backdrop" | "profile";

export interface GallerySection {
  title: string;
  kind: GalleryKind;
  images: GalleryImage[];
}

const SRCSET_SIZES: Record<GalleryKind, { size: ImageSize; width: number }[]> = {
  poster: [
    { size: "w342", width: 342 },
    { size: "w780", width: 780 },
  ],
  profile: [
    { size: "w185", width: 185 },
    { size: "h632", width: 421 },
  ],
  backdrop: [
    { size: "w780", width: 780 },
    { size: "w1280", width: 1280 },
  ],
};

function toSlides(
  images: GalleryImage[],
  kind: GalleryKind,
  baseUrl: string,
  title: string,
): SlideImage[] {
  return images.map((image, index) => {
    const ratio = image.height / image.width;
    return {
      src: buildImageUrl(image.path, "original", baseUrl) ?? "",
      alt: `${title} ${index + 1}`,
      width: image.width,
      height: image.height,
      srcSet: [
        ...SRCSET_SIZES[kind].map(({ size, width }) => ({
          src: buildImageUrl(image.path, size, baseUrl) ?? "",
          width,
          height: Math.round(width * ratio),
        })),
        {
          src: buildImageUrl(image.path, "original", baseUrl) ?? "",
          width: image.width,
          height: image.height,
        },
      ],
    };
  });
}

const PORTRAIT_PREVIEW = 18;

function PortraitGrid({
  section,
  onOpen,
}: {
  section: GallerySection;
  onOpen: (index: number) => void;
}) {
  const { dict } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? section.images : section.images.slice(0, PORTRAIT_PREVIEW);

  return (
    <>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
        {visible.map((image, index) => (
          <li key={image.path}>
            <button
              type="button"
              onClick={() => onOpen(index)}
              className="group relative block aspect-[2/3] w-full overflow-hidden rounded-md bg-surface"
              aria-label={fmt(dict.detail.openImage, {
                section: section.title.toLowerCase(),
                index: index + 1,
                count: section.images.length,
              })}
            >
              <TmdbImage
                path={image.path}
                kind={section.kind === "profile" ? "profile" : "poster"}
                maxSize={section.kind === "profile" ? "h632" : "w500"}
                alt=""
                fill
                sizes="(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 16vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>
      {section.images.length > PORTRAIT_PREVIEW && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-3"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded
            ? dict.common.showFewer
            : fmt(dict.common.showAll, { count: section.images.length })}
        </Button>
      )}
    </>
  );
}

function LandscapeCarousel({
  section,
  onOpen,
}: {
  section: GallerySection;
  onOpen: (index: number) => void;
}) {
  const { dict } = useI18n();
  return (
    <Swiper
      modules={[Navigation, FreeMode, A11y]}
      slidesPerView="auto"
      spaceBetween={12}
      freeMode
      navigation
      a11y={{ containerMessage: section.title }}
      className="swiper-themed"
    >
      {section.images.map((image, index) => (
        <SwiperSlide key={image.path} className="!w-[260px] sm:!w-[340px]">
          <button
            type="button"
            onClick={() => onOpen(index)}
            className="group relative block aspect-video w-full overflow-hidden rounded-md bg-surface"
            aria-label={fmt(dict.detail.openImage, {
              section: section.title.toLowerCase(),
              index: index + 1,
              count: section.images.length,
            })}
          >
            <TmdbImage
              path={image.path}
              kind="backdrop"
              maxSize="w780"
              alt=""
              fill
              sizes="340px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

/** Posters / backdrops / photos with a fullscreen lightbox. */
export function ImageGallery({
  sections,
  title,
}: {
  sections: GallerySection[];
  title: string;
}) {
  const baseUrl = useImageBaseUrl();
  const { dict } = useI18n();
  const [viewer, setViewer] = useState<{ section: number; index: number } | null>(null);
  const nonEmpty = sections.filter((section) => section.images.length > 0);

  if (nonEmpty.length === 0) {
    return <EmptyState compact icon={ImageOff} title={dict.detail.noImages} />;
  }

  const active = viewer ? nonEmpty[viewer.section] : null;

  return (
    <div className="space-y-8">
      {nonEmpty.map((section, sectionIndex) => (
        <section key={section.title} aria-label={section.title}>
          <h3 className="mb-3 text-lg font-semibold text-white">
            {section.title}{" "}
            <span className="text-sm font-normal text-subtle">
              ({section.images.length})
            </span>
          </h3>
          {section.kind === "backdrop" ? (
            <LandscapeCarousel
              section={section}
              onOpen={(index) => setViewer({ section: sectionIndex, index })}
            />
          ) : (
            <PortraitGrid
              section={section}
              onOpen={(index) => setViewer({ section: sectionIndex, index })}
            />
          )}
        </section>
      ))}
      {active && viewer && (
        <LightboxViewer
          open
          index={viewer.index}
          slides={toSlides(
            active.images,
            active.kind,
            baseUrl,
            `${title} ${active.title}`,
          )}
          onClose={() => setViewer(null)}
        />
      )}
    </div>
  );
}
