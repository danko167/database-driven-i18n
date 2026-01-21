import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Divider,
  Group,
  Loader,
  Pagination,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import {
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
  IconStarFilled,
  IconTrash,
  IconWorld,
} from "@tabler/icons-react";

import type { LocaleOut } from "../../api/types";

type Props = {
  t: (key: string, defaultValue: string) => string;

  localesTotal: number;
  localesLoading: boolean;

  includeInactive: boolean;
  setIncludeInactive: (v: boolean) => void;

  localesPage: number;
  setLocalesPage: (v: number) => void;
  localesTotalPages: number;

  setLocaleModalOpen: (v: boolean) => void;

  locales: LocaleOut[];

  onToggleActive: (l: LocaleOut) => void;
  onMakeDefault: (code: string) => void;
  onDeleteLocale: (code: string) => void;
};

export function LocalesManagementPanel({
  t,
  localesTotal,
  localesLoading,
  includeInactive,
  setIncludeInactive,
  localesPage,
  setLocalesPage,
  localesTotalPages,
  setLocaleModalOpen,
  locales,
  onToggleActive,
  onMakeDefault,
  onDeleteLocale,
}: Props) {
  return (
    <Paper withBorder radius="md" p="md">
      <Group justify="space-between" mb="sm">
        <Group gap="xs" wrap="nowrap">
          <Text fw={600}>
            {t("admin.locales.title", "Localizations (languages)")}
          </Text>

          <Badge variant="light" color="teal">
            {localesTotal}
          </Badge>
          {localesLoading ? <Loader size="xs" /> : null}
        </Group>

        <Tooltip
          label={t("admin.actions.create_locale", "Create locale")}
          withArrow
        >
          <Button
            variant="light"
            color="teal"
            radius="md"
            leftSection={<IconWorld size={18} />}
            onClick={() => setLocaleModalOpen(true)}
          >
            {t("admin.buttons.locale", "Add new language")}
          </Button>
        </Tooltip>
      </Group>

      <Group gap="xs" mb="sm" justify="space-between" wrap="nowrap">
        <Group gap="xs" wrap="nowrap">
          <Button
            size="xs"
            radius="md"
            color="teal"
            variant={includeInactive ? "light" : "subtle"}
            onClick={() => {
              setLocalesPage(1);
              setIncludeInactive(true);
            }}
          >
            {t("admin.locales.filter.all", "All")}
          </Button>

          <Button
            size="xs"
            radius="md"
            color="teal"
            variant={!includeInactive ? "light" : "subtle"}
            onClick={() => {
              setLocalesPage(1);
              setIncludeInactive(false);
            }}
          >
            {t("admin.locales.filter.active_only", "Active only")}
          </Button>
        </Group>
      </Group>

      <Divider my="xs" />

      <ScrollArea h={250} type="auto">
        <Stack gap="xs">
          {locales.map((l) => (
            <Paper key={l.code} withBorder radius="md" p="sm">
              <Group justify="space-between" align="flex-start" wrap="nowrap">
                <Box>
                  <Group gap={8} wrap="nowrap">
                    <Text fw={600}>{l.code}</Text>

                    {l.is_default ? (
                      <Badge size="xs" color="teal">
                        {t("admin.locales.badge.default", "default")}
                      </Badge>
                    ) : null}

                    {!l.is_active ? (
                      <Badge size="xs" color="gray" variant="light">
                        {t("admin.locales.badge.inactive", "inactive")}
                      </Badge>
                    ) : null}
                  </Group>

                  <Text size="sm" c="dimmed">
                    {l.name} • {t("admin.locales.flag", "flag")}: {l.flag_code}
                  </Text>
                </Box>

                <Group gap={6} align="center" wrap="nowrap">
                  <Tooltip
                    label={
                      l.is_active
                        ? t("admin.locales.deactivate", "Deactivate")
                        : t("admin.locales.activate", "Activate")
                    }
                    withArrow
                  >
                    <ActionIcon
                      color={l.is_active ? "yellow" : "green"}
                      variant="light"
                      onClick={() => onToggleActive(l)}
                    >
                      {l.is_active ? (
                        <IconPlayerPauseFilled size={16} />
                      ) : (
                        <IconPlayerPlayFilled size={16} />
                      )}
                    </ActionIcon>
                  </Tooltip>

                  <Tooltip
                    label={
                      l.is_default
                        ? t("admin.strings.default_label", "Default")
                        : t("admin.locales.make_default", "Make default")
                    }
                    withArrow
                  >
                    <ActionIcon
                      variant="light"
                      disabled={l.is_default}
                      onClick={() => onMakeDefault(l.code)}
                    >
                      <IconStarFilled size={14} />
                    </ActionIcon>
                  </Tooltip>

                  <Tooltip label={t("common.delete", "Delete")} withArrow>
                    <ActionIcon
                      variant="light"
                      color="red"
                      onClick={() => onDeleteLocale(l.code)}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              </Group>
            </Paper>
          ))}

          {locales.length === 0 && !localesLoading ? (
            <Text c="dimmed" size="sm">
              {t("admin.locales.none", "No locales found.")}
            </Text>
          ) : null}
        </Stack>
      </ScrollArea>

      <Group justify="center" mt="sm">
        <Pagination
          color="teal"
          size="sm"
          radius="md"
          value={localesPage}
          onChange={setLocalesPage}
          total={localesTotalPages}
        />
      </Group>
    </Paper>
  );
}
