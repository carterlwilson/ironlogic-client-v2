import { useState } from 'react';
import { 
  Card, 
  Text, 
  Stack, 
  Group, 
  Badge, 
  Button,
  TextInput,
  Textarea,
  Alert
} from '@mantine/core';
import { 
  IconBuilding, 
  IconMail, 
  IconPhone, 
  IconCalendar,
  IconEdit,
  IconCheck,
  IconX,
  IconAlertCircle
} from '@tabler/icons-react';
import { GymDetails } from '@/types/admin';
import { adminApi } from '@/lib/admin-api';

interface GymDetailsTabProps {
  gym: GymDetails;
  onUpdate: (updatedGym: GymDetails) => void;
}

export function GymDetailsTab({ gym, onUpdate }: GymDetailsTabProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: gym.name,
    address: gym.address,
    phone: gym.phone || '',
    email: gym.email || '',
    description: gym.description || ''
  });

  const createdDate = new Date(gym.createdAt).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      
      await adminApi.updateGym(gym.id, {
        name: formData.name,
        address: formData.address,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        description: formData.description || undefined
      });

      // Update the gym object with new data
      const updatedGym: GymDetails = {
        ...gym,
        name: formData.name,
        address: formData.address,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        description: formData.description || undefined
      };

      onUpdate(updatedGym);
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update gym:', err);
      setError(err instanceof Error ? err.message : 'Failed to update gym');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: gym.name,
      address: gym.address,
      phone: gym.phone || '',
      email: gym.email || '',
      description: gym.description || ''
    });
    setIsEditing(false);
    setError(null);
  };

  return (
    <Stack gap="lg" mt="md">
      {error && (
        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error Updating Gym" 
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
          <Group justify="space-between" align="flex-start">
            <Stack gap="xs">
              <Text fw={600} size="lg" c="gray.8">
                Basic Information
              </Text>
              <Text size="sm" c="gray.6">
                Manage the gym's basic details and contact information
              </Text>
            </Stack>

            {!isEditing ? (
              <Button
                leftSection={<IconEdit size="1rem" />}
                variant="light"
                color="forest"
                onClick={() => setIsEditing(true)}
              >
                Edit Details
              </Button>
            ) : (
              <Group gap="xs">
                <Button
                  leftSection={<IconCheck size="1rem" />}
                  color="forest"
                  loading={saving}
                  onClick={handleSave}
                >
                  Save
                </Button>
                <Button
                  leftSection={<IconX size="1rem" />}
                  variant="light"
                  color="gray"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </Button>
              </Group>
            )}
          </Group>

          <Stack gap="md">
            {isEditing ? (
              <>
                <TextInput
                  label="Gym Name"
                  placeholder="Enter gym name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
                
                <TextInput
                  label="Address"
                  placeholder="Enter gym address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  required
                />

                <Group grow>
                  <TextInput
                    label="Phone"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  />
                  
                  <TextInput
                    label="Email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  />
                </Group>

                <Textarea
                  label="Description"
                  placeholder="Enter gym description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  minRows={3}
                />
              </>
            ) : (
              <>
                <Group gap="lg">
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Group gap="xs" align="center">
                      <IconBuilding size="1rem" color="var(--mantine-color-gray-6)" />
                      <Text size="sm" c="gray.6" fw={500}>Name</Text>
                    </Group>
                    <Text fw={600} c="gray.8">{gym.name}</Text>
                  </Stack>
                </Group>

                <Stack gap="xs">
                  <Text size="sm" c="gray.6" fw={500}>Address</Text>
                  <Text c="gray.8">{gym.address}</Text>
                </Stack>

                {(gym.phone || gym.email) && (
                  <Group gap="xl">
                    {gym.phone && (
                      <Stack gap="xs">
                        <Group gap="xs" align="center">
                          <IconPhone size="1rem" color="var(--mantine-color-gray-6)" />
                          <Text size="sm" c="gray.6" fw={500}>Phone</Text>
                        </Group>
                        <Text c="gray.8">{gym.phone}</Text>
                      </Stack>
                    )}

                    {gym.email && (
                      <Stack gap="xs">
                        <Group gap="xs" align="center">
                          <IconMail size="1rem" color="var(--mantine-color-gray-6)" />
                          <Text size="sm" c="gray.6" fw={500}>Email</Text>
                        </Group>
                        <Text c="gray.8">{gym.email}</Text>
                      </Stack>
                    )}
                  </Group>
                )}

                {gym.description && (
                  <Stack gap="xs">
                    <Text size="sm" c="gray.6" fw={500}>Description</Text>
                    <Text c="gray.8">{gym.description}</Text>
                  </Stack>
                )}

                <Group justify="space-between" pt="md">
                  <Stack gap="xs">
                    <Group gap="xs" align="center">
                      <IconCalendar size="1rem" color="var(--mantine-color-gray-6)" />
                      <Text size="sm" c="gray.6" fw={500}>Created</Text>
                    </Group>
                    <Text size="sm" c="gray.8">{createdDate}</Text>
                  </Stack>

                  <Stack gap="xs" align="flex-end">
                    <Text size="sm" c="gray.6" fw={500}>Owner</Text>
                    {gym.owner ? (
                      <Group gap="xs">
                        <Badge color="forest" variant="light">
                          {gym.owner.name}
                        </Badge>
                        <Text size="xs" c="gray.6">{gym.owner.email}</Text>
                      </Group>
                    ) : (
                      <Badge color="gray" variant="light">
                        No owner assigned
                      </Badge>
                    )}
                  </Stack>
                </Group>
              </>
            )}
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}