import { useEffect, useMemo, useState } from "react";
import {
  ActionIcon,
  Badge,
  Box,
  Grid,
  Group,
  Text,
  Title,
  Tooltip,
  Tabs,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import {
  IconEdit,
  IconLanguage,
  IconRefresh,
  IconTrash,
} from "@tabler/icons-react";

import { api } from "../api/api";
import type { LocaleOut, LocaleStringRow, TranslationItem } from "../api/types";
import { useTranslation } from "../context/useTranslation";
import { CreateKeyModal } from "../components/modals/CreateKeyModal";
import { CreateLocaleModal } from "../components/modals/CreateLocaleModal";
import { ConfirmModal } from "../components/modals/ConfirmModal";
import { KeysListPanel } from "../components/panels/KeysListPanel";
import { TranslationsEditorPanel } from "../components/panels/TranslationsEditorPanel";
import { LocalesManagementPanel } from "../components/panels/LocalesManagementPanel";

type ErrorWithMessage = { message?: string };

function getErrorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    const msg = (error as ErrorWithMessage).message;
    if (typeof msg === "string") return msg;
  }
  return "Unknown error";
}

type TranslationsMap = Record<string, string>; // locale_code -> text

type ConfirmState =
  | { type: "delete_key"; key: string }
  | { type: "delete_locale"; code: string }
  | null;

export default function Admin() {
  const { t, loading: i18nLoading, locale: uiLocale } = useTranslation();

  // Locales list (for inputs + management)
  const [localesLoading, setLocalesLoading] = useState(false);
  const [locales, setLocales] = useState<LocaleOut[]>([]);
  const [localesPage, setLocalesPage] = useState(1);
  const [localesPageSize] = useState(25);
  const [localesTotal, setLocalesTotal] = useState(0);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [defaultLocaleCode, setDefaultLocaleCode] = useState<string>("");

  // Keys list (loaded from DEFAULT locale using your existing endpoint)
  const [keysLoading, setKeysLoading] = useState(false);
  const [keyRows, setKeyRows] = useState<LocaleStringRow[]>([]);
  const [keysPage, setKeysPage] = useState(1);
  const [keysPageSize] = useState(10);
  const [keysTotal, setKeysTotal] = useState(0);
  const [keysSearch, setKeysSearch] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  // Editor: one key, many locales
  const [translationsLoading, setTranslationsLoading] = useState(false);
  const [originalByLocale, setOriginalByLocale] = useState<TranslationsMap>({});
  const [draftByLocale, setDraftByLocale] = useState<TranslationsMap>({});
  const [showInactiveInputs, setShowInactiveInputs] = useState(false);

  // Modals (create)
  const [localeModalOpen, setLocaleModalOpen] = useState(false);
  const [keyModalOpen, setKeyModalOpen] = useState(false);

  // Confirm modal (reusable)
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  function requestDeleteKey(key: string) {
    setConfirm({ type: "delete_key", key });
  }

  function requestDeleteLocale(code: string) {
    setConfirm({ type: "delete_locale", code });
  }

  const localesTotalPages = Math.max(
    1,
    Math.ceil(localesTotal / localesPageSize),
  );
  const keysTotalPages = Math.max(1, Math.ceil(keysTotal / keysPageSize));

  const createLocaleForm = useForm({
    initialValues: {
      code: "",
      name: "",
      flag_code: "",
      is_active: true,
      is_default: false,
    },
    validate: {
      code: (v) =>
        v.trim().length === 0
          ? t("admin.validation.required", "Required")
          : null,
      name: (v) =>
        v.trim().length === 0
          ? t("admin.validation.required", "Required")
          : null,
      flag_code: (v) =>
        v.trim().length === 0
          ? t("admin.validation.required", "Required")
          : null,
    },
  });

  const createKeyForm = useForm({
    initialValues: { key: "", description: "" },
    validate: {
      key: (v) =>
        v.trim().length === 0
          ? t("admin.validation.required", "Required")
          : null,
    },
  });

  const resolvedDefaultLocaleCode = useMemo(() => {
    const explicit = locales.find((l) => l.is_default)?.code;
    return explicit ?? defaultLocaleCode ?? "";
  }, [locales, defaultLocaleCode]);

  const selectedKeyRow = useMemo(() => {
    if (!selectedKey) return null;
    return keyRows.find((r) => r.key === selectedKey) ?? null;
  }, [keyRows, selectedKey]);

  const visibleLocales = useMemo(() => {
    const base = showInactiveInputs
      ? locales
      : locales.filter((l) => l.is_active);

    const def = resolvedDefaultLocaleCode;
    if (!def) return base;

    return [...base].sort((a, b) => {
      if (a.code === def) return -1;
      if (b.code === def) return 1;
      return a.code.localeCompare(b.code);
    });
  }, [locales, showInactiveInputs, resolvedDefaultLocaleCode]);

  const dirtyCount = useMemo(() => {
    let n = 0;
    for (const l of visibleLocales) {
      const code = l.code;
      const draft = draftByLocale[code] ?? "";
      const orig = originalByLocale[code] ?? "";
      if (draft !== orig) n += 1;
    }
    return n;
  }, [visibleLocales, draftByLocale, originalByLocale]);

  async function loadLocales(): Promise<void> {
    setLocalesLoading(true);
    try {
      const data = await api.getLocales({
        page: localesPage,
        pageSize: localesPageSize,
        includeInactive,
      });

      setLocales(data.items);
      setLocalesTotal(data.meta.total);

      const def = data.items.find((l) => l.is_default)?.code ?? "";
      if (def) setDefaultLocaleCode(def);
    } catch {
      notifications.show({
        title: t("admin.errors.load_locales_title", "Failed to load locales"),
        message: t("admin.errors.unknown_error", "Unknown error"),
        color: "red",
      });
    } finally {
      setLocalesLoading(false);
    }
  }

  async function loadKeysFromDefaultLocale(defaultCode: string): Promise<void> {
    if (!defaultCode) {
      setKeyRows([]);
      setKeysTotal(0);
      setSelectedKey(null);
      return;
    }

    setKeysLoading(true);
    try {
      const data = await api.getLocaleStrings({
        code: defaultCode,
        page: keysPage,
        pageSize: keysPageSize,
        q: keysSearch.trim() || undefined,
      });

      setKeyRows(data.items);
      setKeysTotal(data.meta.total);

      if (!selectedKey) {
        setSelectedKey(data.items[0]?.key ?? null);
      } else {
        const exists = data.items.some((r) => r.key === selectedKey);
        if (!exists) setSelectedKey(data.items[0]?.key ?? null);
      }

      if (data.default_locale) setDefaultLocaleCode(data.default_locale);
    } catch {
      notifications.show({
        title: t("admin.errors.load_strings_title", "Failed to load keys"),
        message: t("admin.errors.unknown_error", "Unknown error"),
        color: "red",
      });
    } finally {
      setKeysLoading(false);
    }
  }

  function buildMapFromApiRows(rows: TranslationItem[]): TranslationsMap {
    const map: TranslationsMap = {};
    for (const r of rows) map[r.locale_code] = r.text ?? "";
    return map;
  }

  async function loadTranslationsForSelectedKey(): Promise<void> {
    if (!selectedKey) {
      setOriginalByLocale({});
      setDraftByLocale({});
      return;
    }

    setTranslationsLoading(true);
    try {
      const rows = await api.getTranslationsForKey(selectedKey);
      const fromApi = buildMapFromApiRows(rows);

      // Ensure every visible locale has a value (empty string if none exists yet)
      const normalized: TranslationsMap = {};
      for (const l of visibleLocales) {
        normalized[l.code] = fromApi[l.code] ?? "";
      }

      setOriginalByLocale(normalized);
      setDraftByLocale(normalized);
    } catch {
      notifications.show({
        title: t(
          "admin.errors.load_strings_title",
          "Failed to load translations",
        ),
        message: t("admin.errors.unknown_error", "Unknown error"),
        color: "red",
      });
      setOriginalByLocale({});
      setDraftByLocale({});
    } finally {
      setTranslationsLoading(false);
    }
  }

  useEffect(() => {
    void loadLocales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localesPage, includeInactive]);

  useEffect(() => {
    void loadKeysFromDefaultLocale(resolvedDefaultLocaleCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedDefaultLocaleCode, keysPage, keysSearch]);

  useEffect(() => {
    // reload editor when key changes or locale list changes
    void loadTranslationsForSelectedKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey, showInactiveInputs, locales, resolvedDefaultLocaleCode]);

  async function saveSelectedKeyAcrossLocales(): Promise<void> {
    if (!selectedKey) return;

    const changed = visibleLocales
      .map((l) => {
        const code = l.code;
        const draft = draftByLocale[code] ?? "";
        const orig = originalByLocale[code] ?? "";
        return { locale_code: code, text: draft, orig };
      })
      .filter((x) => x.text !== x.orig);

    if (changed.length === 0) {
      notifications.show({
        title: t("admin.info.nothing_to_save_title", "Nothing to save"),
        message: t(
          "admin.info.nothing_to_save_msg",
          "No changes detected for this key.",
        ),
        color: "gray",
      });
      return;
    }

    try {
      const result = await api.bulkUpsertTranslationsForKey(selectedKey, {
        items: changed.map((c) => ({
          locale_code: c.locale_code,
          text: c.text,
        })),
      });

      notifications.show({
        title: t("admin.success.saved_title", "Saved"),
        message: t(
          "admin.success.saved_msg",
          `Updated ${result.updated}, created ${result.created}`,
        ),
        color: "green",
      });

      await loadTranslationsForSelectedKey();
    } catch (e: unknown) {
      notifications.show({
        title: t("admin.errors.save_failed_title", "Save failed"),
        message: getErrorMessage(e),
        color: "red",
      });
    }
  }

  async function onCreateLocale(): Promise<void> {
    const validation = createLocaleForm.validate();
    if (validation.hasErrors) return;

    try {
      const payload = {
        code: createLocaleForm.values.code.trim(),
        name: createLocaleForm.values.name.trim(),
        flag_code: createLocaleForm.values.flag_code.trim(),
        is_active: createLocaleForm.values.is_active,
        is_default: createLocaleForm.values.is_default,
      };

      const created = await api.createLocale(payload);

      notifications.show({
        title: t("admin.success.locale_created_title", "Locale created"),
        message: created.code,
        color: "green",
      });

      setLocaleModalOpen(false);
      createLocaleForm.reset();

      await loadLocales();
      await loadTranslationsForSelectedKey();
    } catch (e: unknown) {
      notifications.show({
        title: t(
          "admin.errors.create_locale_failed_title",
          "Create locale failed",
        ),
        message: getErrorMessage(e),
        color: "red",
      });
    }
  }

  async function onDeleteLocale(code: string): Promise<void> {
    try {
      await api.deleteLocale(code);

      notifications.show({
        title: t("admin.success.locale_deleted_title", "Locale deleted"),
        message: code,
        color: "green",
      });

      await loadLocales();
      await loadTranslationsForSelectedKey();
    } catch (e: unknown) {
      notifications.show({
        title: t("admin.errors.delete_failed_title", "Delete failed"),
        message: getErrorMessage(e),
        color: "red",
      });
    }
  }

  async function onToggleActive(locale: LocaleOut): Promise<void> {
    try {
      const updated = await api.updateLocale(locale.code, {
        is_active: !locale.is_active,
      });

      notifications.show({
        title: t("admin.success.locale_updated_title", "Locale updated"),
        message: t(
          "admin.success.locale_updated_msg",
          `${updated.code} is now ${updated.is_active ? "active" : "inactive"}`,
        ),
        color: "green",
      });

      await loadLocales();
      await loadTranslationsForSelectedKey();
    } catch (e: unknown) {
      notifications.show({
        title: t("admin.errors.update_failed_title", "Update failed"),
        message: getErrorMessage(e),
        color: "red",
      });
    }
  }

  async function onMakeDefault(code: string): Promise<void> {
    try {
      const updated = await api.makeDefaultLocale(code);

      notifications.show({
        title: t("admin.success.default_set_title", "Default locale set"),
        message: updated.code,
        color: "green",
      });

      await loadLocales();

      // reload key list from new default locale
      setKeysPage(1);
      setKeysSearch("");
      setSelectedKey(null);
    } catch (e: unknown) {
      notifications.show({
        title: t(
          "admin.errors.make_default_failed_title",
          "Make default failed",
        ),
        message: getErrorMessage(e),
        color: "red",
      });
    }
  }

  async function onCreateKey(): Promise<void> {
    const validation = createKeyForm.validate();
    if (validation.hasErrors) return;

    try {
      const payload = {
        key: createKeyForm.values.key.trim(),
        description: createKeyForm.values.description.trim() || null,
      };

      const created = await api.createKey(payload);

      notifications.show({
        title: t("admin.success.key_created_title", "Key created"),
        message: created.key,
        color: "green",
      });

      setKeyModalOpen(false);
      createKeyForm.reset();

      setKeysPage(1);
      setKeysSearch("");
      setSelectedKey(created.key);

      await loadKeysFromDefaultLocale(resolvedDefaultLocaleCode);
      await loadTranslationsForSelectedKey();
    } catch (e: unknown) {
      notifications.show({
        title: t("admin.errors.create_key_failed_title", "Create key failed"),
        message: getErrorMessage(e),
        color: "red",
      });
    }
  }

  async function onDeleteKey(key: string): Promise<void> {
    try {
      await api.deleteKey(key);

      notifications.show({
        title: t("admin.success.key_deleted_title", "Key deleted"),
        message: key,
        color: "green",
      });

      setKeyRows((prev) => prev.filter((r) => r.key !== key));
      if (selectedKey === key) {
        setSelectedKey(null);
        setOriginalByLocale({});
        setDraftByLocale({});
      }

      await loadKeysFromDefaultLocale(resolvedDefaultLocaleCode);
    } catch (e: unknown) {
      notifications.show({
        title: t("admin.errors.delete_key_failed_title", "Delete key failed"),
        message: getErrorMessage(e),
        color: "red",
      });
    }
  }

  async function runConfirm(): Promise<void> {
    if (!confirm) return;

    setConfirmLoading(true);
    try {
      if (confirm.type === "delete_key") {
        await onDeleteKey(confirm.key);
      } else if (confirm.type === "delete_locale") {
        await onDeleteLocale(confirm.code);
      }
      setConfirm(null);
    } finally {
      setConfirmLoading(false);
    }
  }

  const confirmTitle =
    confirm?.type === "delete_key"
      ? t("admin.modal.delete_key_title", "Delete key?")
      : t("admin.modal.delete_locale_title", "Delete locale?");

  const confirmBody =
    confirm?.type === "delete_key"
      ? t(
          "admin.confirm.delete_key",
          `Delete key "${confirm.key}"? This will remove translations across all locales.`,
        )
      : confirm?.type === "delete_locale"
        ? t(
            "admin.confirm.delete_locale",
            `Delete locale "${confirm.code}"? This will delete its translations too.`,
          )
        : "";

  return (
    <Box>
      <CreateLocaleModal
        opened={localeModalOpen}
        onClose={() => setLocaleModalOpen(false)}
        title={t("admin.modal.create_locale_title", "Add new language")}
        form={createLocaleForm}
        onSubmit={() => void onCreateLocale()}
        t={t}
      />

      <CreateKeyModal
        opened={keyModalOpen}
        onClose={() => setKeyModalOpen(false)}
        title={t("admin.modal.create_key_title", "Add new key")}
        form={createKeyForm}
        onSubmit={() => void onCreateKey()}
        t={t}
      />

      <ConfirmModal
        opened={confirm !== null}
        onClose={() => {
          if (confirmLoading) return;
          setConfirm(null);
        }}
        title={confirmTitle}
        confirmLabel={t("common.delete", "Delete")}
        confirmColor="red"
        confirmIcon={<IconTrash size={16} />}
        cancelLabel={t("common.cancel", "Cancel")}
        onConfirm={() => void runConfirm()}
        loading={confirmLoading}
      >
        <Text size="sm">{confirmBody}</Text>
      </ConfirmModal>

      <Group justify="space-between" align="center" mb="sm">
        <Box>
          <Title order={2}>{t("admin.title", "Admin")}</Title>
          <Text c="dimmed" size="sm">
            {t("admin.subtitle", "Manage locales, keys, and translations.")}{" "}
            {i18nLoading
              ? `(${t("common.loading", "Loading")} ${uiLocale})`
              : null}
          </Text>
        </Box>

        <Group>
          <Tooltip label={t("common.refresh", "Refresh")} withArrow>
            <ActionIcon
              size="lg"
              radius="md"
              variant="light"
              color="teal"
              onClick={() => {
                void loadLocales();
                void loadKeysFromDefaultLocale(resolvedDefaultLocaleCode);
                void loadTranslationsForSelectedKey();
              }}
            >
              <IconRefresh size={18} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>

      <Tabs
        defaultValue="translations"
        keepMounted={false}
        radius="md"
        variant="default"
        color="teal"
        styles={{
          tab: {
            fontWeight: 600,
            paddingTop: 8,
            paddingBottom: 8,
          },
          tabLabel: { gap: 8 }, // spacing between icon and label
        }}
      >
        <Tabs.List>
          <Tabs.Tab value="translations" leftSection={<IconEdit size={16} />}>
            <Group gap={8}>
              {t("admin.tabs.translations", "Translations")}
              <Badge size="sm" variant="light" color="teal">
                {keysTotal}
              </Badge>
            </Group>
          </Tabs.Tab>

          <Tabs.Tab value="locales" leftSection={<IconLanguage size={16} />}>
            <Group gap={8}>
              {t("admin.tabs.locales", "Locales")}
              <Badge size="sm" variant="light" color="teal">
                {localesTotal}
              </Badge>
            </Group>
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="translations" pt="md">
          <Grid gutter="xs" align="flex-start">
            <Grid.Col span={{ base: 12, md: 7 }}>
              <KeysListPanel
                t={t}
                resolvedDefaultLocaleCode={resolvedDefaultLocaleCode}
                keysLoading={keysLoading}
                keyRows={keyRows}
                keysTotal={keysTotal}
                keysPage={keysPage}
                keysTotalPages={keysTotalPages}
                keysSearch={keysSearch}
                selectedKey={selectedKey}
                setKeyModalOpen={setKeyModalOpen}
                setKeysSearch={setKeysSearch}
                setKeysPage={setKeysPage}
                setSelectedKey={setSelectedKey}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 5 }}>
              <TranslationsEditorPanel
                t={t}
                selectedKey={selectedKey}
                selectedKeyRow={selectedKeyRow}
                resolvedDefaultLocaleCode={resolvedDefaultLocaleCode}
                visibleLocales={visibleLocales}
                translationsLoading={translationsLoading}
                showInactiveInputs={showInactiveInputs}
                setShowInactiveInputs={setShowInactiveInputs}
                draftByLocale={draftByLocale}
                originalByLocale={originalByLocale}
                setDraftByLocale={setDraftByLocale}
                dirtyCount={dirtyCount}
                onDeleteKey={(key) => requestDeleteKey(key)}
                onSave={() => void saveSelectedKeyAcrossLocales()}
              />
            </Grid.Col>
          </Grid>
        </Tabs.Panel>

        <Tabs.Panel value="locales" pt="md">
          <LocalesManagementPanel
            t={t}
            localesTotal={localesTotal}
            localesLoading={localesLoading}
            includeInactive={includeInactive}
            setIncludeInactive={setIncludeInactive}
            setLocalesPage={setLocalesPage}
            setLocaleModalOpen={setLocaleModalOpen}
            locales={locales}
            localesPage={localesPage}
            localesTotalPages={localesTotalPages}
            onToggleActive={(l) => void onToggleActive(l)}
            onMakeDefault={(code) => void onMakeDefault(code)}
            onDeleteLocale={(code) => requestDeleteLocale(code)}
          />
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}
