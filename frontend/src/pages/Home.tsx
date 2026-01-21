import {
  Box,
  Button,
  Card,
  Code,
  Divider,
  Group,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useNavigate } from "react-router";
import { useTranslation } from "../context/useTranslation";

export default function Home() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <Box>
      {/* Header */}
      <Group justify="space-between" align="flex-start" mb="md">
        <Box>
          <Title order={2}>{t("home.title", "Welcome")}</Title>
          <Text c="dimmed">
            {t(
              "home.subtitle",
              "Pick a language and see the UI update — live from the database.",
            )}
          </Text>
        </Box>
      </Group>

      <Stack gap="md">
        {/* Main demo cards */}
        <Group align="stretch" gap="md">
          <Card withBorder radius="md" style={{ flex: 1 }}>
            <Title order={4} mb="xs">
              {t("home.card1.title", "Live translation demo")}
            </Title>

            <Text mb="xs">
              {t(
                "home.card1.body",
                "Edit this text in Admin, save it, then come back here — it will update without redeploying.",
              )}
            </Text>

            <Group gap="xs">
              <Text size="xs" c="dimmed">
                {t("home.card1.key_label", "Key")}:
              </Text>
              <Code>home.card1.body</Code>
            </Group>
          </Card>

          <Card withBorder radius="md" style={{ flex: 1 }}>
            <Title order={4} mb="xs">
              {t("home.card2.title", "Try it in 10 seconds")}
            </Title>

            <Text mb="xs">
              {t(
                "home.card2.body",
                "Go to Admin → pick a key → change the text for one locale → switch languages here.",
              )}
            </Text>

            <Group gap="xs">
              <Text size="xs" c="dimmed">
                {t("home.card2.key_label", "Key")}:
              </Text>
              <Code>home.card2.body</Code>
            </Group>

            <Divider my="xs" />

            <Group justify="space-between" align="center">
              <Button
                radius="md"
                variant="light"
                color="teal"
                onClick={() => navigate("/admin")}
              >
                {t("home.card2.cta", "Open Admin")}
              </Button>

              <Text size="xs" c="dimmed">
                {t("home.card2.note", "No rebuild needed")}
              </Text>
            </Group>
          </Card>
        </Group>

        {/* Proof section */}
        <Card withBorder radius="md">
          <Group justify="space-between" align="flex-start" mb="xs">
            <Box>
              <Title order={5}>
                {t("home.proof.title", "Live proof (what you're seeing)")}
              </Title>
              <Text size="sm" c="dimmed">
                {t(
                  "home.proof.subtitle",
                  "Every visible string on this page is looked up by key at runtime.",
                )}
              </Text>
            </Box>
          </Group>

          <Divider my="xs" />

          <Stack gap={6}>
            <Group justify="space-between" align="center">
              <Text fw={600}>
                {t("home.proof.row1.label", "This sentence comes from the DB")}
              </Text>
              <Code>home.proof.row1.label</Code>
            </Group>

            <Text>
              {t(
                "home.proof.row1.value",
                "Change me in Admin for one locale only, then switch languages to see the contrast.",
              )}
            </Text>

            <Group gap="xs" mt={4}>
              <Text size="xs" c="dimmed">
                {t("home.proof.key_label", "Key")}:
              </Text>
              <Code>home.proof.row1.value</Code>
            </Group>

            <Divider my="xs" />

            {/* Fallback/missing translation explanation (works even if everything is translated) */}
            <Title order={6}>
              {t("home.fallback.title", "Fallback behavior")}
            </Title>
            <Text size="sm">
              {t(
                "home.fallback.body",
                "If a translation is missing for the selected language, the app can fall back to default text instead of breaking the UI.",
              )}
            </Text>
            <Group gap="xs" mt={4}>
              <Text size="xs" c="dimmed">
                {t("home.fallback.key_label", "Key")}:
              </Text>
              <Code>home.fallback.body</Code>
            </Group>
          </Stack>
        </Card>
      </Stack>
    </Box>
  );
}
