import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MediaRow } from "@/components/home/MediaRow";
import { DetailSection } from "@/components/media/DetailSection";
import { ExternalLinks } from "@/components/media/ExternalLinks";
import { ImageGallery } from "@/components/media/ImageGallery";
import { SectionError } from "@/components/media/SectionError";
import { FilmographyTable } from "@/components/person/FilmographyTable";
import { PersonHeader } from "@/components/person/PersonHeader";
import { jsonLd, parseRouteId, toGalleryImages } from "@/lib/detail";
import { localizePath } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { buildImageUrl } from "@/lib/image";
import { buildFilmography, getKnownFor } from "@/lib/person";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";
import { popularIds } from "@/lib/static-params";
import {
  dataOrNull,
  expectData,
  getPersonCombinedCredits,
  getPersonDetails,
  getPersonExternalIds,
  getPersonImages,
  getPersonMovieCredits,
  getPersonTVCredits,
  getToday,
} from "@/lib/tmdb";

/** The most popular people are prerendered at build time; others are generated on first visit. */
export function generateStaticParams() {
  return popularIds("person");
}

export async function generateMetadata({
  params,
}: PageProps<"/person/[id]">): Promise<Metadata> {
  const [{ locale, dict }, { id: rawId }] = await Promise.all([getI18n(), params]);
  const id = parseRouteId(rawId);
  if (!id) return { title: dict.meta.personNotFound };

  const result = await getPersonDetails(id, locale);
  if (!result.ok) {
    return {
      title:
        result.error.code === "not_found" ? dict.meta.personNotFound : dict.common.people,
    };
  }

  const person = result.data;
  return buildPageMetadata({
    title: person.name,
    description:
      person.biography || fmt(dict.meta.personDescription, { name: person.name }),
    path: `/person/${person.id}`,
    locale,
    image: buildImageUrl(person.profile_path, "h632"),
    imageAlt: person.name,
    type: "profile",
  });
}

export default async function PersonPage({ params }: PageProps<"/person/[id]">) {
  const [{ locale, dict }, { id: rawId }] = await Promise.all([getI18n(), params]);
  const id = parseRouteId(rawId);
  if (!id) notFound();

  const person = expectData(await getPersonDetails(id, locale));

  const [combinedResult, movieResult, tvResult, imagesResult, externalResult, today] =
    await Promise.all([
      getPersonCombinedCredits(id, locale),
      getPersonMovieCredits(id, locale),
      getPersonTVCredits(id, locale),
      getPersonImages(id),
      getPersonExternalIds(id),
      getToday(),
    ]);

  const knownFor = getKnownFor(dataOrNull(combinedResult), person.known_for_department);
  const filmography = buildFilmography(dataOrNull(movieResult), dataOrNull(tvResult));
  const filmographyFailed = !movieResult.ok && !tvResult.ok;
  const photos = toGalleryImages(dataOrNull(imagesResult)?.profiles, 40);
  const externalIds = dataOrNull(externalResult) ?? { imdb_id: person.imdb_id };

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    url: `${getSiteUrl()}${localizePath(`/person/${person.id}`, locale)}`,
    image: buildImageUrl(person.profile_path, "h632") ?? undefined,
    birthDate: person.birthday ?? undefined,
    deathDate: person.deathday ?? undefined,
    birthPlace: person.place_of_birth ?? undefined,
    jobTitle: person.known_for_department || undefined,
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 pt-24 pb-8 sm:px-6 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      <PersonHeader
        person={person}
        today={today}
        creditCount={filmography.length}
        links={
          <ExternalLinks ids={externalIds} homepage={person.homepage} imdbKind="name" />
        }
      />

      <div className="mt-12 space-y-12">
        {knownFor.length > 0 && (
          <div className="-mx-4 sm:-mx-6 lg:-mx-12">
            <MediaRow title={dict.person.knownFor} items={knownFor} />
          </div>
        )}

        <DetailSection title={dict.person.filmography}>
          {filmographyFailed ? (
            <SectionError what="filmography" />
          ) : (
            <FilmographyTable rows={filmography} />
          )}
        </DetailSection>

        {photos.length > 1 && (
          <DetailSection title={dict.person.photos}>
            <ImageGallery
              title={person.name}
              sections={[
                { title: dict.person.profilePhotos, kind: "profile", images: photos },
              ]}
            />
          </DetailSection>
        )}
      </div>
    </div>
  );
}
