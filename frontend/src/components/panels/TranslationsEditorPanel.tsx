import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Divider,
  Group,
  Loader,
  Paper,
  Stack,
  Switch,
  Text,
  Textarea,
  Tooltip,
} from "@mantine/core";
import { IconDeviceFloppy, IconTrash } from "@tabler/icons-react";

import type { LocaleOut, LocaleStringRow } from "../../api/types";

type TranslationsMap = Record<string, string>;

type Props = {
  t: (key: string, defaultValue: string) => string;

  selectedKey: string | null;
  selectedKeyRow: LocaleStringRow | null;

  resolvedDefaultLocaleCode: string;

  visibleLocales: LocaleOut[];

  translationsLoading: boolean;

  showInactiveInputs: boolean;
  setShowInactiveInputs: (v: boolean) => void;

  draftByLocale: TranslationsMap;
  originalByLocale: TranslationsMap;
  setDraftByLocale: React.Dispatch<React.SetStateAction<TranslationsMap>>;

  dirtyCount: number;

  onDeleteKey: (key: string) => void;
  onSave: () => void;
};

export function TranslationsEditorPanel({
  t,
  selectedKey,
  selectedKeyRow,
  resolvedDefaultLocaleCode,
  visibleLocales,
  translationsLoading,
  showInactiveInputs,
  setShowInactiveInputs,
  draftByLocale,
  originalByLocale,
  setDraftByLocale,
  dirtyCount,
  onDeleteKey,
  onSave,
}: Props) {
  return (
    <Paper withBorder radius="md" p="md">
      {!selectedKey ? (
        <Text c="dimmed" size="sm">
          {t(
            "admin.editor.placeholder",
            "Select a key from the list to edit translations.",
          )}
        </Text>
      ) : (
        <Stack gap="sm">
          <Group justify="space-between" align="flex-start">
            <Box>
              <Text fw={700}>{selectedKey}</Text>
              <Text size="sm" c="dimmed">
                {selectedKeyRow?.description || ""}
              </Text>
            </Box>

            <Tooltip
              label={t(
                "admin.keys.delete_key_tooltip",
                "Delete key (all locales)",
              )}
              withArrow
            >
              <ActionIcon
                variant="light"
                color="red"
                onClick={() => onDeleteKey(selectedKey)}
              >
                <IconTrash size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>

          <Divider />

          <Group gap="xs" wrap="nowrap" justify="right">
            <Text size="xs" c="dimmed">
              {t("admin.locales.show_inactive_inputs", "Show inactive inputs")}
            </Text>
            <Switch
              color="teal"
              checked={showInactiveInputs}
              onChange={(e) => setShowInactiveInputs(e.currentTarget.checked)}
            />
          </Group>

          {translationsLoading ? (
            <Group justify="center" py="md">
              <Loader size="sm" />
            </Group>
          ) : (
            <Stack gap="sm">
              {visibleLocales.map((l) => {
                const code = l.code;
                const val = draftByLocale[code] ?? "";
                const orig = originalByLocale[code] ?? "";
                const dirty = val !== orig;

                const label =
                  code === resolvedDefaultLocaleCode
                    ? `${l.name} (${l.code}) - ${t("admin.strings.default", "default")}`
                    : `${l.name} (${l.code})`;

                return (
                  <Box key={code}>
                    <Group justify="space-between" align="center" mb={6}>
                      <Text fw={600} size="sm">
                        {label}
                      </Text>
                      <Group gap="xs">
                        {dirty ? (
                          <Badge size="xs" color="orange">
                            {t("admin.strings.badge.edited", "edited")}
                          </Badge>
                        ) : null}
                        {!l.is_active ? (
                          <Badge size="xs" color="gray" variant="light">
                            {t("admin.locales.badge.inactive", "inactive")}
                          </Badge>
                        ) : null}
                      </Group>
                    </Group>

                    <Textarea
                      minRows={2}
                      value={val}
                      onChange={(e) => {
                        const next = e.currentTarget?.value ?? "";
                        setDraftByLocale((prev) => ({
                          ...prev,
                          [code]: next,
                        }));
                      }}
                      placeholder={
                        code === resolvedDefaultLocaleCode
                          ? t("admin.editor.default_text", "Default text")
                          : (selectedKeyRow?.default_text ?? "")
                      }
                      disabled={!l.is_active && !showInactiveInputs}
                    />

                    {code !== resolvedDefaultLocaleCode &&
                    selectedKeyRow?.default_text ? (
                      <Text size="xs" c="dimmed" mt={6}>
                        {t("admin.strings.default_label", "Default")} (
                        {resolvedDefaultLocaleCode}):{" "}
                        {selectedKeyRow.default_text}
                      </Text>
                    ) : null}
                  </Box>
                );
              })}

              <Button
                radius="md"
                color="teal"
                leftSection={<IconDeviceFloppy size={18} />}
                onClick={onSave}
                disabled={
                  !selectedKey || translationsLoading || dirtyCount === 0
                }
              >
                {t("common.save", "Save")}{" "}
                {dirtyCount > 0 ? `(${dirtyCount})` : ""}
              </Button>
            </Stack>
          )}
        </Stack>
      )}
    </Paper>
  );
}
