import type { ReactNode } from "react";
import { Button, Group, Modal } from "@mantine/core";

type Props = {
  opened: boolean;
  onClose: () => void;

  title: ReactNode;
  children: ReactNode;

  confirmLabel: ReactNode;
  confirmColor?: string;
  confirmIcon?: ReactNode;

  cancelLabel?: ReactNode;

  onConfirm: () => void | Promise<void>;
  loading?: boolean;
};

export function ConfirmModal({
  opened,
  onClose,
  title,
  children,
  confirmLabel,
  confirmColor = "red",
  confirmIcon,
  cancelLabel = "Cancel",
  onConfirm,
  loading = false,
}: Props) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={title}
      centered
      withCloseButton={!loading}
      closeOnEscape={!loading}
      closeOnClickOutside={!loading}
    >
      {children}

      <Group justify="flex-end" mt="md">
        <Button variant="default" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>

        <Button
          color={confirmColor}
          leftSection={confirmIcon}
          onClick={() => void onConfirm()}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </Group>
    </Modal>
  );
}
