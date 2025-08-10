"use client";

import { Modal, Text, Button, Group, Stack, Alert } from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";
import type { Client } from "@ironlogic/shared";

interface DeleteClientConfirmationProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: () => void;
  client: Client;
  loading?: boolean;
}

export function DeleteClientConfirmation({
  opened,
  onClose,
  onConfirm,
  client,
  loading = false,
}: DeleteClientConfirmationProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Delete Client"
      size="sm"
      centered
    >
      <Stack gap="md">
        <Alert icon={<IconAlertTriangle size="1rem" />} color="orange">
          This action cannot be undone. The client's account will also be deactivated.
        </Alert>
        
        <Text>
          Are you sure you want to delete{" "}
          <strong>{client.firstName} {client.lastName}</strong>?
        </Text>
        
        <Text size="sm" c="dimmed">
          This will:
        </Text>
        
        <Stack gap="xs" pl="md">
          <Text size="sm" c="dimmed">• Remove the client from your gym</Text>
          <Text size="sm" c="dimmed">• Deactivate their user account</Text>
          <Text size="sm" c="dimmed">• Preserve their historical data</Text>
        </Stack>

        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            color="red" 
            onClick={onConfirm} 
            loading={loading}
          >
            Delete Client
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}