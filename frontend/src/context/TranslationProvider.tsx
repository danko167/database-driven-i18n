import React, { useEffect, useMemo, useState } from "react";
import {
  TranslationContext,
  type TranslationContextValue,
} from "./TranslationContext.tsx";
import { api } from "../api/api";
import type { PublicLocale } from "../api/types";

const LS_KEY = "selected_locale";

export function TranslationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locales, setLocales] = useState<PublicLocale[]>([]);
  const [locale, setLocaleState] = useState<string>("");

  const [effectiveLocale, setEffectiveLocale] = useState<string>("");
  const [defaultLocale, setDefaultLocale] = useState<string>("");
  const [strings, setStrings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function t(key: string, fallback?: string) {
    return strings[key] ?? fallback ?? `[${key}]`;
  }

  function setLocale(code: string) {
    setLocaleState(code);
    localStorage.setItem(LS_KEY, code);
  }

  async function loadLocalesAndPickInitial() {
    const data = await api.getPublicLocales();
    setLocales(data);

    const stored = localStorage.getItem(LS_KEY);
    const defaultOne =
      data.find((l) => l.is_default)?.code ?? data[0]?.code ?? "";

    const initial =
      stored && data.some((l) => l.code === stored) ? stored : defaultOne;

    setLocaleState(initial);
    localStorage.setItem(LS_KEY, initial);
  }

  async function loadStringsFor(code: string) {
    if (!code) return;
    const data = await api.getPublicStrings(code);
    setStrings(data.strings);
    setEffectiveLocale(data.locale);
    setDefaultLocale(data.default_locale);
  }

  async function refresh() {
    if (!locale) return;
    await loadStringsFor(locale);
  }

  // Initial bootstrap
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        await loadLocalesAndPickInitial();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Whenever locale changes, reload strings
  useEffect(() => {
    if (!locale) return;
    (async () => {
      setLoading(true);
      try {
        await loadStringsFor(locale);
      } finally {
        setLoading(false);
      }
    })();
  }, [locale]);

  const value: TranslationContextValue = useMemo(
    () => ({
      locales,
      locale,
      effectiveLocale,
      defaultLocale,
      loading,
      setLocale,
      t,
      refresh,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locales, locale, effectiveLocale, defaultLocale, loading],
  );

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}
