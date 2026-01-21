import { createContext } from "react";
import type { PublicLocale } from "../api/types";

export type TranslationContextValue = {
  locales: PublicLocale[];
  locale: string;
  effectiveLocale: string;
  defaultLocale: string;
  loading: boolean;
  setLocale: (code: string) => void;
  t: (key: string, fallback?: string) => string;
  refresh: () => Promise<void>;
};

export const TranslationContext = createContext<TranslationContextValue | null>(
  null,
);
