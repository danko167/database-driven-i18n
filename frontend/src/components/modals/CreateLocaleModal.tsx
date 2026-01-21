import { Button, Group, Modal, Stack, Switch, TextInput } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { IconPlus } from "@tabler/icons-react";

type CreateLocaleValues = {
  code: string;
  name: string;
  flag_code: string;
  is_active: boolean;
  is_default: boolean;
};

type Props = {
  opened: boolean;
  onClose: () => void;
  title: string;

  form: UseFormReturnType<CreateLocaleValues>;
  onSubmit: () => void;

  t: (key: string, fallback?: string) => string;
};

export function CreateLocaleModal({
  opened,
  onClose,
  title,
  form,
  onSubmit,
  t,
}: Props) {
  return (
    <Modal opened={opened} onClose={onClose} title={title}>
      <Stack>
        <TextInput
          label={t("admin.fields.locale_code", "Code")}
          placeholder="en_US"
          {...form.getInputProps("code")}
        />
        <TextInput
          label={t("admin.fields.locale_name", "Name")}
          placeholder="English (US)"
          {...form.getInputProps("name")}
        />
        <TextInput
          label={t("admin.fields.flag_code", "Flag code")}
          placeholder="us"
          {...form.getInputProps("flag_code")}
        />
        <Switch
          label={t("admin.fields.active", "Active")}
          checked={form.values.is_active}
          onChange={(e) =>
            form.setFieldValue("is_active", e.currentTarget.checked)
          }
        />
        <Switch
          label={t("admin.fields.make_default", "Make default")}
          checked={form.values.is_default}
          onChange={(e) =>
            form.setFieldValue("is_default", e.currentTarget.checked)
          }
        />
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose} radius="md">
            {t("common.cancel", "Cancel")}
          </Button>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={onSubmit}
            radius="md"
          >
            {t("common.create", "Create")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
