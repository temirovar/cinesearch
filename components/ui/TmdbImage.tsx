"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

import {
  getLoaderSource,
  PLACEHOLDERS,
  type ImageKind,
  type ImageSize,
} from "@/lib/image";
import { cn } from "@/lib/utils";
import { useImageBaseUrl } from "@/providers/ImageConfigProvider";

interface TmdbImageProps extends Omit<
  ImageProps,
  "src" | "alt" | "loader" | "unoptimized"
> {
  /** TMDB `file_path` (e.g. "/abc.jpg"); falsy values render the placeholder. */
  path: string | null | undefined;
  kind: ImageKind;
  alt: string;
  /** Largest TMDB size this image may be requested at. */
  maxSize?: ImageSize;
}

/**
 * next/image for TMDB assets with responsive sizing via the custom loader and an
 * automatic placeholder when the image is missing or fails to load.
 */
export function TmdbImage({
  path,
  kind,
  alt,
  maxSize,
  className,
  ...props
}: TmdbImageProps) {
  const baseUrl = useImageBaseUrl();
  const src = path ? getLoaderSource(path, kind, maxSize, baseUrl) : null;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <Image
        {...props}
        src={PLACEHOLDERS[kind]}
        alt={alt}
        unoptimized
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
