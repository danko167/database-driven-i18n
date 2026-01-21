import { Button, Group, Modal, Stack, TextInput } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { IconPlus } from "@tabler/icons-react";

type CreateKeyValues = {
  key: string;
  description: string;
};

type Props = {
  opened: boolean;
  onClose: () => void;
  title: string;

  form: UseFormReturnType<CreateKeyValues>;
  onSubmit: () => void;

  t: (key: string, fallback?: string) => string;
};

export function CreateKeyModal({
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
          label={t("admin.fields.key", "Key")}
          placeholder="home.title"
          {...form.getInputProps("key")}
        />
        <TextInput
          label={t(
            "admin.fields.description_optional",
            "Description (optional)",
          )}
          placeholder={t(
            "admin.placeholders.description",
            "Homepage hero title",
          )}
          {...form.getInputProps("description")}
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
