"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Title, 
  Text, 
  Stack, 
  LoadingOverlay, 
  Alert, 
  Button,
  Group,
  Grid,
  Card,
  ActionIcon,
  Modal,
  Box
} from "@mantine/core";
import { 
  IconMapPin, 
  IconAlertCircle, 
  IconPlus,
  IconEdit,
  IconTrash,
  IconCalendar,
  IconBuilding
} from "@tabler/icons-react";
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { useAuth } from '@/contexts/AuthContext';
import { getUserRole, isAdmin } from '@/lib/user-utils';
import { useGymLocations } from '@/lib/api/hooks';
import { GymLocation } from '@/types/admin';
import { CreateLocationModal } from '@/components/location/CreateLocationModal';
import { EditLocationModal } from '@/components/location/EditLocationModal';
import { DeleteLocationConfirmation } from '@/components/location/DeleteLocationConfirmation';

export default function LocationsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const userRole = getUserRole(user);
  
  const [selectedGymId, setSelectedGymId] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<GymLocation | null>(null);
  const [locationToDelete, setLocationToDelete] = useState<GymLocation | null>(null);
  
  const [createModalOpened, { open: openCreateModal, close: closeCreateModal }] = useDisclosure(false);
  const [editModalOpened, { open: openEditModal, close: closeEditModal }] = useDisclosure(false);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);

  // Get the gym context
  useEffect(() => {
    if (user) {
      if (isAdmin(user)) {
        // For admin users, we need to handle multiple gyms
        // For now, let's handle the first gym or prompt selection
        // TODO: Implement gym selection for admins
        setSelectedGymId(null);
      } else {
        // For gym owners, get their owned gym
        const ownedGym = user.gymMemberships?.find(
          membership => membership.role === 'owner' && membership.status === 'active'
        );
        if (ownedGym) {
          setSelectedGymId(ownedGym.gym.id);
        }
      }
    }
  }, [user]);

  const { data: locationsData, isLoading, error, refetch } = useGymLocations(selectedGymId || '');

  // Debug logging
  console.log('Locations Debug:', {
    selectedGymId,
    locationsData,
    isLoading,
    error
  });

  const handleCreateLocation = () => {
    openCreateModal();
  };

  const handleEditLocation = (location: GymLocation) => {
    setSelectedLocation(location);
    openEditModal();
  };

  const handleDeleteLocation = (location: GymLocation) => {
    setLocationToDelete(location);
    openDeleteModal();
  };

  const handleScheduleNavigation = (locationId: string) => {
    // Navigate to schedule page for this location
    router.push(`/locations/${locationId}/schedule`);
  };

  if (!selectedGymId && userRole === 'gymowner') {
    return (
      <Stack gap="xl">
        <Stack gap="xs">
          <Title order={1} size="h2" c="gray.8">
            Locations
          </Title>
          <Text size="sm" c="gray.6">
            Manage your gym locations
          </Text>
        </Stack>

        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="No Gym Access" 
          color="yellow"
          variant="light"
        >
          You don't have owner access to any gym. Please contact your administrator.
        </Alert>
      </Stack>
    );
  }

  if (isAdmin(user) && !selectedGymId) {
    return (
      <Stack gap="xl">
        <Stack gap="xs">
          <Title order={1} size="h2" c="gray.8">
            Locations
          </Title>
          <Text size="sm" c="gray.6">
            Manage gym locations across all gyms
          </Text>
        </Stack>

        <Alert 
          icon={<IconBuilding size="1rem" />} 
          title="Gym Selection Required" 
          color="blue"
          variant="light"
        >
          Please select a gym to manage its locations. This feature will be enhanced to show all locations across gyms.
        </Alert>
      </Stack>
    );
  }

  if (isLoading) {
    return <LoadingOverlay visible />;
  }

  if (error) {
    return (
      <Stack gap="xl">
        <Stack gap="xs">
          <Title order={1} size="h2" c="gray.8">
            Locations
          </Title>
          <Text size="sm" c="gray.6">
            Manage your gym locations
          </Text>
        </Stack>

        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error Loading Locations" 
          color="red"
          variant="light"
        >
          {error instanceof Error ? error.message : 'Failed to load locations'}
          <Group mt="sm" gap="xs">
            <Button 
              size="xs" 
              variant="light" 
              color="red"
              onClick={() => refetch()}
            >
              Try Again
            </Button>
          </Group>
        </Alert>
      </Stack>
    );
  }

  const locations = Array.isArray(locationsData) ? locationsData : [];

  return (
    <Stack gap="xl">
      <Stack gap="xs">
        <Group justify="space-between" align="flex-start">
          <Stack gap="xs">
            <Title order={1} size="h2" c="gray.8">
              Locations
            </Title>
            <Text size="sm" c="gray.6">
              Manage your gym locations
            </Text>
          </Stack>
          
          {userRole === 'gymowner' && (
            <Button
              leftSection={<IconPlus size="1rem" />}
              onClick={handleCreateLocation}
              variant="filled"
              color="forest"
            >
              Add Location
            </Button>
          )}
        </Group>
      </Stack>

      {locations.length === 0 ? (
        <Alert 
          icon={<IconMapPin size="1rem" />} 
          title="No Locations" 
          color="blue"
          variant="light"
        >
          No locations have been created yet.
          {userRole === 'gymowner' && (
            <Button 
              size="xs" 
              variant="light" 
              color="blue" 
              mt="sm"
              leftSection={<IconPlus size="0.8rem" />}
              onClick={handleCreateLocation}
            >
              Create Your First Location
            </Button>
          )}
        </Alert>
      ) : (
        <Grid>
          {locations.map((location: any) => (
            <Grid.Col key={location.id} span={{ base: 12, md: 6, lg: 4 }}>
              <Card shadow="sm" padding="lg" radius="md" withBorder>
                <Stack gap="md">
                  <Group gap="xs" align="center">
                    <IconBuilding size="1.2rem" color="var(--mantine-color-forest-6)" />
                    <Text fw={600} size="md" c="gray.8">
                      {location.name}
                    </Text>
                  </Group>

                  <Group gap="xs" align="flex-start">
                    <IconMapPin size="1rem" color="var(--mantine-color-gray-6)" style={{ marginTop: 2 }} />
                    <Text size="sm" c="gray.6" style={{ flex: 1 }}>
                      {location.address}
                    </Text>
                  </Group>

                  <Group justify="space-between" pt="xs">
                    <Button
                      variant="light"
                      color="blue"
                      size="xs"
                      leftSection={<IconCalendar size="0.8rem" />}
                      onClick={() => handleScheduleNavigation(location.id)}
                    >
                      Schedule
                    </Button>
                    
                    {userRole === 'gymowner' && (
                      <Group gap="xs">
                        <ActionIcon
                          variant="light"
                          color="gray"
                          size="sm"
                          onClick={() => handleEditLocation(location)}
                        >
                          <IconEdit size="0.8rem" />
                        </ActionIcon>
                        <ActionIcon
                          variant="light"
                          color="red"
                          size="sm"
                          onClick={() => handleDeleteLocation(location)}
                        >
                          <IconTrash size="0.8rem" />
                        </ActionIcon>
                      </Group>
                    )}
                  </Group>
                </Stack>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      )}

      {/* Modals */}
      <CreateLocationModal
        opened={createModalOpened}
        onClose={closeCreateModal}
        gymId={selectedGymId || ''}
      />

      <EditLocationModal
        opened={editModalOpened}
        onClose={closeEditModal}
        location={selectedLocation}
        gymId={selectedGymId || ''}
      />

      <DeleteLocationConfirmation
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        location={locationToDelete}
        gymId={selectedGymId || ''}
      />
    </Stack>
  );
}