import { endpoints } from "./endpoints";
import type {
  PaginatedLocales,
  LocaleCreate,
  PaginatedLocaleStrings,
  BulkUpsertRequest,
  KeyCreate,
  LocaleOut,
  PublicLocale,
  PublicStringsResponse,
  TranslationItem,
  BulkUpsertTranslationsForKeyRequest,
  LocaleUpdate,
} from "./types";

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let message = text || res.statusText || "Request failed";
    try {
      const maybeJson = JSON.parse(text);
      if (maybeJson?.detail) message = maybeJson.detail;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function urlWithParams(
  path: string,
  params: Record<string, string | undefined>,
) {
  const url = new URL(path, window.location.origin);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, v);
  }
  return url.toString();
}

export const api = {
  // ---- locales ----
  async getLocales(params: {
    page: number;
    pageSize: number;
    includeInactive: boolean;
  }): Promise<PaginatedLocales> {
    return request<PaginatedLocales>(
      urlWithParams(endpoints.adminLocales(), {
        page: String(params.page),
        page_size: String(params.pageSize),
        include_inactive: String(params.includeInactive),
      }),
      { method: "GET" },
    );
  },

  async createLocale(payload: LocaleCreate): Promise<LocaleOut> {
    return request<LocaleOut>(endpoints.adminLocales(), {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async deleteLocale(code: string): Promise<void> {
    return request<void>(endpoints.adminLocale(code), { method: "DELETE" });
  },

  async makeDefaultLocale(code: string): Promise<LocaleOut> {
    return request<LocaleOut>(endpoints.adminLocaleMakeDefault(code), {
      method: "POST",
    });
  },

  async updateLocale(code: string, payload: LocaleUpdate): Promise<LocaleOut> {
    return request<LocaleOut>(endpoints.adminLocale(code), {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  // ---- per-locale strings ----
  async getLocaleStrings(params: {
    code: string;
    page: number;
    pageSize: number;
    q?: string;
  }): Promise<PaginatedLocaleStrings> {
    return request<PaginatedLocaleStrings>(
      urlWithParams(endpoints.adminLocaleStrings(params.code), {
        page: String(params.page),
        page_size: String(params.pageSize),
        q: params.q?.trim() ? params.q.trim() : undefined,
      }),
      { method: "GET" },
    );
  },

  async bulkUpsertLocaleStrings(
    code: string,
    payload: BulkUpsertRequest,
  ): Promise<{ updated: number; created: number }> {
    return request(endpoints.adminLocaleStrings(code), {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  // ---- keys ----
  async createKey(
    payload: KeyCreate,
  ): Promise<{ key: string; description?: string | null }> {
    return request(endpoints.adminKeys(), {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async deleteKey(key: string): Promise<void> {
    return request<void>(endpoints.adminKey(key), { method: "DELETE" });
  },

  // translations (per key)
  async getTranslationsForKey(key: string): Promise<TranslationItem[]> {
    return request<TranslationItem[]>(endpoints.adminTranslationsForKey(key), {
      method: "GET",
    });
  },

  // preferred (requires backend bulk endpoint below)
  async bulkUpsertTranslationsForKey(
    key: string,
    payload: BulkUpsertTranslationsForKeyRequest,
  ): Promise<{ updated: number; created: number }> {
    return request(endpoints.adminTranslationsForKey(key), {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  // fallback (single translation upsert)
  async upsertTranslationForKeyLocale(
    key: string,
    localeCode: string,
    text: string,
  ): Promise<{ updated?: boolean; created?: boolean }> {
    return request(endpoints.adminTranslationUpsert(key, localeCode), {
      method: "PUT",
      body: JSON.stringify({ text }),
    });
  },

  // ---- public ----
  async getPublicLocales(): Promise<PublicLocale[]> {
    return request<PublicLocale[]>(endpoints.publicLocales(), {
      method: "GET",
    });
  },

  async getPublicStrings(locale: string): Promise<PublicStringsResponse> {
    const url = new URL(endpoints.publicStrings(), window.location.origin);
    url.searchParams.set("locale", locale);
    return request<PublicStringsResponse>(url.toString(), { method: "GET" });
  },
};
