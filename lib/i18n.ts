export type Locale = "sv" | "en";

export const LANGUAGE_COOKIE = "bokforingsmatchen-language";
export const DEFAULT_LOCALE: Locale = "sv";

export function isLocale(value: unknown): value is Locale {
  return value === "sv" || value === "en";
}

export function localeTag(locale: Locale): "sv-SE" | "en-GB" {
  return locale === "en" ? "en-GB" : "sv-SE";
}

export function createTranslator(locale: Locale) {
  return (swedish: string, english: string): string =>
    locale === "en" ? english : swedish;
}
