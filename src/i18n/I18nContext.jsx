import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import en from "./locales/en";
import pt from "./locales/pt";
import es from "./locales/es";

export const SUPPORTED_LOCALES = ["es", "pt", "en"];
export const LOCALE_DICTIONARIES = { en, pt, es };

const STORAGE_KEY = "kalahari_locale";

export function translate(locale, key, params = {}) {
  const dict = LOCALE_DICTIONARIES[locale] || LOCALE_DICTIONARIES.en;
  const fallback = LOCALE_DICTIONARIES.en;
  const template = dict[key] ?? fallback[key] ?? key;
  return String(template).replace(/\{(\w+)\}/g, (_, token) =>
    params[token] !== undefined ? String(params[token]) : `{${token}}`
  );
}

const I18nContext = createContext({
  locale: "es",
  setLocale: () => {},
  t: (key, params) => translate("es", key, params),
});

export function I18nProvider({ children, initialLocale }) {
  const [locale, setLocaleState] = useState(() => {
    if (initialLocale && SUPPORTED_LOCALES.includes(initialLocale)) {
      return initialLocale;
    }
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (saved && SUPPORTED_LOCALES.includes(saved)) return saved;
    } catch {
      // Ignorar si almacenamiento local no está disponible
    }
    return "es";
  });

  const setLocale = useCallback((nextLocale) => {
    if (!SUPPORTED_LOCALES.includes(nextLocale)) return;
    setLocaleState(nextLocale);
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, nextLocale);
      }
    } catch {
      // Ignorar errores de cuota
    }
  }, []);

  const t = useCallback((key, params) => translate(locale, key, params), [locale]);

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
