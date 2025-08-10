'use client';

import { useState } from 'react';
import { Modal, Select, Button, Stack, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useAssignProgram } from '@/lib/hooks/usePrograms';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api/client';
import { useQuery } from '@tanstack/react-query';
import type { Program, Client } from '@ironlogic/shared';

interface AssignProgramModalProps {
  opened: boolean;
  onClose: () => void;
  program: Program;
}

interface FormData {
  clientId: string;
}

export function AssignProgramModal({ opened, onClose, program }: AssignProgramModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const assignMutation = useAssignProgram();

  const gymId = user?.gymMemberships?.[0]?.gym?.id;

  const { data: clients = [] } = useQuery({
    queryKey: ['clients', gymId],
    queryFn: () => gymId ? apiClient.getGymClients(gymId) as Promise<Client[]> : Promise.resolve([]),
    enabled: !!gymId && opened,
  });

  const form = useForm<FormData>({
    initialValues: {
      clientId: '',
    },
    validate: {
      clientId: (value) => (value ? null : 'Please select a client'),
    },
  });

  const handleSubmit = async (values: FormData) => {
    if (!gymId) return;

    setIsLoading(true);
    try {
      await assignMutation.mutateAsync({
        gymId,
        templateId: program.id,
        clientId: values.clientId,
      });

      notifications.show({
        title: 'Success',
        message: `Program "${program.name}" assigned successfully`,
        color: 'green',
      });

      form.reset();
      onClose();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to assign program',
        color: 'red',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const clientOptions = clients.map((client) => ({
    value: client.id,
    label: `${client.firstName} ${client.lastName}`,
  }));

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Assign Program to Client"
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Assign the program template &quot;{program.name}&quot; to a client. This will create a copy of the program that the client can follow.
          </Text>

          <Select
            label="Select Client"
            placeholder="Choose a client"
            required
            data={clientOptions}
            searchable
            {...form.getInputProps('clientId')}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="subtle" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" loading={isLoading}>
              Assign Program
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}