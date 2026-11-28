"use client";

import { createContext, useContext, type ReactNode } from "react";

import { DEFAULT_IMAGE_BASE_URL } from "@/lib/image";

const ImageBaseContext = createContext<string>(DEFAULT_IMAGE_BASE_URL);

/** Shares TMDB's `images.secure_base_url` (from `/configuration`) with client components. */
export function ImageConfigProvider({
  baseUrl,
  children,
}: {
  baseUrl: string;
  children: ReactNode;
}) {
  return (
    <ImageBaseContext.Provider value={baseUrl}>{children}</ImageBaseContext.Provider>
  );
}

export function useImageBaseUrl(): string {
  return useContext(ImageBaseContext);
}
