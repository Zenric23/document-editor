import { AppShell, Group, Text, Avatar } from "@mantine/core";

export default function AppLayout({ children }) {
  return (
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header px="md">
        <Group h="100%" justify="space-between">
          <Text fw={700} size="lg">
            Document Editor
          </Text>
          <Avatar color="blue" radius="xl">
            DE
          </Avatar>
        </Group>
      </AppShell.Header>

      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
}
