import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { createTranslator, DEFAULT_LOCALE, isLocale, LANGUAGE_COOKIE } from "./i18n";

export const getServerLanguage = cache(async () => {
  const stored = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  const locale = isLocale(stored) ? stored : DEFAULT_LOCALE;
  return { locale, t: createTranslator(locale) };
});
