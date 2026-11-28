import { INTL_LOCALE, type Locale } from "./config";

export type PluralForms = {
  one: string;
  few?: string;
  many?: string;
  other: string;
};

type Vars = Record<string, string | number>;

/** Replace `{name}` placeholders: fmt("Hi {name}", { name: "Ann" }). */
export function fmt(template: string, vars: Vars = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

export function formatNumber(value: number, locale: Locale = "en"): string {
  return value.toLocaleString(INTL_LOCALE[locale]);
}

/**
 * English plural formatting.
 */
export function plural(
  locale: Locale,
  count: number,
  forms: PluralForms,
  vars: Vars = {},
): string {
  const category = count === 1 ? "one" : "other";
  const template = forms[category] ?? forms.other;
  return fmt(template, { ...vars, count: formatNumber(count, locale) });
}
