"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import type { ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

import { I18nProvider } from "./I18nProvider";
import { ImageConfigProvider } from "./ImageConfigProvider";
import { QueryProvider } from "./QueryProvider";
import { StoreHydration } from "./StoreHydration";
import { ToastProvider } from "./ToastProvider";
import { TrailerProvider } from "./TrailerProvider";

export function AppProviders({
  imageBaseUrl,
  children,
}: {
  locale?: Locale;
  dict?: Dictionary;
  imageBaseUrl: string;
  children: ReactNode;
}) {
  return (
    <I18nProvider>
      {/* LazyMotion + `m` components ship only the DOM animation features we use. */}
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <QueryProvider>
            <ImageConfigProvider baseUrl={imageBaseUrl}>
              <ToastProvider>
                <TrailerProvider>
                  {children}
                  <StoreHydration />
                </TrailerProvider>
              </ToastProvider>
            </ImageConfigProvider>
          </QueryProvider>
        </MotionConfig>
      </LazyMotion>
    </I18nProvider>
  );
}
