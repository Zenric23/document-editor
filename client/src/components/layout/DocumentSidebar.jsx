
import {
  Button,
  Stack,
  Text,
  NavLink,
  Divider,
} from '@mantine/core';
import {
  IconFileText,
  IconUsers,
  IconPlus,
} from '@tabler/icons-react';

export default function DocumentSidebar({
  documents = [],
  selectedId,
  onSelect,
  onCreate,
  activeView = 'owned',
  onViewChange,
}) {
  return (
    <Stack gap="md">
      <Button
        leftSection={<IconPlus size={16} />}
        onClick={onCreate}
        fullWidth
      >
        New document
      </Button>

      <Stack gap={4}>
        <NavLink
          label="My Documents"
          leftSection={<IconFileText size={16} />}
          active={activeView === 'owned'}
          onClick={() => onViewChange('owned')}
        />
        <NavLink
          label="Shared with Me"
          leftSection={<IconUsers size={16} />}
          active={activeView === 'shared'}
          onClick={() => onViewChange('shared')}
        />
      </Stack>

      <Divider />

      <Text size="xs" fw={700} c="dimmed">
        DOCUMENTS
      </Text>

      <Stack gap={4}>
        {documents.map((document) => (
          <NavLink
            key={document._id}
            label={document.title}
            leftSection={<IconFileText size={16} />}
            active={selectedId === document._id}
            onClick={() => onSelect(document._id)}
          />
        ))}
      </Stack>
    </Stack>
  );
}
