"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchTrailer } from "@/lib/api-client";
import { useLocale } from "@/providers/I18nProvider";
import { useTrailerContext } from "@/providers/TrailerProvider";
import type { MediaType } from "@/types/tmdb";

/** Open/close the global trailer modal. */
export function useTrailer() {
  return useTrailerContext();
}

/**
 * Lazily resolves the best trailer for a title. Only runs while `enabled`
 * (i.e. after the user pressed "Play Trailer"), never on card render.
 */
export function useTrailerVideo(
  mediaType: MediaType | undefined,
  id: number | undefined,
  enabled: boolean,
) {
  const locale = useLocale();
  return useQuery({
    queryKey: ["trailer", locale, mediaType, id],
    queryFn: ({ signal }) =>
      fetchTrailer(mediaType as MediaType, id as number, locale, signal),
    enabled: enabled && Boolean(mediaType) && Boolean(id),
    staleTime: 60 * 60 * 1000,
  });
}
