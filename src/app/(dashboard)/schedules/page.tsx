"use client";

import { useState, useEffect } from 'react';
import { 
  Title, 
  Text, 
  Stack, 
  LoadingOverlay, 
  Alert, 
  Button,
  Group,
  Card,
  Select,
  Tabs,
  Container
} from "@mantine/core";
import { 
  IconCalendar, 
  IconAlertCircle, 
  IconPlus,
  IconTemplate,
  IconClock
} from "@tabler/icons-react";
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from "@/lib/api/client";
import { notifications } from '@mantine/notifications';
import { ScheduleGrid } from '@/components/schedule/ScheduleGrid';
import { CreateScheduleModal } from '@/components/schedule/CreateScheduleModal';
import { EditScheduleModal } from '@/components/schedule/EditScheduleModal';
import { Coach, WeeklySchedule } from "@/types/api";
import { 
  useEnrollInCoachSchedule, 
  useUnenrollFromCoachSchedule 
} from '@/lib/api/hooks';

export default function SchedulesPage() {
  const { user } = useAuth();
  
  const currentGymId = user?.gymMemberships?.[0]?.gym?.id;
  const currentUserRole = user?.gymMemberships?.[0]?.role;
  const currentUserId = user?.id;
  
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [activeSchedules, setActiveSchedules] = useState<WeeklySchedule[]>([]);
  const [templateSchedules, setTemplateSchedules] = useState<WeeklySchedule[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('active');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<any>(null);
  const [selectedCoachFilter, setSelectedCoachFilter] = useState<string>('all');
  const [editLoading, setEditLoading] = useState(false);

  const loadData = async () => {
    if (!currentGymId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      // Load coaches, clients, and locations
      const [coachesData, clientsData, locationsData] = await Promise.all([
        apiClient.getGymCoaches(currentGymId) as Promise<Coach[]>,
        apiClient.getGymClients(currentGymId) as Promise<any[]>,
        apiClient.getGymLocations(currentGymId) as Promise<any[]>
      ]);
      
      setCoaches(coachesData);
      setClients(clientsData);
      setLocations(locationsData);
      
      // Determine which coaches to load schedules for based on role
      const coachesToLoad = currentUserRole === 'owner' 
        ? coachesData 
        : coachesData.filter(coach => coach.id === currentUserId);
      
      // Load schedules for relevant coaches
      const allActiveSchedules: WeeklySchedule[] = [];
      const allTemplateSchedules: WeeklySchedule[] = [];
      
      for (const coach of coachesToLoad) {
        try {
          // Load active schedules
          const activeSchedules = await apiClient.getCoachSchedules(currentGymId, coach.id, { 
            isTemplate: false 
          }) as WeeklySchedule[];
          
          // Load template schedules
          const templateSchedules = await apiClient.getCoachSchedules(currentGymId, coach.id, { 
            isTemplate: true 
          }) as WeeklySchedule[];
          
          // Add coach info to schedules for display
          const activeWithCoach = activeSchedules.map(schedule => ({
            ...schedule,
            coachName: coach.name,
            coachId: coach.id
          }));
          
          const templateWithCoach = templateSchedules.map(schedule => ({
            ...schedule,
            coachName: coach.name,
            coachId: coach.id
          }));
          
          allActiveSchedules.push(...activeWithCoach);
          allTemplateSchedules.push(...templateWithCoach);
        } catch (error) {
          console.error(`Error loading schedules for coach ${coach.id}:`, error);
        }
      }
      
      setActiveSchedules(allActiveSchedules);
      setTemplateSchedules(allTemplateSchedules);
    } catch (error: any) {
      console.error("Error loading data:", error);
      setError(error.message || "Failed to load schedules");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentGymId]);

  const handleCreateSchedule = async (scheduleData: any) => {
    if (!currentGymId) return;
    
    try {
      await apiClient.createCoachSchedule(currentGymId, scheduleData.coachId, {
        ...scheduleData,
        isTemplate: true // Always create as template since we only allow template creation
      });
      notifications.show({
        title: 'Template created',
        message: `${scheduleData.name} template has been created successfully`,
        color: 'green',
      });
      setCreateModalOpen(false);
      loadData();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to create schedule',
        color: 'red',
      });
    }
  };

  const handleUpdateSchedule = async (scheduleData: any) => {
    if (!editingSchedule || !currentGymId) return;
    
    try {
      setEditLoading(true);
      await apiClient.updateCoachSchedule(currentGymId, editingSchedule.coachId, editingSchedule.id, scheduleData);
      notifications.show({
        title: 'Schedule updated',
        message: `${scheduleData.name} has been updated successfully`,
        color: 'green',
      });
      setEditingSchedule(null);
      loadData();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to update schedule',
        color: 'red',
      });
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId: string, scheduleName: string, coachId: string) => {
    if (!confirm(`Are you sure you want to delete "${scheduleName}"?`)) return;
    if (!currentGymId) return;

    try {
      await apiClient.deleteCoachSchedule(currentGymId, coachId, scheduleId);
      notifications.show({
        title: 'Schedule deleted',
        message: `${scheduleName} has been deleted successfully`,
        color: 'green',
      });
      loadData();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to delete schedule',
        color: 'red',
      });
    }
  };

  const handleCreateActiveFromTemplate = async (templateId: string, templateName: string, coachId: string) => {
    const weekStartDate = new Date();
    weekStartDate.setDate(weekStartDate.getDate() - weekStartDate.getDay()); // Start of current week
    
    if (!currentGymId) return;
    
    try {
      // Find the template
      const template = templateSchedules.find(t => t.id === templateId);
      if (!template) return;
      
      const scheduleData = {
        name: `${templateName} - Week of ${weekStartDate.toLocaleDateString()}`,
        description: template.description,
        isTemplate: false,
        templateId: templateId,
        weekStartDate: weekStartDate.toISOString().split('T')[0],
        days: template.days.map(day => ({
          dayOfWeek: day.dayOfWeek,
          timeSlots: day.timeSlots.map(slot => ({
            startTime: slot.startTime,
            endTime: slot.endTime,
            maxCapacity: slot.maxCapacity,
            locationId: slot.locationId,
            activityType: slot.activityType,
            notes: slot.notes,
            clientIds: slot.clientIds || []
          }))
        }))
      };
      
      await apiClient.createCoachSchedule(currentGymId, coachId, scheduleData);
      notifications.show({
        title: 'Active schedule created',
        message: `Active schedule created from ${templateName}`,
        color: 'green',
      });
      setActiveTab('active');
      loadData();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to create active schedule',
        color: 'red',
      });
    }
  };

  const handleRolloverSchedule = async (scheduleId: string, scheduleName: string, coachId: string) => {
    if (!confirm(`Are you sure you want to rollover "${scheduleName}"? This will reset all client assignments back to the template baseline.`)) return;
    if (!currentGymId) return;

    try {
      // For coach-based rollover, we need to call the coach schedule rollover endpoint
      // This might need to be implemented in the API if it doesn't exist
      await apiClient.updateCoachSchedule(currentGymId, coachId, scheduleId, { rollover: true });
      
      notifications.show({
        title: 'Schedule rolled over',
        message: `${scheduleName} has been reset to template baseline`,
        color: 'green',
      });
      loadData();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to rollover schedule',
        color: 'red',
      });
    }
  };

  // Optimistic enrollment handlers
  const handleOptimisticEnroll = async (scheduleId: string, dayOfWeek: number, timeSlotIndex: number, clientId: string) => {
    // Find the schedule and update it optimistically
    const updateScheduleInList = (scheduleList: WeeklySchedule[]) => {
      return scheduleList.map(schedule => {
        if (schedule.id === scheduleId) {
          // Deep clone the schedule to avoid mutation
          const updatedSchedule = {
            ...schedule,
            days: schedule.days.map((day: any) => {
              if (day.dayOfWeek === dayOfWeek) {
                return {
                  ...day,
                  timeSlots: day.timeSlots.map((slot: any, index: number) => {
                    if (index === timeSlotIndex) {
                      return {
                        ...slot,
                        clientIds: [...slot.clientIds, clientId]
                      };
                    }
                    return slot;
                  })
                };
              }
              return day;
            })
          };
          return updatedSchedule;
        }
        return schedule;
      });
    };

    // Update both active and template schedules
    setActiveSchedules(prev => updateScheduleInList(prev));
    setTemplateSchedules(prev => updateScheduleInList(prev));

    try {
      // Get the coach ID for this schedule from the current state
      const currentSchedules = [...activeSchedules, ...templateSchedules];
      const schedule = currentSchedules.find(s => s.id === scheduleId);
      if (!schedule) throw new Error('Schedule not found');
      
      const coachId = (schedule as any).coachId;
      
      // Make the API call
      await apiClient.enrollInCoachSchedule(currentGymId!, coachId, scheduleId, {
        dayOfWeek,
        timeSlotIndex,
        clientId
      });
      
      notifications.show({
        title: 'Client enrolled',
        message: 'Client successfully enrolled in time slot',
        color: 'green',
      });
    } catch (error: any) {
      // Revert optimistic update on error
      loadData();
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to enroll client',
        color: 'red',
      });
    }
  };

  const handleOptimisticUnenroll = async (scheduleId: string, dayOfWeek: number, timeSlotIndex: number, clientId: string) => {
    // Find the schedule and update it optimistically
    const updateScheduleInList = (scheduleList: WeeklySchedule[]) => {
      return scheduleList.map(schedule => {
        if (schedule.id === scheduleId) {
          // Deep clone the schedule to avoid mutation
          const updatedSchedule = {
            ...schedule,
            days: schedule.days.map((day: any) => {
              if (day.dayOfWeek === dayOfWeek) {
                return {
                  ...day,
                  timeSlots: day.timeSlots.map((slot: any, index: number) => {
                    if (index === timeSlotIndex) {
                      return {
                        ...slot,
                        clientIds: slot.clientIds.filter((id: string) => id !== clientId)
                      };
                    }
                    return slot;
                  })
                };
              }
              return day;
            })
          };
          return updatedSchedule;
        }
        return schedule;
      });
    };

    // Update both active and template schedules
    setActiveSchedules(prev => updateScheduleInList(prev));
    setTemplateSchedules(prev => updateScheduleInList(prev));

    try {
      // Get the coach ID for this schedule from the current state
      const currentSchedules = [...activeSchedules, ...templateSchedules];
      const schedule = currentSchedules.find(s => s.id === scheduleId);
      if (!schedule) throw new Error('Schedule not found');
      
      const coachId = (schedule as any).coachId;
      
      // Make the API call
      await apiClient.unenrollFromCoachSchedule(currentGymId!, coachId, scheduleId, {
        dayOfWeek,
        timeSlotIndex,
        clientId
      });
      
      notifications.show({
        title: 'Client unenrolled',
        message: 'Client successfully removed from time slot',
        color: 'green',
      });
    } catch (error: any) {
      // Revert optimistic update on error
      loadData();
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to unenroll client',
        color: 'red',
      });
    }
  };

  // Filter schedules based on selected coach
  const getFilteredSchedules = (schedules: WeeklySchedule[]) => {
    if (selectedCoachFilter === 'all') return schedules;
    return schedules.filter(schedule => (schedule as any).coachId === selectedCoachFilter);
  };

  if (loading) {
    return <LoadingOverlay visible />;
  }

  if (error) {
    return (
      <Container size="xl" py="xl">
        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error Loading Schedules" 
          color="red"
          variant="light"
        >
          {error}
        </Alert>
      </Container>
    );
  }

  // Filter schedules
  const filteredActiveSchedules = getFilteredSchedules(activeSchedules);
  const filteredTemplateSchedules = getFilteredSchedules(templateSchedules);

  return (
    <Stack gap="xl">
        {/* Header - removed location-specific parts */}
        <Container size="xl">
        <Group justify="space-between" align="flex-start">
          <Stack gap="xs">
            <Group gap="xs" align="center">
              <IconCalendar size="1.5rem" color="var(--mantine-color-blue-6)" />
              <Title order={1} size="h2" c="gray.8">
                Schedule Management
              </Title>
            </Group>
            <Text c="gray.6" size="md">
              Manage active schedules and templates for all coaches
            </Text>
          </Stack>

{/* Only show create button on templates tab */}
          {activeTab === 'templates' && (
            <Button
              leftSection={<IconPlus size="1rem" />}
              onClick={() => setCreateModalOpen(true)}
            >
              Create Template
            </Button>
          )}
        </Group>

        {/* Coach Filter - only show for owners */}
        {currentUserRole === 'owner' && coaches.length > 1 && (
          <Group mt="md">
            <Text size="sm" fw={500}>Filter by coach:</Text>
            <Select
              value={selectedCoachFilter}
              onChange={(value) => setSelectedCoachFilter(value || 'all')}
              data={[
                { value: 'all', label: 'All Coaches' },
                ...coaches.map(coach => ({
                  value: coach.id,
                  label: coach.name
                }))
              ]}
              placeholder="Select coach"
              clearable={false}
            />
          </Group>
        )}
      </Container>

      {/* Tabs */}
      <Container size="xl">
        <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'active')}>
          <Tabs.List>
            <Tabs.Tab value="active" leftSection={<IconClock size="0.8rem" />}>
              Active Schedules ({filteredActiveSchedules.length})
            </Tabs.Tab>
            <Tabs.Tab value="templates" leftSection={<IconTemplate size="0.8rem" />}>
              Templates ({filteredTemplateSchedules.length})
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="active">
            <Stack gap="lg" mt="md">
              {filteredActiveSchedules.length === 0 ? (
                <Card shadow="sm" padding="xl" radius="md" withBorder>
                  <Stack gap="md" ta="center">
                    <IconClock size="3rem" color="var(--mantine-color-gray-4)" />
                    <Title order={3} c="gray.7">
                      No Active Schedules
                    </Title>
                    <Text c="gray.6">
                      Create templates first, then generate active schedules from them
                    </Text>
                    {filteredTemplateSchedules.length > 0 ? (
                      <Text c="gray.5" size="sm">
                        Switch to the Templates tab to create active schedules from your templates
                      </Text>
                    ) : (
                      <Text c="gray.5" size="sm">
                        Create some templates first, then you can generate active schedules from them
                      </Text>
                    )}
                  </Stack>
                </Card>
              ) : (
                <Stack gap="lg">
                  {filteredActiveSchedules.map((schedule: any) => (
                    <ScheduleGrid
                      key={schedule.id}
                      schedule={schedule}
                      clients={clients}
                      locations={locations}
                      gymId={currentGymId || ''}
                      coachId={schedule.coachId}
                      onEdit={() => setEditingSchedule(schedule)}
                      onDelete={() => handleDeleteSchedule(schedule.id, schedule.name, schedule.coachId)}
                      onRollover={() => handleRolloverSchedule(schedule.id, schedule.name, schedule.coachId)}
                      onRefresh={loadData}
                      onEnrollClient={handleOptimisticEnroll}
                      onUnenrollClient={handleOptimisticUnenroll}
                    />
                  ))}
                </Stack>
              )}
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="templates">
            <Stack gap="lg" mt="md">
              {filteredTemplateSchedules.length === 0 ? (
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
                <Stack gap="lg">
                  {filteredTemplateSchedules.map((template: any) => (
                    <ScheduleGrid
                      key={template.id}
                      schedule={template}
                      clients={clients}
                      locations={locations}
                      gymId={currentGymId || ''}
                      coachId={template.coachId}
                      onEdit={() => setEditingSchedule(template)}
                      onDelete={() => handleDeleteSchedule(template.id, template.name, template.coachId)}
                      onRollover={() => handleCreateActiveFromTemplate(template.id, template.name, template.coachId)}
                      onRefresh={loadData}
                      onEnrollClient={handleOptimisticEnroll}
                      onUnenrollClient={handleOptimisticUnenroll}
                    />
                  ))}
                </Stack>
              )}
            </Stack>
          </Tabs.Panel>
        </Tabs>
      </Container>

      {/* Modals */}
      <CreateScheduleModal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onScheduleCreated={handleCreateSchedule}
      />

      {editingSchedule && (
        <EditScheduleModal
          opened={!!editingSchedule}
          onClose={() => setEditingSchedule(null)}
          onSubmit={handleUpdateSchedule}
          schedule={editingSchedule}
          loading={editLoading}
        />
      )}
    </Stack>
  );
}