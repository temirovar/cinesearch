"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";
import en, { type Dictionary } from "@/lib/i18n/dictionaries/en";

interface I18nValue {
  locale: Locale;
  dict: Dictionary;
}

const DEFAULT_VALUE: I18nValue = {
  locale: "en",
  dict: en,
};

const I18nContext = createContext<I18nValue>(DEFAULT_VALUE);

/** Shares the English dictionary and locale with client components. */
export function I18nProvider({
  locale = "en",
  dict = en,
  children,
}: Partial<I18nValue> & { children: ReactNode }) {
  return <I18nContext.Provider value={{ locale, dict }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext) ?? DEFAULT_VALUE;
}

export function useLocale(): Locale {
  return "en";
}
