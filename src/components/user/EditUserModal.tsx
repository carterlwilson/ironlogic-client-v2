"use client";

import { useState, useEffect } from 'react';
import {
  Modal,
  Button,
  Stack,
  TextInput,
  Select,
  Group,
  Text,
  Alert,
  Switch
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX, IconUserEdit } from '@tabler/icons-react';
import { UpdateUserRequest, UserListItem } from '@ironlogic/shared';
import { adminApi } from '@/lib/admin-api';

interface EditUserModalProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user: UserListItem;
  gyms: Array<{ id: string; name: string }>;
}

export function EditUserModal({ opened, onClose, onSuccess, user, gyms }: EditUserModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasGymMembership, setHasGymMembership] = useState(!!user.gymMembership);

  const form = useForm<UpdateUserRequest & { gymMembershipEnabled: boolean }>({
    initialValues: {
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      gymMembership: user.gymMembership ? {
        gymId: user.gymMembership.gymId,
        role: user.gymMembership.role,
        status: user.gymMembership.status
      } : undefined,
      gymMembershipEnabled: !!user.gymMembership
    },
    validate: {
      email: (value) => {
        if (!value?.trim()) return 'Email is required';
        if (!/^\S+@\S+$/.test(value)) return 'Invalid email format';
        return null;
      },
      name: (value) => (value && value.trim().length < 2 ? 'Name must be at least 2 characters' : null),
      gymMembership: (value, values) => {
        if (hasGymMembership && (!value || !value.gymId)) {
          return 'Gym is required when gym membership is enabled';
        }
        return null;
      }
    }
  });

  // Update form when user prop changes
  useEffect(() => {
    if (opened) {
      const userHasGym = !!user.gymMembership;
      setHasGymMembership(userHasGym);
      form.setValues({
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
        gymMembership: user.gymMembership ? {
          gymId: user.gymMembership.gymId,
          role: user.gymMembership.role,
          status: user.gymMembership.status
        } : undefined,
        gymMembershipEnabled: userHasGym
      });
    }
  }, [user, opened]);

  const handleSubmit = async (values: UpdateUserRequest & { gymMembershipEnabled: boolean }) => {
    try {
      setLoading(true);
      setError(null);

      const updateData: UpdateUserRequest = {
        email: values.email,
        name: values.name,
        role: values.role,
        isActive: values.isActive,
        gymMembership: hasGymMembership && values.gymMembership ? values.gymMembership : null
      };

      await adminApi.updateUser(user.id, updateData);

      notifications.show({
        title: 'Success',
        message: 'User updated successfully!',
        color: 'green',
        icon: <IconCheck size="1rem" />
      });

      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update user';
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

  const gymOptions = gyms.map(gym => ({
    value: gym.id,
    label: gym.name
  }));

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="sm">
          <IconUserEdit size="1.2rem" />
          <Text fw={600}>Edit User</Text>
        </Group>
      }
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          {error && (
            <Alert color="red" variant="light">
              {error}
            </Alert>
          )}

          <TextInput
            label="Name"
            placeholder="Enter full name"
            required
            {...form.getInputProps('name')}
          />

          <TextInput
            label="Email"
            placeholder="Enter email address"
            required
            type="email"
            {...form.getInputProps('email')}
          />

          <Select
            label="System Role"
            description="Admin users have access to all system features"
            required
            data={[
              { value: 'user', label: 'User' },
              { value: 'admin', label: 'Admin' }
            ]}
            {...form.getInputProps('role')}
          />

          <Switch
            label="Active User"
            description="Inactive users cannot log in"
            {...form.getInputProps('isActive')}
          />

          <Switch
            label="Has gym membership"
            description="Assign this user to a specific gym"
            checked={hasGymMembership}
            onChange={(event) => {
              setHasGymMembership(event.currentTarget.checked);
              if (!event.currentTarget.checked) {
                form.setFieldValue('gymMembership', undefined);
              }
            }}
          />

          {hasGymMembership && (
            <Stack gap="sm">
              <Select
                label="Gym"
                placeholder="Select a gym"
                required={hasGymMembership}
                data={gymOptions}
                searchable
                value={form.values.gymMembership?.gymId || ''}
                onChange={(value) => {
                  form.setFieldValue('gymMembership', {
                    gymId: value || '',
                    role: form.values.gymMembership?.role || 'client',
                    status: form.values.gymMembership?.status || 'active'
                  });
                }}
              />

              <Select
                label="Gym Role"
                required={hasGymMembership}
                data={[
                  { value: 'client', label: 'Client' },
                  { value: 'trainer', label: 'Trainer' },
                  { value: 'owner', label: 'Owner' }
                ]}
                value={form.values.gymMembership?.role || 'client'}
                onChange={(value) => {
                  if (form.values.gymMembership) {
                    form.setFieldValue('gymMembership', {
                      ...form.values.gymMembership,
                      role: value as 'owner' | 'trainer' | 'client'
                    });
                  }
                }}
              />

              <Select
                label="Membership Status"
                required={hasGymMembership}
                data={[
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' }
                ]}
                value={form.values.gymMembership?.status || 'active'}
                onChange={(value) => {
                  if (form.values.gymMembership) {
                    form.setFieldValue('gymMembership', {
                      ...form.values.gymMembership,
                      status: value as 'active' | 'inactive'
                    });
                  }
                }}
              />
            </Stack>
          )}

          <Group justify="flex-end" gap="sm">
            <Button
              variant="light"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              color="forest"
              loading={loading}
            >
              Update User
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}