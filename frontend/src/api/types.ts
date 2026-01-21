export type PageMeta = { page: number; page_size: number; total: number };

export type LocaleOut = {
  code: string;
  name: string;
  flag_code: string;
  is_active: boolean;
  is_default: boolean;
};

export type PaginatedLocales = { meta: PageMeta; items: LocaleOut[] };

export type LocaleStringRow = {
  key: string;
  description?: string | null;
  text?: string | null;
  default_text?: string | null;
};

export type PaginatedLocaleStrings = {
  meta: PageMeta;
  locale: string;
  default_locale: string;
  items: LocaleStringRow[];
};

export type BulkUpsertRequest = { items: { key: string; text: string }[] };

export type KeyCreate = { key: string; description?: string | null };
export type LocaleCreate = {
  code: string;
  name: string;
  flag_code: string;
  is_active: boolean;
  is_default: boolean;
};

export type PublicLocale = {
  code: string;
  name: string;
  flag_code: string;
  is_default: boolean;
};

export type PublicStringsResponse = {
  locale: string; // the effective locale used (could be default if requested invalid/inactive)
  default_locale: string;
  strings: Record<string, string>;
};

export type TranslationItem = { locale_code: string; text: string };

// for bulk saving all locales for one key
export type BulkUpsertTranslationsForKeyRequest = { items: TranslationItem[] };

export type LocaleUpdate = {
  name?: string;
  flag_code?: string;
  is_active?: boolean;
};
