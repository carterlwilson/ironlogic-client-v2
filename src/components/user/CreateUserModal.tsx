"use client";

import { useState } from 'react';
import {
  Modal,
  Button,
  Stack,
  TextInput,
  Select,
  Group,
  Text,
  Alert,
  Switch,
  PasswordInput
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX, IconUserPlus } from '@tabler/icons-react';
import { CreateUserRequest } from '@ironlogic/shared';
import { adminApi } from '@/lib/admin-api';

interface CreateUserModalProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: () => void;
  gyms: Array<{ id: string; name: string }>;
}

export function CreateUserModal({ opened, onClose, onSuccess, gyms }: CreateUserModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasGymMembership, setHasGymMembership] = useState(false);

  const form = useForm<CreateUserRequest & { confirmPassword: string }>({
    initialValues: {
      email: '',
      name: '',
      password: '',
      confirmPassword: '',
      role: 'user' as const,
      gymMembership: undefined
    },
    validate: {
      email: (value) => {
        if (!value.trim()) return 'Email is required';
        if (!/^\S+@\S+$/.test(value)) return 'Invalid email format';
        return null;
      },
      name: (value) => (value.trim().length < 2 ? 'Name must be at least 2 characters' : null),
      password: (value) => {
        if (!value) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        return null;
      },
      confirmPassword: (value, values) => {
        if (value !== values.password) return 'Passwords do not match';
        return null;
      },
      gymMembership: (value) => {
        if (hasGymMembership && (!value || !value.gymId)) {
          return 'Gym is required when gym membership is enabled';
        }
        return null;
      }
    }
  });

  const handleSubmit = async (values: CreateUserRequest & { confirmPassword: string }) => {
    try {
      setLoading(true);
      setError(null);

      const userData: CreateUserRequest = {
        email: values.email,
        name: values.name,
        password: values.password,
        role: values.role,
        gymMembership: hasGymMembership ? values.gymMembership : undefined
      };

      await adminApi.createUser(userData);

      notifications.show({
        title: 'Success',
        message: 'User created successfully!',
        color: 'green',
        icon: <IconCheck size="1rem" />
      });

      form.reset();
      setHasGymMembership(false);
      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create user';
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
      form.reset();
      setHasGymMembership(false);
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
          <IconUserPlus size="1.2rem" />
          <Text fw={600}>Create New User</Text>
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

          <PasswordInput
            label="Password"
            placeholder="Enter password"
            required
            {...form.getInputProps('password')}
          />

          <PasswordInput
            label="Confirm Password"
            placeholder="Confirm password"
            required
            {...form.getInputProps('confirmPassword')}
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
            label="Assign gym membership"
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
                {...form.getInputProps('gymMembership.gymId')}
                onChange={(value) => {
                  form.setFieldValue('gymMembership', {
                    gymId: value || '',
                    role: form.values.gymMembership?.role || 'client',
                    status: 'active'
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
                {...form.getInputProps('gymMembership.role')}
                onChange={(value) => {
                  if (form.values.gymMembership) {
                    form.setFieldValue('gymMembership', {
                      ...form.values.gymMembership,
                      role: value as 'owner' | 'trainer' | 'client'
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
              Create User
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}