import { useState, useEffect } from 'react';
import { 
  Card, 
  Text, 
  Stack, 
  Group, 
  Button,
  Select,
  Alert,
  Badge,
  LoadingOverlay
} from '@mantine/core';
import { 
  IconUsers, 
  IconCheck,
  IconAlertCircle,
  IconUserCheck
} from '@tabler/icons-react';
import { GymDetails, OwnerUser } from '@/types/admin';
import { adminApi } from '@/lib/admin-api';

interface GymSettingsTabProps {
  gym: GymDetails;
  onUpdate: (updatedGym: GymDetails) => void;
}

export function GymSettingsTab({ gym, onUpdate }: GymSettingsTabProps) {
  const [ownerUsers, setOwnerUsers] = useState<OwnerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string | null>(gym.owner?.id || null);

  useEffect(() => {
    loadOwnerUsers();
  }, []);

  const loadOwnerUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.getOwnerUsers();
      setOwnerUsers(response.data);
    } catch (err) {
      console.error('Failed to load owner users:', err);
      setError(err instanceof Error ? err.message : 'Failed to load owner users');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignOwner = async () => {
    if (!selectedOwnerId) return;

    try {
      setSaving(true);
      setError(null);
      
      await adminApi.assignGymOwner(gym.id, selectedOwnerId);

      // Find the selected owner
      const selectedOwner = ownerUsers.find(user => user.id === selectedOwnerId);
      
      if (selectedOwner) {
        // Update the gym object with new owner
        const updatedGym: GymDetails = {
          ...gym,
          owner: {
            id: selectedOwner.id,
            name: selectedOwner.name,
            email: selectedOwner.email
          }
        };

        onUpdate(updatedGym);
        
        // Reload owner users to update availability
        await loadOwnerUsers();
      }
    } catch (err) {
      console.error('Failed to assign owner:', err);
      setError(err instanceof Error ? err.message : 'Failed to assign owner');
    } finally {
      setSaving(false);
    }
  };

  // Filter available owners (not assigned to other gyms, or assigned to this gym)
  const availableOwners = ownerUsers.filter(user => 
    !user.assignedGymId || user.assignedGymId === gym.id
  );

  const selectData = availableOwners.map(user => ({
    value: user.id,
    label: `${user.name} (${user.email})`,
    disabled: user.assignedGymId === gym.id
  }));

  const hasChanges = selectedOwnerId !== (gym.owner?.id || null);

  if (loading) {
    return (
      <Stack gap="lg" mt="md">
        <LoadingOverlay visible />
      </Stack>
    );
  }

  return (
    <Stack gap="lg" mt="md">
      {error && (
        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error Loading Settings" 
          color="red"
          variant="light"
          onClose={() => setError(null)}
          withCloseButton
        >
          {error}
        </Alert>
      )}

      <Card shadow="sm" padding="xl" radius="md" withBorder>
        <Stack gap="lg">
          <Stack gap="xs">
            <Group gap="xs" align="center">
              <IconUsers size="1.2rem" color="var(--mantine-color-forest-6)" />
              <Text fw={600} size="lg" c="gray.8">
                Owner Assignment
              </Text>
            </Group>
            <Text size="sm" c="gray.6">
              Assign an owner to this gym. Each gym can only have one owner, and each owner can only be assigned to one gym.
            </Text>
          </Stack>

          <Stack gap="md">
            <Group gap="md" align="flex-end">
              <Stack gap="xs" style={{ flex: 1 }}>
                <Text size="sm" fw={500} c="gray.7">Current Owner</Text>
                {gym.owner ? (
                  <Group gap="xs">
                    <Badge color="forest" variant="light" size="lg">
                      <Group gap="xs">
                        <IconUserCheck size="0.8rem" />
                        {gym.owner.name}
                      </Group>
                    </Badge>
                    <Text size="sm" c="gray.6">{gym.owner.email}</Text>
                  </Group>
                ) : (
                  <Badge color="gray" variant="light" size="lg">
                    No owner assigned
                  </Badge>
                )}
              </Stack>
            </Group>

            <Stack gap="xs">
              <Text size="sm" fw={500} c="gray.7">Assign New Owner</Text>
              <Group gap="md" align="flex-end">
                <Select
                  placeholder="Select an owner"
                  data={selectData}
                  value={selectedOwnerId}
                  onChange={setSelectedOwnerId}
                  searchable
                  clearable
                  style={{ flex: 1 }}
                  disabled={saving}
                />
                
                <Button
                  leftSection={<IconCheck size="1rem" />}
                  color="forest"
                  onClick={handleAssignOwner}
                  disabled={!hasChanges || !selectedOwnerId}
                  loading={saving}
                >
                  Assign Owner
                </Button>
              </Group>
            </Stack>

            {availableOwners.length === 0 && (
              <Alert 
                icon={<IconAlertCircle size="1rem" />} 
                title="No Available Owners" 
                color="yellow"
                variant="light"
              >
                All owner users are currently assigned to other gyms. You'll need to create a new owner user or unassign an existing owner from another gym first.
              </Alert>
            )}

            {availableOwners.length > 0 && (
              <Text size="xs" c="gray.5">
                {availableOwners.length} owner{availableOwners.length === 1 ? '' : 's'} available for assignment
              </Text>
            )}
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}