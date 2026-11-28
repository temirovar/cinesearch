import type { Locale } from "../config";

import en, { type Dictionary } from "./en";

/** Server-side lookup. Returns the English dictionary. */
export function getDictionaryFor(locale?: Locale): Dictionary {
  void locale;
  return en;
}

export { en };
export type { Dictionary };
