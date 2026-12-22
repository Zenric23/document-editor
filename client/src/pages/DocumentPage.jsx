import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, Button, Grid, Group, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";

import AppLayout from "../components/layout/AppLayout";
import DocumentSidebar from "../components/layout/DocumentSidebar";
import DocumentEditor from "../components/editor/DocumentEditor";
import { api } from "../lib/api";
import ShareDialog from "../components/sharing/SharingDialog";
import ImportDocumentButton from "../components/ImportDocumentButton";

export default function DocumentsPage({ user, onLogout }) {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState(null);
  const [activeView, setActiveView] = useState("owned");
  const [shareOpened, setShareOpened] = useState(false);

  const documentsQuery = useQuery({
    queryKey: ["documents", activeView],
    queryFn: async () => {
      const response = await api.get("/documents", {
        params: {
          view: activeView === "shared" ? "shared" : "owned",
        },
      });

      return response.data.documents;
    },
  });

  const documentQuery = useQuery({
    queryKey: ["document", selectedId],
    queryFn: async () => {
      const response = await api.get(`/documents/${selectedId}`);
      return response.data.document;
    },
    enabled: Boolean(selectedId),
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post("/documents", {
        title: "Untitled document",
      });

      return response.data.document;
    },
    onSuccess: async (document) => {
      await queryClient.invalidateQueries({
        queryKey: ["documents", "owned"],
      });

      setActiveView("owned");
      setSelectedId(document._id);
    },
    onError: () => {
      notifications.show({
        title: "Error",
        message: "Unable to create document.",
        color: "red",
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async ({ documentId, title, content, revision }) => {
      const response = await api.patch(`/documents/${documentId}`, {
        title,
        content,
        revision,
      });

      return response.data.document;
    },

    onSuccess: async (savedDocument) => {
      // Update the currently cached document with the latest revision.
      queryClient.setQueryData(["document", savedDocument._id], savedDocument);

      // Refresh the document lists.
      await queryClient.invalidateQueries({
        queryKey: ["documents"],
      });

      notifications.show({
        title: "Document saved",
        message: "Your changes have been saved successfully.",
        color: "green",
      });
    },

    onError: (error) => {
      const status = error.response?.status;

      let message = "Unable to save your document. Please try again.";

      if (status === 409) {
        message =
          "This document was modified elsewhere. Reload it before saving.";
      } else if (status === 403) {
        message = "You do not have permission to edit this document.";
      } else if (status === 401) {
        message = "Your session has expired. Please log in again.";
      }

      notifications.show({
        title: "Save failed",
        message,
        color: "red",
      });

      if (status === 409) {
        queryClient.invalidateQueries({
          queryKey: ["document", selectedId],
        });
      }
    },
  });

  const documents = documentsQuery.data || [];
  const selectedDocument = documentQuery.data;

  return (
    <AppLayout>
      <Stack gap="md">
        <Group justify="space-between">
          <Group>
            <Text fw={600}>{user.name}</Text>
            <Badge color="green">Connected</Badge>
          </Group>

          <Button variant="subtle" color="gray" onClick={onLogout}>
            Log out
          </Button>
        </Group>

        <Grid gutter="lg">
          <Grid.Col span={{ base: 12, md: 3 }}>
            <Stack gap="xs">
              <ImportDocumentButton
                onImported={(document) => {
                  setActiveView("owned");
                  setSelectedId(document._id);
                }}
              />
              <DocumentSidebar
                documents={documents}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onCreate={() => createMutation.mutate()}
                activeView={activeView}
                onViewChange={(view) => {
                  setActiveView(view);
                  setSelectedId(null);
                }}
              />
            </Stack>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 9 }}>
            <Stack gap="md">
              <Text size="sm" c="dimmed">
                {activeView === "owned" ? "My Documents" : "Shared with Me"}
              </Text>

              {documentsQuery.isLoading && (
                <Text c="dimmed">Loading documents...</Text>
              )}

              {documentsQuery.isError && (
                <Text c="red">Unable to load documents.</Text>
              )}

              {selectedId && documentQuery.isLoading && (
                <Text c="dimmed">Loading document...</Text>
              )}

              {selectedDocument && (
                <>
                  <DocumentEditor
                    key={selectedDocument._id}
                    document={selectedDocument}
                    saving={saveMutation.isPending}
                    onSave={({ title, content, revision }) => {
                      saveMutation.mutate({
                        documentId: selectedDocument._id,
                        title,
                        content,
                        revision,
                      });
                    }}
                    onShare={() => setShareOpened(true)}
                  />

                  <ShareDialog
                    opened={shareOpened}
                    onClose={() => setShareOpened(false)}
                    documentId={selectedDocument?._id}
                  />
                </>
              )}

              {!selectedId && (
                <Text c="dimmed">Select a document or create a new one.</Text>
              )}
            </Stack>
          </Grid.Col>
        </Grid>
      </Stack>
    </AppLayout>
  );
}
