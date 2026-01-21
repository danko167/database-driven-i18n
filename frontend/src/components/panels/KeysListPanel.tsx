import {
  Box,
  Button,
  Group,
  Loader,
  Pagination,
  Paper,
  Table,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { IconKey, IconSearch } from "@tabler/icons-react";
import type { LocaleStringRow } from "../../api/types";

type Props = {
  t: (key: string, defaultValue: string) => string;

  resolvedDefaultLocaleCode: string;

  keysLoading: boolean;
  keyRows: LocaleStringRow[];
  keysTotal: number;
  keysPage: number;
  keysTotalPages: number;
  keysSearch: string;
  selectedKey: string | null;

  setKeyModalOpen: (v: boolean) => void;
  setKeysSearch: (v: string) => void;
  setKeysPage: (v: number) => void;
  setSelectedKey: (v: string | null) => void;
};

export function KeysListPanel({
  t,
  resolvedDefaultLocaleCode,
  keysLoading,
  keyRows,
  keysTotal,
  keysPage,
  keysTotalPages,
  keysSearch,
  selectedKey,
  setKeyModalOpen,
  setKeysSearch,
  setKeysPage,
  setSelectedKey,
}: Props) {
  return (
    <Paper withBorder radius="md" p="md">
      <Group justify="space-between" mb="xs">
        <Box>
          <Text fw={600}>{t("admin.strings.title", "Keys")}</Text>
          <Text size="sm" c="dimmed">
            {t("admin.strings.default", "default")}:{" "}
            <b>{resolvedDefaultLocaleCode || "-"}</b>
          </Text>
        </Box>

        {keysLoading ? <Loader size="sm" /> : null}

        <Tooltip label={t("admin.actions.create_key", "Create key")} withArrow>
          <Button
            variant="light"
            color="teal"
            radius="md"
            leftSection={<IconKey size={18} />}
            onClick={() => setKeyModalOpen(true)}
          >
            {t("admin.buttons.key", "Key")}
          </Button>
        </Tooltip>
      </Group>

      <TextInput
        leftSection={<IconSearch size={16} />}
        placeholder={t("admin.strings.search_placeholder", "Search keys...")}
        value={keysSearch}
        onChange={(e) => {
          setKeysSearch(e.currentTarget.value);
          setKeysPage(1);
          setSelectedKey(null);
        }}
        mb="sm"
      />

      <Table
        withTableBorder
        withColumnBorders
        highlightOnHover
        horizontalSpacing="xs"
        verticalSpacing="xs"
        styles={{
          table: { fontSize: 12, lineHeight: 1.2 },
          th: { padding: "4px 6px" },
          td: { padding: "4px 6px" },
        }}
      >
        <Table.Thead>
          <Table.Tr>
            <Table.Th style={{ width: "40%" }}>
              {t("admin.table.key", "Key")}
            </Table.Th>
            <Table.Th>{t("admin.table.description", "Description")}</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          {keyRows.length === 0 && !keysLoading ? (
            <Table.Tr>
              <Table.Td colSpan={2}>
                <Text c="dimmed" ta="center">
                  {t("admin.strings.none", "No keys found for this search.")}
                </Text>
              </Table.Td>
            </Table.Tr>
          ) : null}

          {keyRows.map((row) => {
            const selected = selectedKey === row.key;

            return (
              <Table.Tr
                key={row.key}
                onClick={() => setSelectedKey(row.key)}
                style={{
                  cursor: "pointer",
                  backgroundColor: selected
                    ? "var(--mantine-color-gray-1)"
                    : undefined,
                }}
              >
                <Table.Td>
                  <Text fw={600} fz="sm" lh={1.1}>
                    {row.key}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed" lineClamp={2}>
                    {row.description || row.default_text || ""}
                  </Text>
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>

      <Group justify="space-between" mt="sm">
        <Text size="sm" c="dimmed">
          {t("admin.strings.total", "Total keys")}: {keysTotal}
        </Text>
        <Pagination
          color="teal"
          size="sm"
          radius="md"
          value={keysPage}
          onChange={(p) => {
            setKeysPage(p);
            setSelectedKey(null);
          }}
          total={keysTotalPages}
        />
      </Group>
    </Paper>
  );
}
