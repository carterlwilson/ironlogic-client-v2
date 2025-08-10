"use client";

import { useState, useEffect } from 'react';
import { 
  Title, 
  Text, 
  Stack, 
  Grid, 
  LoadingOverlay, 
  Alert, 
  Button,
  Group 
} from "@mantine/core";
import { IconBuilding, IconPlus, IconAlertCircle } from "@tabler/icons-react";
import { adminApi } from '@/lib/admin-api';
import { GymListItem } from '@/types/admin';
import { GymCard } from '@/components/gym/GymCard';
import { CreateGymModal } from '@/components/gym/CreateGymModal';

export default function GymsPage() {
  const [gyms, setGyms] = useState<GymListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createModalOpened, setCreateModalOpened] = useState(false);

  useEffect(() => {
    loadGyms();
  }, []);

  const loadGyms = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.getGyms();
      setGyms(response.data);
    } catch (err) {
      console.error('Failed to load gyms:', err);
      setError(err instanceof Error ? err.message : 'Failed to load gyms');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingOverlay visible />;
  }

  return (
    <Stack gap="xl">
      {/* Header */}
      <Stack gap="sm">
        <Group justify="space-between" align="flex-end">
          <Stack gap="xs">
            <Title order={1} size="h2" c="gray.8">
              Gyms
            </Title>
            <Text c="gray.6" size="lg">
              Manage gym locations, settings, and configurations
            </Text>
          </Stack>
          
          <Button 
            leftSection={<IconPlus size="1rem" />}
            color="forest"
            onClick={() => setCreateModalOpened(true)}
          >
            Add New Gym
          </Button>
        </Group>
      </Stack>

      {/* Error State */}
      {error && (
        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error Loading Gyms" 
          color="red"
          variant="light"
        >
          {error}
          <Button 
            size="xs" 
            variant="light" 
            color="red" 
            mt="sm"
            onClick={loadGyms}
          >
            Try Again
          </Button>
        </Alert>
      )}

      {/* Gyms Grid */}
      {!error && (
        <>
          {gyms.length === 0 ? (
            <Alert 
              icon={<IconBuilding size="1rem" />} 
              title="No Gyms Found" 
              color="blue"
              variant="light"
            >
              No gyms have been created yet. Create your first gym to get started.
            </Alert>
          ) : (
            <Grid>
              {gyms.map((gym) => (
                <Grid.Col key={gym.id} span={{ base: 12, md: 6, lg: 4 }}>
                  <GymCard gym={gym} />
                </Grid.Col>
              ))}
            </Grid>
          )}
        </>
      )}

      {/* Create Gym Modal */}
      <CreateGymModal
        opened={createModalOpened}
        onClose={() => setCreateModalOpened(false)}
        onSuccess={loadGyms}
      />
    </Stack>
  );
}