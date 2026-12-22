import { FileButton, Button } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconFileImport } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export default function ImportDocumentButton({ onImported }) {
  const queryClient = useQueryClient();

  const importMutation = useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("file", file);

      const { data } = await api.post("/documents/import", formData);

      return data.document;
    },

    onSuccess: async (document) => {
      await queryClient.invalidateQueries({
        queryKey: ["documents"],
      });

      notifications.show({
        title: "Import successful",
        message: `${document.title} has been imported.`,
        color: "green",
      });

      onImported?.(document);
    },

    onError: (error) => {
      notifications.show({
        title: "Import failed",
        message:
          error.response?.data?.message ||
          "Unable to import the selected file.",
        color: "red",
      });
    },
  });

  return (
    <FileButton
      onChange={(file) => {
        if (file) {
          importMutation.mutate(file);
        }
      }}
      accept=".txt,.md,.docx"
    >
      {(props) => (
        <Button
          {...props}
          leftSection={<IconFileImport size={16} />}
          loading={importMutation.isPending}
          fullWidth
          color="indigo"
        >
          Import document
        </Button>
      )}
    </FileButton>
  );
}
