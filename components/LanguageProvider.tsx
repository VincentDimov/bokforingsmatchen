"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createTranslator, isLocale, LANGUAGE_COOKIE, type Locale } from "@/lib/i18n";

type LanguageContextValue = {
  locale: Locale;
  t: ReturnType<typeof createTranslator>;
  setLocale: (locale: Locale) => void;
  isChangingLanguage: boolean;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLanguage] = useState(initialLocale);
  const [isChangingLanguage, startTransition] = useTransition();

  useEffect(() => {
    setLanguage(initialLocale);
  }, [initialLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    if (!isLocale(next) || next === locale) return;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${LANGUAGE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    setLanguage(next);
    startTransition(() => router.refresh());
  }, [locale, router]);

  const value = useMemo(() => ({
    locale,
    t: createTranslator(locale),
    setLocale,
    isChangingLanguage,
  }), [locale, setLocale, isChangingLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used within LanguageProvider");
  return value;
}
