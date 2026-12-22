import { useEffect, useState } from "react";
import {
  Modal,
  TextInput,
  Select,
  Button,
  Group,
  Stack,
  Text,
  ActionIcon,
  Divider,
  Loader,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconTrash } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";

export default function ShareDialog({ opened, onClose, documentId }) {
  const queryClient = useQueryClient();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("viewer");

  const sharesQuery = useQuery({
    queryKey: ["document-shares", documentId],
    queryFn: async () => {
      const { data } = await api.get(`/documents/${documentId}/shares`);
      return data.shares;
    },
    enabled: opened && Boolean(documentId),
  });

  const refreshShares = () =>
    queryClient.invalidateQueries({
      queryKey: ["document-shares", documentId],
    });

  const shareMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/documents/${documentId}/shares`, {
        email: email.trim(),
        role,
      });
      return data.share;
    },
    onSuccess: () => {
      setEmail("");
      setRole("viewer");
      refreshShares();

      notifications.show({
        title: "Access granted",
        message: "The document has been shared successfully.",
        color: "green",
      });
    },
    onError: (error) => {
      notifications.show({
        title: "Unable to share document",
        message: error.response?.data?.message || "Something went wrong.",
        color: "red",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ shareId, role }) => {
      const { data } = await api.patch(
        `/documents/${documentId}/shares/${shareId}`,
        { role },
      );
      return data.share;
    },
    onSuccess: refreshShares,
    onError: (error) => {
      notifications.show({
        title: "Unable to update permission",
        message: error.response?.data?.message || "Something went wrong.",
        color: "red",
      });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (shareId) => {
      await api.delete(`/documents/${documentId}/shares/${shareId}`);
    },
    onSuccess: () => {
      refreshShares();

      notifications.show({
        title: "Access removed",
        message: "The collaborator can no longer access this document.",
        color: "green",
      });
    },
    onError: (error) => {
      notifications.show({
        title: "Unable to remove access",
        message: error.response?.data?.message || "Something went wrong.",
        color: "red",
      });
    },
  });

  useEffect(() => {
    if (!opened) {
      setEmail("");
      setRole("viewer");
    }
  }, [opened]);

  const handleShare = () => {
    if (!email.trim()) return;
    shareMutation.mutate();
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Share document" centered>
      <Stack>
        <Text size="sm" c="dimmed">
          Invite another registered user to access this document.
        </Text>

        <TextInput
          label="Email address"
          placeholder="collaborator@example.com"
          value={email}
          onChange={(event) => setEmail(event.currentTarget.value)}
        />

        <Select
          label="Permission"
          value={role}
          onChange={(value) => setRole(value || "viewer")}
          data={[
            { value: "viewer", label: "Viewer — Can view only" },
            { value: "editor", label: "Editor — Can edit" },
          ]}
        />

        <Button
          onClick={handleShare}
          loading={shareMutation.isPending}
          disabled={!email.trim()}
        >
          Share
        </Button>

        <Divider />

        <Text fw={600}>People with access</Text>

        {sharesQuery.isLoading ? (
          <Loader size="sm" />
        ) : sharesQuery.isError ? (
          <Text size="sm" c="red">
            Could not load collaborators.
          </Text>
        ) : sharesQuery.data?.length ? (
          <Stack gap="sm">
            {sharesQuery.data.map((share) => (
              <Group key={share._id} justify="space-between" wrap="nowrap">
                <Stack gap={2}>
                  <Text size="sm" fw={500}>
                    {share.userId?.name || share.userId?.email}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {share.userId?.email}
                  </Text>
                </Stack>

                <Group gap="xs" wrap="nowrap">
                  <Select
                    size="xs"
                    w={115}
                    value={share.role}
                    data={[
                      { value: "viewer", label: "Viewer" },
                      { value: "editor", label: "Editor" },
                    ]}
                    disabled={updateMutation.isPending}
                    onChange={(value) => {
                      if (value && value !== share.role) {
                        updateMutation.mutate({
                          shareId: share._id,
                          role: value,
                        });
                      }
                    }}
                  />

                  <ActionIcon
                    color="red"
                    variant="subtle"
                    aria-label="Remove access"
                    loading={
                      removeMutation.isPending &&
                      removeMutation.variables === share._id
                    }
                    onClick={() => {
                      removeMutation.mutate(share._id);
                    }}
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Group>
            ))}
          </Stack>
        ) : (
          <Text size="sm" c="dimmed">
            This document has not been shared yet.
          </Text>
        )}
      </Stack>
    </Modal>
  );
}
