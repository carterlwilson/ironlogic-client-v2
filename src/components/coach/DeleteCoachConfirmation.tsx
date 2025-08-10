"use client";

import { useState } from "react";
import {
  Modal,
  Button,
  Stack,
  Text,
  Alert,
  Group
} from "@mantine/core";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/lib/api/client";
import { Coach } from "@/types/api";

interface DeleteCoachConfirmationProps {
  opened: boolean;
  onClose: () => void;
  onCoachDeleted: (coachId: string) => void;
  coach: Coach | null;
}

export function DeleteCoachConfirmation({ 
  opened, 
  onClose, 
  onCoachDeleted, 
  coach 
}: DeleteCoachConfirmationProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const currentGymId = user?.gymMemberships?.[0]?.gym?.id;

  const handleDelete = async () => {
    if (!currentGymId || !coach) {
      setError('No gym selected or coach not found');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      await apiClient.removeCoachFromGym(currentGymId, coach.id);
      
      // If we get here, the API call was successful (no error thrown)
      onCoachDeleted(coach.id);
      onClose();
    } catch (error: any) {
      console.error('Error removing coach:', error);
      setError(error.message || 'Failed to remove coach. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Remove Coach"
      size="md"
    >
      <Stack gap="md">
        <Alert 
          icon={<IconAlertTriangle size={16} />} 
          color="red"
          variant="light"
        >
          <Text fw={500} mb="xs">Are you sure you want to remove this coach?</Text>
          <Text size="sm">
            This action will remove <strong>{coach?.name}</strong> from your gym. 
            They will lose access to all gym data and schedules.
          </Text>
        </Alert>

        {coach?.scheduleCount && coach.scheduleCount > 0 && (
          <Alert color="orange" variant="light">
            <Text size="sm">
              This coach has <strong>{coach.scheduleCount}</strong> schedule(s). 
              They cannot be removed until their schedules are deleted or reassigned.
            </Text>
          </Alert>
        )}

        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}

        <Group justify="flex-end">
          <Button 
            variant="light" 
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button 
            color="red"
            leftSection={<IconTrash size={16} />}
            loading={loading}
            onClick={handleDelete}
            disabled={coach?.scheduleCount ? coach.scheduleCount > 0 : false}
          >
            Remove Coach
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}