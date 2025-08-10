"use client";

import { useState } from 'react';
import {
  Modal,
  Button,
  Stack,
  Group,
  Text,
  Alert,
  Badge
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX, IconUserMinus, IconAlertTriangle } from '@tabler/icons-react';
import { UserListItem } from '@ironlogic/shared';
import { adminApi } from '@/lib/admin-api';

interface DeleteUserConfirmationProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user: UserListItem;
}

export function DeleteUserConfirmation({ opened, onClose, onSuccess, user }: DeleteUserConfirmationProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    try {
      setLoading(true);
      setError(null);

      await adminApi.deleteUser(user.id);

      notifications.show({
        title: 'Success',
        message: `User "${user.name}" has been deleted successfully`,
        color: 'green',
        icon: <IconCheck size="1rem" />
      });

      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete user';
      setError(errorMessage);
      notifications.show({
        title: 'Error',
        message: errorMessage,
        color: 'red',
        icon: <IconX size="1rem" />
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setError(null);
      onClose();
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="sm">
          <IconUserMinus size="1.2rem" color="red" />
          <Text fw={600} c="red">Delete User</Text>
        </Group>
      }
      size="md"
    >
      <Stack gap="md">
        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}

        <Alert 
          icon={<IconAlertTriangle size="1rem" />}
          title="Warning"
          color="orange"
          variant="light"
        >
          This action cannot be undone. The user and all associated data will be permanently deleted.
        </Alert>

        <Stack gap="sm">
          <Text size="sm" c="gray.7">
            You are about to delete the following user:
          </Text>
          
          <Stack gap="xs" p="md" bg="gray.0" style={{ borderRadius: '8px' }}>
            <Group justify="space-between">
              <Text fw={500}>{user.name}</Text>
              <Badge 
                color={user.role === 'admin' ? 'red' : 'blue'}
                variant="light"
              >
                {user.role}
              </Badge>
            </Group>
            
            <Text size="sm" c="gray.6">{user.email}</Text>
            
            {user.gymMembership && (
              <Group gap="xs">
                <Text size="sm" c="gray.6">Gym:</Text>
                <Text size="sm">{user.gymMembership.gymName}</Text>
                <Badge 
                  size="xs" 
                  color={
                    user.gymMembership.role === 'owner' ? 'orange' :
                    user.gymMembership.role === 'trainer' ? 'green' : 'gray'
                  }
                >
                  {user.gymMembership.role}
                </Badge>
              </Group>
            )}
            
            <Group gap="xs">
              <Text size="sm" c="gray.6">Status:</Text>
              <Badge 
                color={user.isActive ? 'green' : 'red'}
                variant="light"
                size="xs"
              >
                {user.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </Group>
          </Stack>

          {user.gymMembership && (
            <Alert color="yellow" variant="light">
              <Text size="sm">
                This user's gym membership will also be removed from "{user.gymMembership.gymName}".
              </Text>
            </Alert>
          )}
        </Stack>

        <Group justify="flex-end" gap="sm">
          <Button
            variant="light"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            color="red"
            loading={loading}
            onClick={handleDelete}
          >
            Delete User
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}