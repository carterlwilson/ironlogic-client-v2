"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Container,
  Title,
  Button,
  Table,
  Text,
  Badge,
  Group,
  Card,
  Stack,
  ActionIcon,
  Tooltip,
  Select,
  Alert
} from "@mantine/core";
import { 
  IconCalendar, 
  IconEye, 
  IconEdit, 
  IconTrash, 
  IconPlus,
  IconArrowLeft,
  IconInfoCircle
} from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/lib/api/client";
import { WeeklySchedule, Coach } from "@/types/api";
import Link from "next/link";

export default function CoachSchedulesPage() {
  const params = useParams();
  const router = useRouter();
  const [schedules, setSchedules] = useState<WeeklySchedule[]>([]);
  const [coach, setCoach] = useState<Coach | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const { user } = useAuth();

  const currentGymId = user?.gymMemberships?.[0]?.gym?.id;
  const coachId = params.coachId as string;

  const loadCoachInfo = async () => {
    if (!currentGymId) return;
    
    try {
      const response = await apiClient.getGymCoaches(currentGymId);
      if (response.success) {
        const foundCoach = response.data.find((c: Coach) => c.id === coachId);
        setCoach(foundCoach || null);
      }
    } catch (error) {
      console.error("Error loading coach info:", error);
    }
  };

  const loadSchedules = async () => {
    if (!currentGymId || !coachId) return;
    
    try {
      setLoading(true);
      
      const params: any = {};
      if (filterType !== 'all') {
        params.isTemplate = filterType === 'templates';
      }
      
      const response = await apiClient.getCoachSchedules(currentGymId, coachId, params);
      if (response.success) {
        setSchedules(response.data);
      }
    } catch (error) {
      console.error("Error loading schedules:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoachInfo();
  }, [currentGymId, coachId]);

  useEffect(() => {
    loadSchedules();
  }, [currentGymId, coachId, filterType]);

  const getScheduleTypeColor = (isTemplate: boolean) => {
    return isTemplate ? 'blue' : 'green';
  };

  const getScheduleTypeLabel = (isTemplate: boolean) => {
    return isTemplate ? 'Template' : 'Active';
  };

  if (loading) {
    return (
      <Container size="xl" py="xl">
        <Text>Loading schedules...</Text>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Group justify="space-between" align="center" mb="xl">
        <Group align="center">
          <ActionIcon
            variant="subtle"
            onClick={() => router.back()}
          >
            <IconArrowLeft size={20} />
          </ActionIcon>
          <Stack gap={0}>
            <Title order={1}>
              {coach?.name || 'Coach'} Schedules
            </Title>
            {coach && (
              <Text c="dimmed" size="sm">
                {coach.email} • {coach.role}
              </Text>
            )}
          </Stack>
        </Group>
        
        <Group>
          <Select
            placeholder="Filter schedules"
            value={filterType}
            onChange={(value) => setFilterType(value || 'all')}
            data={[
              { value: 'all', label: 'All Schedules' },
              { value: 'templates', label: 'Templates Only' },
              { value: 'active', label: 'Active Only' }
            ]}
            w={180}
          />
          <Button 
            leftSection={<IconPlus size={16} />}
            component={Link}
            href={`/coaches/${coachId}/schedules/new`}
          >
            New Schedule
          </Button>
        </Group>
      </Group>

      <Alert 
        icon={<IconInfoCircle size={16} />} 
        title="Coach-Based Scheduling" 
        mb="xl"
        variant="light"
      >
        This coach can create schedules and assign time slots to any location within the gym. 
        Each time slot specifies which location it takes place at.
      </Alert>

      {schedules.length === 0 ? (
        <Card withBorder p="xl" ta="center">
          <Text size="lg" c="dimmed" mb="md">
            No schedules found
          </Text>
          <Text c="dimmed" mb="lg">
            {coach?.name || 'This coach'} hasn't created any schedules yet.
          </Text>
          <Button 
            leftSection={<IconPlus size={16} />}
            component={Link}
            href={`/coaches/${coachId}/schedules/new`}
          >
            Create First Schedule
          </Button>
        </Card>
      ) : (
        <Card withBorder>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Type</Table.Th>
                <Table.Th>Week Start</Table.Th>
                <Table.Th>Time Slots</Table.Th>
                <Table.Th>Created</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {schedules.map((schedule) => {
                const totalSlots = schedule.days.reduce(
                  (sum, day) => sum + day.timeSlots.length, 
                  0
                );
                
                return (
                  <Table.Tr key={schedule.id}>
                    <Table.Td>
                      <Stack gap={2}>
                        <Text fw={500}>{schedule.name}</Text>
                        {schedule.description && (
                          <Text size="sm" c="dimmed">
                            {schedule.description}
                          </Text>
                        )}
                      </Stack>
                    </Table.Td>
                    <Table.Td>
                      <Badge 
                        color={getScheduleTypeColor(schedule.isTemplate)} 
                        variant="light"
                      >
                        {getScheduleTypeLabel(schedule.isTemplate)}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text c="dimmed">
                        {schedule.weekStartDate 
                          ? new Date(schedule.weekStartDate).toLocaleDateString()
                          : '—'
                        }
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text c="dimmed">
                        {totalSlots} slots
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text c="dimmed">
                        {new Date(schedule.createdAt).toLocaleDateString()}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <Tooltip label="View Schedule">
                          <ActionIcon
                            component={Link}
                            href={`/coaches/${coachId}/schedules/${schedule.id}`}
                            variant="light"
                            color="blue"
                          >
                            <IconEye size={16} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Edit Schedule">
                          <ActionIcon
                            component={Link}
                            href={`/coaches/${coachId}/schedules/${schedule.id}/edit`}
                            variant="light"
                            color="orange"
                          >
                            <IconEdit size={16} />
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        </Card>
      )}
    </Container>
  );
}