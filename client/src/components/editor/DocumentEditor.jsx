import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {
  Paper,
  TextInput,
  Group,
  Button,
  Text,
  Stack,
  Divider,
} from "@mantine/core";
import EditorToolbar from "./EditorToolbox";

export default function DocumentEditor({
  document,
  onSave,
  onShare,
  saving = false,
}) {
  const [title, setTitle] = useState(document.title);

  const isOwner = document.accessRole === "owner";
  const canEdit = isOwner || document.accessRole === "editor";

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: document.content,
    editable: canEdit,
    editorProps: {
      attributes: {
        class: "document-editor-content",
      },
    },
  });

  useEffect(() => {
    setTitle(document.title);
    editor?.commands.setContent(document.content);
  }, [document._id, document.revision, editor]);

  console.log("editor.getJSON()", editor.getJSON());

  useEffect(() => {
    editor?.setEditable(canEdit);
  }, [editor, canEdit]);

  if (!editor) return null;

  const handleSave = () => {
    onSave({
      title: isOwner ? title.trim() : undefined,
      content: editor.getJSON(),
      revision: document.revision,
    });
  };

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <TextInput
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
          variant="unstyled"
          size="xl"
          readOnly={!isOwner}
          styles={{ input: { fontWeight: 700 } }}
          aria-label="Document title"
        />

        <Group>
          {isOwner && (
            <Button variant="default" onClick={onShare}>
              Share
            </Button>
          )}

          {canEdit && (
            <Button
              loading={saving}
              disabled={saving || !title.trim()}
              onClick={handleSave}
            >
              Save
            </Button>
          )}
        </Group>
      </Group>

      <Paper withBorder radius="md" p="md">
        {canEdit && (
          <>
            <EditorToolbar editor={editor} />
            <Divider my="md" />
          </>
        )}

        <EditorContent editor={editor} />
      </Paper>

      <Text size="xs" c="dimmed">
        {canEdit ? "Remember to save your changes." : "Read-only access"}
      </Text>
    </Stack>
  );
}
