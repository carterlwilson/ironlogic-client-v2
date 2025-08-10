"use client";

import { useState, useEffect } from 'react';
import { 
  Title, 
  Text, 
  Stack, 
  LoadingOverlay, 
  Alert, 
  Group,
  Card,
  Badge,
  Tabs,
  Accordion
} from "@mantine/core";
import { 
  IconCalendar, 
  IconAlertCircle, 
  IconMapPin,
  IconClock
} from "@tabler/icons-react";
import { useAuth } from '@/contexts/AuthContext';
import { getUserRole } from '@/lib/user-utils';
import { useGymLocations } from '@/lib/api/hooks';
import { getCurrentGymId } from '@/lib/utils/gymContext';
import { 
  useLocationSchedules
} from '@/lib/api/hooks';
import { ClientScheduleGrid } from '@/components/schedule/ClientScheduleGrid';

export default function ClientSchedulePage() {
  const { user } = useAuth();
  const userRole = getUserRole(user);
  const gymId = getCurrentGymId(user);
  const [activeTab, setActiveTab] = useState('current');

  // Redirect non-clients
  useEffect(() => {
    if (userRole && userRole !== 'client') {
      window.location.href = '/locations';
    }
  }, [userRole]);

  const { data: locationsData, isLoading: locationsLoading } = useGymLocations(gymId || '');

  // We'll get schedules differently to avoid the hooks rule violation
  const [allSchedules, setAllSchedules] = useState<any[]>([]);
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  // Function to fetch schedules - extracted so we can call it after mutations
  const fetchAllSchedules = async () => {
    if (!locationsData || !gymId) {
      setAllSchedules([]);
      return;
    }

    setSchedulesLoading(true);
    setError(null);
    
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      
      const schedulePromises = locationsData.map(async (location: any) => {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3002'}/api/gyms/${gymId}/locations/${location.id}/schedules?isTemplate=false`,
          { 
            headers: {
              'Content-Type': 'application/json',
              ...(token && { 'Authorization': `Bearer ${token}` }),
            }
          }
        );
        
        if (!response.ok) {
          throw new Error(`Failed to fetch schedules for location ${location.name}`);
        }
        
        const data = await response.json();
        const schedules = data.data || [];
        
        return schedules.map((schedule: any) => ({
          ...schedule,
          locationName: location.name,
          locationId: location.id
        }));
      });

      const allLocationSchedules = await Promise.all(schedulePromises);
      const flatSchedules = allLocationSchedules.flat();
      setAllSchedules(flatSchedules);
    } catch (err) {
      setError(err);
    } finally {
      setSchedulesLoading(false);
    }
  };

  // Fetch schedules for all locations when locations data is available
  useEffect(() => {
    fetchAllSchedules();
  }, [locationsData, gymId]);

  if (userRole !== 'client') {
    return <LoadingOverlay visible />;
  }

  if (locationsLoading || schedulesLoading) {
    return <LoadingOverlay visible />;
  }

  if (error) {
    return (
      <Stack gap="xl">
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

  // allSchedules is now managed by useState and useEffect above

  // Filter schedules by current/upcoming week
  const currentDate = new Date();
  const currentWeekStart = new Date(currentDate);
  currentWeekStart.setDate(currentDate.getDate() - currentDate.getDay());
  currentWeekStart.setHours(0, 0, 0, 0);

  const nextWeekStart = new Date(currentWeekStart);
  nextWeekStart.setDate(currentWeekStart.getDate() + 7);

  const currentWeekSchedules = allSchedules.filter((schedule: any) => {
    if (!schedule.weekStartDate) return false;
    const scheduleWeekStart = new Date(schedule.weekStartDate);
    scheduleWeekStart.setHours(0, 0, 0, 0); // Normalize to start of day for comparison
    
    return scheduleWeekStart.getTime() === currentWeekStart.getTime();
  });

  const upcomingSchedules = allSchedules.filter((schedule: any) => {
    if (!schedule.weekStartDate) return false;
    const scheduleWeekStart = new Date(schedule.weekStartDate);
    scheduleWeekStart.setHours(0, 0, 0, 0);
    return scheduleWeekStart >= nextWeekStart;
  });

  return (
    <Stack gap="xl">
      {/* Header */}
      <Stack gap="sm">
        <Group gap="xs" align="center">
          <IconCalendar size="1.5rem" color="var(--mantine-color-blue-6)" />
          <Title order={1} size="h2" c="gray.8">
            My Schedule
          </Title>
        </Group>
        
        <Text c="gray.6" size="md">
          View and manage your class enrollments
        </Text>
      </Stack>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'current')}>
        <Tabs.List>
          <Tabs.Tab value="current" leftSection={<IconClock size="0.8rem" />}>
            This Week ({currentWeekSchedules.length} schedules)
          </Tabs.Tab>
          <Tabs.Tab value="upcoming" leftSection={<IconCalendar size="0.8rem" />}>
            Upcoming ({upcomingSchedules.length} schedules)
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="current">
          <Stack gap="lg" mt="md">
            {currentWeekSchedules.length === 0 ? (
              <Card shadow="sm" padding="xl" radius="md" withBorder>
                <Stack gap="md" ta="center">
                  <IconClock size="3rem" color="var(--mantine-color-gray-4)" />
                  <Title order={3} c="gray.7">
                    No Schedules This Week
                  </Title>
                  <Text c="gray.6">
                    There are no active class schedules for this week.
                  </Text>
                </Stack>
              </Card>
            ) : (
              <Accordion multiple>
                {currentWeekSchedules.map((schedule: any) => (
                  <ClientScheduleGrid
                    key={`${schedule.locationId}-${schedule.id}`}
                    schedule={schedule}
                    currentUserId={(user as any)?.client?.id || ''}
                    gymId={gymId || ''}
                    locationId={schedule.locationId}
                    locationName={schedule.locationName}
                    onEnrollmentChange={fetchAllSchedules}
                  />
                ))}
              </Accordion>
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="upcoming">
          <Stack gap="lg" mt="md">
            {upcomingSchedules.length === 0 ? (
              <Card shadow="sm" padding="xl" radius="md" withBorder>
                <Stack gap="md" ta="center">
                  <IconCalendar size="3rem" color="var(--mantine-color-gray-4)" />
                  <Title order={3} c="gray.7">
                    No Upcoming Schedules
                  </Title>
                  <Text c="gray.6">
                    There are no scheduled classes for upcoming weeks yet.
                  </Text>
                </Stack>
              </Card>
            ) : (
              <Accordion multiple>
                {upcomingSchedules.map((schedule: any) => (
                  <ClientScheduleGrid
                    key={`${schedule.locationId}-${schedule.id}`}
                    schedule={schedule}
                    currentUserId={(user as any)?.client?.id || ''}
                    gymId={gymId || ''}
                    locationId={schedule.locationId}
                    locationName={schedule.locationName}
                    onEnrollmentChange={fetchAllSchedules}
                  />
                ))}
              </Accordion>
            )}
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}