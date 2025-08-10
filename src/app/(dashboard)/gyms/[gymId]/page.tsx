"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Title, 
  Text, 
  Stack, 
  LoadingOverlay, 
  Alert, 
  Button,
  Group,
  Tabs,
  ActionIcon,
  Breadcrumbs,
  Anchor
} from "@mantine/core";
import { 
  IconBuilding, 
  IconAlertCircle, 
  IconArrowLeft,
  IconSettings,
  IconMapPin,
  IconUsers 
} from "@tabler/icons-react";
import Link from 'next/link';
import { adminApi } from '@/lib/admin-api';
import { GymDetails } from '@/types/admin';
import { GymDetailsTab } from '@/components/gym/GymDetailsTab';
import { GymLocationsTab } from '@/components/gym/GymLocationsTab';
import { GymSettingsTab } from '@/components/gym/GymSettingsTab';

export default function GymDetailPage() {
  const params = useParams();
  const router = useRouter();
  const gymId = params.gymId as string;
  
  const [gym, setGym] = useState<GymDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('details');

  useEffect(() => {
    if (gymId) {
      loadGymDetails();
    }
  }, [gymId]);

  const loadGymDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.getGymDetails(gymId);
      setGym(response.data);
    } catch (err) {
      console.error('Failed to load gym details:', err);
      setError(err instanceof Error ? err.message : 'Failed to load gym details');
    } finally {
      setLoading(false);
    }
  };

  const handleGymUpdate = (updatedGym: GymDetails) => {
    setGym(updatedGym);
  };

  if (loading) {
    return <LoadingOverlay visible />;
  }

  if (error) {
    return (
      <Stack gap="xl">
        <Group>
          <ActionIcon
            variant="subtle"
            color="gray"
            onClick={() => router.push('/gyms')}
          >
            <IconArrowLeft size="1.2rem" />
          </ActionIcon>
          <Text size="sm" c="gray.6">Back to Gyms</Text>
        </Group>

        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error Loading Gym" 
          color="red"
          variant="light"
        >
          {error}
          <Group mt="sm" gap="xs">
            <Button 
              size="xs" 
              variant="light" 
              color="red"
              onClick={loadGymDetails}
            >
              Try Again
            </Button>
            <Button 
              size="xs" 
              variant="subtle" 
              color="gray"
              onClick={() => router.push('/gyms')}
            >
              Back to Gyms
            </Button>
          </Group>
        </Alert>
      </Stack>
    );
  }

  if (!gym) {
    return (
      <Alert 
        icon={<IconBuilding size="1rem" />} 
        title="Gym Not Found" 
        color="yellow"
        variant="light"
      >
        The requested gym could not be found.
        <Button 
          size="xs" 
          variant="light" 
          color="blue" 
          mt="sm"
          onClick={() => router.push('/gyms')}
        >
          Back to Gyms
        </Button>
      </Alert>
    );
  }

  return (
    <Stack gap="xl">
      {/* Header */}
      <Stack gap="sm">
        <Breadcrumbs>
          <Anchor component={Link} href="/gyms" size="sm">
            Gyms
          </Anchor>
          <Text size="sm" c="gray.6">{gym.name}</Text>
        </Breadcrumbs>

        <Group justify="space-between" align="flex-start">
          <Stack gap="xs">
            <Group gap="xs" align="center">
              <IconBuilding size="1.5rem" color="var(--mantine-color-forest-6)" />
              <Title order={1} size="h2" c="gray.8">
                {gym.name}
              </Title>
            </Group>
            
            <Group gap="xs" align="center">
              <IconMapPin size="1rem" color="var(--mantine-color-gray-6)" />
              <Text c="gray.6" size="md">
                {gym.address}
              </Text>
            </Group>
          </Stack>

          <Button
            leftSection={<IconArrowLeft size="1rem" />}
            variant="light"
            color="gray"
            onClick={() => router.push('/gyms')}
          >
            Back to Gyms
          </Button>
        </Group>
      </Stack>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'details')}>
        <Tabs.List>
          <Tabs.Tab 
            value="details" 
            leftSection={<IconBuilding size="1rem" />}
          >
            Details
          </Tabs.Tab>
          <Tabs.Tab 
            value="locations" 
            leftSection={<IconMapPin size="1rem" />}
          >
            Locations ({gym.locations.length})
          </Tabs.Tab>
          <Tabs.Tab 
            value="settings" 
            leftSection={<IconSettings size="1rem" />}
          >
            Settings
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="details">
          <GymDetailsTab gym={gym} onUpdate={handleGymUpdate} />
        </Tabs.Panel>

        <Tabs.Panel value="locations">
          <GymLocationsTab locations={gym.locations} />
        </Tabs.Panel>

        <Tabs.Panel value="settings">
          <GymSettingsTab gym={gym} onUpdate={handleGymUpdate} />
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}