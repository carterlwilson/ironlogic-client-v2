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
  Breadcrumbs,
  Anchor,
  Card,
  Badge,
  Modal,
  TextInput,
  Textarea,
  Select,
  ActionIcon,
  Table,
  Switch,
  Tabs,
  Tooltip
} from "@mantine/core";
import { 
  IconCalendar, 
  IconAlertCircle, 
  IconArrowLeft,
  IconMapPin,
  IconBuilding,
  IconPlus,
  IconEdit,
  IconTrash,
  IconReload,
  IconTemplate,
  IconClock
} from "@tabler/icons-react";
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { getUserRole } from '@/lib/user-utils';
import { useGymLocations } from '@/lib/api/hooks';
import { GymLocation } from '@/types/admin';
import { getCurrentGymId } from '@/lib/utils/gymContext';
import { 
  useLocationSchedules, 
  useCreateSchedule, 
  useUpdateSchedule, 
  useDeleteSchedule,
  useCreateActiveFromTemplate,
  useRolloverSchedule,
  useGymClients
} from '@/lib/api/hooks';
import { notifications } from '@mantine/notifications';
import { ScheduleGrid } from '@/components/schedule/ScheduleGrid';
import { CreateScheduleModal } from '@/components/schedule/CreateScheduleModal';
import { EditScheduleModal } from '@/components/schedule/EditScheduleModal';

export default function LocationSchedulePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const userRole = getUserRole(user);
  
  const locationId = params.locationId as string;
  const gymId = getCurrentGymId(user);
  const [location, setLocation] = useState<GymLocation | null>(null);
  const [activeTab, setActiveTab] = useState('active');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<any>(null);

  const { data: locationsData, isLoading: locationsLoading } = useGymLocations(gymId || '');
  const { data: activeSchedulesData, isLoading: activeLoading, error: activeError } = useLocationSchedules(
    gymId || '', 
    locationId,
    { isTemplate: false }
  );
  const { data: templatesData, isLoading: templatesLoading, error: templatesError } = useLocationSchedules(
    gymId || '', 
    locationId,
    { isTemplate: true }
  );
  const { data: clientsData } = useGymClients(gymId || '');
  
  const schedulesLoading = activeLoading || templatesLoading;
  const error = activeError || templatesError;

  const createSchedule = useCreateSchedule(gymId || '', locationId);
  const updateSchedule = useUpdateSchedule(gymId || '', locationId, editingSchedule?.id);
  const deleteSchedule = useDeleteSchedule(gymId || '', locationId);
  const createActiveFromTemplate = useCreateActiveFromTemplate(gymId || '', locationId);

  // Find the specific location
  useEffect(() => {
    if (Array.isArray(locationsData) && locationId) {
      const foundLocation = locationsData.find((loc: any) => loc.id === locationId);
      setLocation(foundLocation || null);
    }
  }, [locationsData, locationId]);

  const handleCreateSchedule = async (scheduleData: any) => {
    try {
      await createSchedule.mutateAsync({
        ...scheduleData,
        isTemplate: activeTab === 'templates'
      });
      notifications.show({
        title: activeTab === 'templates' ? 'Template created' : 'Schedule created',
        message: `${scheduleData.name} has been created successfully`,
        color: 'green',
      });
      setCreateModalOpen(false);
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to create schedule',
        color: 'red',
      });
    }
  };

  const handleUpdateSchedule = async (scheduleData: any) => {
    if (!editingSchedule) return;
    
    try {
      await updateSchedule.mutateAsync(scheduleData);
      notifications.show({
        title: 'Schedule updated',
        message: `${scheduleData.name} has been updated successfully`,
        color: 'green',
      });
      setEditingSchedule(null);
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to update schedule',
        color: 'red',
      });
    }
  };

  const handleDeleteSchedule = async (scheduleId: string, scheduleName: string) => {
    if (!confirm(`Are you sure you want to delete "${scheduleName}"?`)) return;

    try {
      await deleteSchedule.mutateAsync(scheduleId);
      notifications.show({
        title: 'Schedule deleted',
        message: `${scheduleName} has been deleted successfully`,
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to delete schedule',
        color: 'red',
      });
    }
  };

  const handleCreateActiveFromTemplate = async (templateId: string, templateName: string) => {
    const weekStartDate = new Date();
    weekStartDate.setDate(weekStartDate.getDate() - weekStartDate.getDay()); // Start of current week
    
    try {
      await createActiveFromTemplate.mutateAsync({
        templateId,
        weekStartDate: weekStartDate.toISOString(),
        name: `${templateName} - Week of ${weekStartDate.toLocaleDateString()}`
      });
      notifications.show({
        title: 'Active schedule created',
        message: `Active schedule created from ${templateName}`,
        color: 'green',
      });
      setActiveTab('active');
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to create active schedule',
        color: 'red',
      });
    }
  };

  const handleRolloverSchedule = async (scheduleId: string, scheduleName: string) => {
    if (!confirm(`Are you sure you want to rollover "${scheduleName}"? This will reset all client assignments back to the template baseline.`)) return;

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      
      // We need to dynamically call the API since we don't know the scheduleId at hook definition time
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3002'}/api/gyms/${gymId}/locations/${locationId}/schedules/${scheduleId}/rollover`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify({})
      });

      if (!response.ok) {
        throw new Error('Failed to rollover schedule');
      }

      // Invalidate queries to refetch data
      // We need to force a refresh of the schedules
      window.location.reload();
      
      notifications.show({
        title: 'Schedule rolled over',
        message: `${scheduleName} has been reset to template baseline`,
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to rollover schedule',
        color: 'red',
      });
    }
  };

  if (locationsLoading || schedulesLoading) {
    return <LoadingOverlay visible />;
  }

  if (error) {
    return (
      <Stack gap="xl">
        <Group>
          <Button
            variant="light"
            color="gray"
            leftSection={<IconArrowLeft size="1rem" />}
            onClick={() => router.push('/locations')}
          >
            Back to Locations
          </Button>
        </Group>

        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error Loading Schedules" 
          color="red"
          variant="light"
        >
          {error instanceof Error ? error.message : 'Failed to load schedule data'}
        </Alert>
      </Stack>
    );
  }

  if (!location) {
    return (
      <Stack gap="xl">
        <Group>
          <Button
            variant="light"
            color="gray"
            leftSection={<IconArrowLeft size="1rem" />}
            onClick={() => router.push('/locations')}
          >
            Back to Locations
          </Button>
        </Group>

        <Alert 
          icon={<IconBuilding size="1rem" />} 
          title="Location Not Found" 
          color="yellow"
          variant="light"
        >
          The requested location could not be found.
        </Alert>
      </Stack>
    );
  }

  // Extract data - the API returns data directly in array format
  const activeSchedules = activeSchedulesData || [];
  const templates = templatesData || [];
  const schedules = activeTab === 'templates' ? templates : activeSchedules;
  const clients = clientsData || [];
  const isTemplate = activeTab === 'templates';



  return (
    <Stack gap="xl">
      {/* Header */}
      <Stack gap="sm">
        <Breadcrumbs>
          <Anchor component={Link} href="/locations" size="sm">
            Locations
          </Anchor>
          <Text size="sm" c="gray.6">{location.name}</Text>
          <Text size="sm" c="gray.6">Schedule</Text>
        </Breadcrumbs>

        <Group justify="space-between" align="flex-start">
          <Stack gap="xs">
            <Group gap="xs" align="center">
              <IconCalendar size="1.5rem" color="var(--mantine-color-blue-6)" />
              <Title order={1} size="h2" c="gray.8">
                Schedule Management
              </Title>
            </Group>
            
            <Group gap="xs" align="center">
              <IconBuilding size="1rem" color="var(--mantine-color-gray-6)" />
              <Text c="gray.6" size="md" fw={500}>
                {location.name}
              </Text>
            </Group>

            <Group gap="xs" align="center">
              <IconMapPin size="1rem" color="var(--mantine-color-gray-6)" />
              <Text c="gray.6" size="sm">
                {location.address}
              </Text>
            </Group>
          </Stack>

          <Group>
            <Button
              leftSection={<IconArrowLeft size="1rem" />}
              variant="light"
              color="gray"
              onClick={() => router.push('/locations')}
            >
              Back to Locations
            </Button>
            
            <Button
              leftSection={<IconPlus size="1rem" />}
              onClick={() => setCreateModalOpen(true)}
            >
              Create {isTemplate ? 'Template' : 'Schedule'}
            </Button>
          </Group>
        </Group>
      </Stack>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'active')}>
        <Tabs.List>
          <Tabs.Tab value="active" leftSection={<IconClock size="0.8rem" />}>
            Active Schedules
          </Tabs.Tab>
          <Tabs.Tab value="templates" leftSection={<IconTemplate size="0.8rem" />}>
            Templates
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="active">
          <Stack gap="lg" mt="md">
            {activeSchedules.length === 0 ? (
              <Card shadow="sm" padding="xl" radius="md" withBorder>
                <Stack gap="md" ta="center">
                  <IconClock size="3rem" color="var(--mantine-color-gray-4)" />
                  <Title order={3} c="gray.7">
                    No Active Schedules
                  </Title>
                  <Text c="gray.6">
                    Create an active schedule or generate one from a template
                  </Text>
                  <Button 
                    leftSection={<IconPlus size="1rem" />}
                    onClick={() => setCreateModalOpen(true)}
                    variant="light"
                  >
                    Create Active Schedule
                  </Button>
                </Stack>
              </Card>
            ) : (
              activeSchedules.map((schedule: any) => (
                  <ScheduleGrid
                    key={schedule.id}
                    schedule={schedule}
                    clients={clients}
                    gymId={gymId || ''}
                    locationId={locationId}
                    onEdit={() => setEditingSchedule(schedule)}
                    onDelete={() => handleDeleteSchedule(schedule.id, schedule.name)}
                    onRollover={() => handleRolloverSchedule(schedule.id, schedule.name)}
                  />
                ))
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="templates">
          <Stack gap="lg" mt="md">
            {templates.length === 0 ? (
              <Card shadow="sm" padding="xl" radius="md" withBorder>
                <Stack gap="md" ta="center">
                  <IconTemplate size="3rem" color="var(--mantine-color-gray-4)" />
                  <Title order={3} c="gray.7">
                    No Schedule Templates
                  </Title>
                  <Text c="gray.6">
                    Create a template to use as a baseline for weekly schedules
                  </Text>
                  <Button 
                    leftSection={<IconPlus size="1rem" />}
                    onClick={() => setCreateModalOpen(true)}
                    variant="light"
                  >
                    Create Template
                  </Button>
                </Stack>
              </Card>
            ) : (
              templates.map((template: any) => (
                <ScheduleGrid
                  key={template.id}
                  schedule={template}
                  clients={clients}
                  gymId={gymId || ''}
                  locationId={locationId}
                  onEdit={() => setEditingSchedule(template)}
                  onDelete={() => handleDeleteSchedule(template.id, template.name)}
                  onRollover={() => handleCreateActiveFromTemplate(template.id, template.name)}
                />
              ))
            )}
          </Stack>
        </Tabs.Panel>
      </Tabs>

      {/* Modals */}
      <CreateScheduleModal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateSchedule}
        isTemplate={isTemplate}
        loading={createSchedule.isPending}
      />

      {editingSchedule && (
        <EditScheduleModal
          opened={!!editingSchedule}
          onClose={() => setEditingSchedule(null)}
          onSubmit={handleUpdateSchedule}
          schedule={editingSchedule}
          loading={updateSchedule.isPending}
        />
      )}
    </Stack>
  );
}