import { Link, useLocation } from "react-router";
import {
  Box,
  Container,
  Group,
  Menu,
  Text,
  ThemeIcon,
  UnstyledButton,
  rem,
  ActionIcon,
  Tooltip,
} from "@mantine/core";
import {
  IconChevronDown,
  IconCheck,
  IconWorld,
  IconMail,
  IconBrandGithub,
  IconBrandLinkedin,
  IconUser,
} from "@tabler/icons-react";
import ReactCountryFlag from "react-country-flag";
import { useTranslation } from "../context/useTranslation";

function NavItem({
  to,
  label,
  active,
}: {
  to: string;
  label: string;
  active: boolean;
}) {
  return (
    <UnstyledButton
      component={Link}
      to={to}
      style={{
        padding: "8px 12px",
        borderRadius: rem(10),
        fontWeight: 600,
        fontSize: rem(14),
        textDecoration: "none",
        transition: "background-color 120ms ease, color 120ms ease",
        color: active
          ? "var(--mantine-color-teal-7)"
          : "var(--mantine-color-gray-7)",
        backgroundColor: active ? "var(--mantine-color-teal-0)" : "transparent",
      }}
      onMouseEnter={(e) => {
        if (!active)
          e.currentTarget.style.backgroundColor = "var(--mantine-color-gray-0)";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.backgroundColor = "transparent";
      }}
    >
      {label}
    </UnstyledButton>
  );
}

function Flag({
  countryCode,
  title,
}: {
  countryCode?: string | null;
  title?: string;
}) {
  if (!countryCode) {
    return <IconWorld size={18} style={{ opacity: 0.6 }} aria-hidden />;
  }

  return (
    <ReactCountryFlag
      svg
      countryCode={countryCode.toUpperCase()}
      title={title}
      aria-label={title}
      style={{
        width: rem(20),
        height: rem(20),
        borderRadius: rem(4),
      }}
    />
  );
}

export default function Navigation() {
  const location = useLocation();
  const { locales, locale, setLocale, t, loading } = useTranslation();

  const current = locales.find((l) => l.code === locale);
  const currentLabel = current ? `${current.name} (${current.code})` : locale;

  const isHome = location.pathname === "/";
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <Box
      py="xs"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "saturate(180%) blur(10px)",
        background:
          "color-mix(in srgb, var(--mantine-color-body) 85%, transparent)",
        borderBottom: "1px solid var(--mantine-color-gray-3)",
      }}
    >
      <Container size="xl">
        <Group justify="space-between" align="center">
          {/* Logo */}
          <Group gap="sm" wrap="nowrap">
            <Box
              component={Link}
              to="/"
              style={{
                textDecoration: "none",
                color: "inherit",
              }}
              aria-label={t("nav.home", "Home")}
            >
              <Group
                gap="sm"
                wrap="nowrap"
                style={{
                  cursor: "pointer",
                  transition: "transform 140ms ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.02)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <Box
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: rem(12),
                    display: "grid",
                    placeItems: "center",
                    background:
                      "linear-gradient(135deg, var(--mantine-color-green-7), var(--mantine-color-teal-4))",
                    boxShadow: "0 8px 22px rgba(0,0,0,0.10)",
                  }}
                  aria-hidden
                >
                  <IconWorld size={24} color="white" />
                </Box>

                <Box>
                  <Text fw={600} size="md" lh={1.1}>
                    {t("nav.brand.title", "Database-driven i18n")}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {t("nav.brand.subtitle", "Example localization app")}
                  </Text>
                </Box>
              </Group>
            </Box>
          </Group>

          {/* Nav */}
          <Group
            gap={5}
            style={{
              padding: 5,
              borderRadius: rem(14),
              background: "var(--mantine-color-gray-0)",
            }}
          >
            <NavItem to="/" label={t("nav.home", "Home")} active={isHome} />
            <NavItem
              to="/admin"
              label={t("nav.admin", "Admin")}
              active={isAdmin}
            />
          </Group>

          <Group gap="xs" wrap="nowrap">
            {/* Contact menu */}
            <Menu
              position="bottom-end"
              withinPortal
              shadow="md"
              radius="md"
              width={160}
              withArrow
              offset={0}
            >
              <Menu.Target>
                <Tooltip label={t("nav.contact.tooltip", "Contact")} withArrow>
                  <ActionIcon
                    variant="subtle"
                    radius="xl"
                    size="xl"
                    aria-label={t("nav.contact.aria", "Contact")}
                    color="teal"
                  >
                    <IconMail size={24} />
                  </ActionIcon>
                </Tooltip>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Label>{t("nav.contact.label", "Contact")}</Menu.Label>

                <Menu.Item
                  component="a"
                  href="mailto:danko@avera-platform.com"
                  leftSection={<IconMail size={20} />}
                  color="teal"
                  fw={700}
                >
                  {t("nav.contact.email", "Email")}
                </Menu.Item>

                <Menu.Item
                  component="a"
                  href="https://www.linkedin.com/in/danko-mihalic/"
                  target="_blank"
                  rel="noreferrer"
                  leftSection={<IconBrandLinkedin size={20} />}
                  color="teal"
                  fw={700}
                >
                  {t("nav.contact.linkedin", "LinkedIn")}
                </Menu.Item>

                <Menu.Item
                  component="a"
                  href="https://github.com/danko167"
                  target="_blank"
                  rel="noreferrer"
                  leftSection={<IconBrandGithub size={20} />}
                  color="teal"
                  fw={700}
                >
                  {t("nav.contact.github", "GitHub")}
                </Menu.Item>

                <Menu.Item
                  component="a"
                  href="https://bydanko.com"
                  target="_blank"
                  rel="noreferrer"
                  leftSection={<IconUser size={20} />}
                  color="teal"
                  fw={700}
                >
                  {t("nav.contact.portfolio", "Portfolio")}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>

            {/* Language menu */}
            <Menu
              position="bottom-end"
              width={260}
              withinPortal
              shadow="md"
              radius="md"
              withArrow
              offset={3}
            >
              <Menu.Target>
                <UnstyledButton
                  style={{
                    padding: "6px 8px",
                    borderRadius: rem(12),
                    border: "1px solid var(--mantine-color-gray-3)",
                    background: "var(--mantine-color-body)",
                    transition: "background-color 120ms ease",
                    opacity: loading ? 0.8 : 1,
                    cursor: loading ? "not-allowed" : "pointer",
                  }}
                  onMouseEnter={(e) => {
                    if (!loading)
                      e.currentTarget.style.backgroundColor =
                        "var(--mantine-color-gray-0)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "var(--mantine-color-body)";
                  }}
                  aria-label={t("nav.language.aria", "Language selector")}
                  disabled={loading}
                >
                  <Group gap="xs" wrap="nowrap">
                    <ThemeIcon
                      variant="subtle"
                      color="teal"
                      radius="xl"
                      size="md"
                      aria-hidden
                    >
                      <IconWorld size={20} />
                    </ThemeIcon>

                    <Group gap="xs" wrap="nowrap">
                      <Flag
                        countryCode={current?.flag_code}
                        title={currentLabel}
                      />
                      <Text size="sm" fw={600}>
                        {current
                          ? current.code
                          : t("nav.language.loading", "…")}
                      </Text>
                    </Group>

                    <IconChevronDown
                      size={16}
                      style={{ marginLeft: 6, opacity: 0.7 }}
                      color="teal"
                    />
                  </Group>
                </UnstyledButton>
              </Menu.Target>

              <Menu.Dropdown style={{ width: "200px" }}>
                <Menu.Label>{t("nav.language.label", "Language")}</Menu.Label>

                {locales.map((l) => {
                  const label = `${l.name} (${l.code})`;
                  const active = l.code === locale;

                  return (
                    <Menu.Item
                      key={l.code}
                      onClick={() => setLocale(l.code)}
                      rightSection={
                        active ? (
                          <IconCheck
                            size={16}
                            style={{
                              color: "var(--mantine-color-teal-6)",
                            }}
                          />
                        ) : null
                      }
                    >
                      <Group gap="xs" wrap="nowrap">
                        <Flag countryCode={l.flag_code} title={label} />
                        <Box style={{ flex: 1 }}>
                          <Text size="sm" fw={600}>
                            {l.name}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {l.code}
                          </Text>
                        </Box>
                      </Group>
                    </Menu.Item>
                  );
                })}
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Container>
    </Box>
  );
}
