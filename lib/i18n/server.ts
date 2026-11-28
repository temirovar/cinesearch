import type { Locale } from "./config";
import { getDictionaryFor, type Dictionary } from "./dictionaries";

/** Current locale (English only). */
export async function getLocale(): Promise<Locale> {
  return "en";
}

export async function getI18n(): Promise<{ locale: Locale; dict: Dictionary }> {
  return { locale: "en", dict: getDictionaryFor("en") };
}
