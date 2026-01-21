const API_BASE = import.meta.env.VITE_API_BASE_URL ?? ""; // e.g. "http://localhost:8000/api"

export const endpoints = {
  // --- admin ---
  adminLocales: () => `${API_BASE}/admin/locales`,
  adminLocaleStrings: (code: string) =>
    `${API_BASE}/admin/locales/${encodeURIComponent(code)}/strings`,
  adminKeys: () => `${API_BASE}/admin/keys`,
  adminKey: (key: string) =>
    `${API_BASE}/admin/keys/${encodeURIComponent(key)}`,
  adminLocale: (code: string) =>
    `${API_BASE}/admin/locales/${encodeURIComponent(code)}`,
  adminLocaleUpdate: (code: string) =>
    `${API_BASE}/admin/locales/${encodeURIComponent(code)}`,
  adminLocaleMakeDefault: (code: string) =>
    `${API_BASE}/admin/locales/${encodeURIComponent(code)}/make-default`,
  adminTranslationsForKey: (key: string) =>
    `${API_BASE}/admin/translations/${encodeURIComponent(key)}`,
  adminTranslationUpsert: (key: string, localeCode: string) =>
    `${API_BASE}/admin/translations/${encodeURIComponent(key)}/${encodeURIComponent(localeCode)}`,

  // --- public ---
  publicLocales: () => `${API_BASE}/public/locales`,
  publicStrings: () => `${API_BASE}/public/strings`,
};
