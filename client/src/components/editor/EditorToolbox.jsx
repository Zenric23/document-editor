import { Group, ActionIcon, Divider, Tooltip } from "@mantine/core";
import {
  IconBold,
  IconItalic,
  IconUnderline,
  IconList,
  IconListNumbers,
  IconH1,
  IconH2,
} from "@tabler/icons-react";

export default function EditorToolbar({ editor }) {
  if (!editor) return null;

  const button = (label, icon, action, active = false) => (
    <Tooltip label={label} key={label}>
      <ActionIcon
        variant={active ? "light" : "subtle"}
        color={active ? "blue" : "gray"}
        onClick={action}
        aria-label={label}
      >
        {icon}
      </ActionIcon>
    </Tooltip>
  );

  return (
    <Group gap={6}>
      {button(
        "Bold",
        <IconBold size={18} />,
        () => editor.chain().focus().toggleBold().run(),
        editor.isActive("bold"),
      )}

      {button(
        "Italic",
        <IconItalic size={18} />,
        () => editor.chain().focus().toggleItalic().run(),
        editor.isActive("italic"),
      )}

      {button(
        "Underline",
        <IconUnderline size={18} />,
        () => editor.chain().focus().toggleUnderline().run(),
        editor.isActive("underline"),
      )}

      <Divider orientation="vertical" />

      {button(
        "Heading 1",
        <IconH1 size={18} />,
        () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
        editor.isActive("heading", { level: 1 }),
      )}

      {button(
        "Heading 2",
        <IconH2 size={18} />,
        () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        editor.isActive("heading", { level: 2 }),
      )}

      <Divider orientation="vertical" />

      {button(
        "Bullet list",
        <IconList size={18} />,
        () => editor.chain().focus().toggleBulletList().run(),
        editor.isActive("bulletList"),
      )}

      {button(
        "Numbered list",
        <IconListNumbers size={18} />,
        () => editor.chain().focus().toggleOrderedList().run(),
        editor.isActive("orderedList"),
      )}
    </Group>
  );
}
