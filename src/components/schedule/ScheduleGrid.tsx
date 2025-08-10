"use client";

import { useState } from 'react';
import {
  Card,
  Title,
  Text,
  Stack,
  Group,
  Grid,
  Badge,
  ActionIcon,
  Button,
  Divider,
  Avatar,
  Tooltip,
  Paper,
  Select,
  Collapse
} from "@mantine/core";
import {
  IconEdit,
  IconTrash,
  IconReload,
  IconClock,
  IconPlus,
  IconUserMinus,
  IconChevronDown,
  IconChevronRight
} from "@tabler/icons-react";
import { notifications } from '@mantine/notifications';
import { 
  useEnrollInCoachSchedule, 
  useUnenrollFromCoachSchedule 
} from '@/lib/api/hooks';

interface ScheduleGridProps {
  schedule: any;
  clients: any[];
  locations: any[];
  gymId: string;
  coachId: string;
  onEdit: () => void;
  onDelete: () => void;
  onRollover: () => void;
  onRefresh?: () => void;
  onEnrollClient?: (scheduleId: string, dayOfWeek: number, timeSlotIndex: number, clientId: string) => Promise<void>;
  onUnenrollClient?: (scheduleId: string, dayOfWeek: number, timeSlotIndex: number, clientId: string) => Promise<void>;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function ScheduleGrid({ 
  schedule, 
  clients, 
  locations,
  gymId, 
  coachId, 
  onEdit, 
  onDelete, 
  onRollover,
  onRefresh,
  onEnrollClient,
  onUnenrollClient
}: ScheduleGridProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const enrollInCoachSchedule = useEnrollInCoachSchedule(gymId, coachId, schedule.id);
  const unenrollFromCoachSchedule = useUnenrollFromCoachSchedule(gymId, coachId, schedule.id);

  const handleEnrollClient = async (dayOfWeek: number, timeSlotIndex: number, clientId: string) => {
    if (onEnrollClient) {
      await onEnrollClient(schedule.id, dayOfWeek, timeSlotIndex, clientId);
    } else {
      // Fallback to direct API call with refresh
      try {
        await enrollInCoachSchedule.mutateAsync({
          dayOfWeek,
          timeSlotIndex,
          clientId
        });
        notifications.show({
          title: 'Client enrolled',
          message: 'Client successfully enrolled in time slot',
          color: 'green',
        });
        if (onRefresh) {
          onRefresh();
        }
      } catch (error: any) {
        notifications.show({
          title: 'Error',
          message: error.message || 'Failed to enroll client',
          color: 'red',
        });
      }
    }
  };

  const handleUnenrollClient = async (dayOfWeek: number, timeSlotIndex: number, clientId: string) => {
    if (onUnenrollClient) {
      await onUnenrollClient(schedule.id, dayOfWeek, timeSlotIndex, clientId);
    } else {
      // Fallback to direct API call with refresh
      try {
        await unenrollFromCoachSchedule.mutateAsync({
          dayOfWeek,
          timeSlotIndex,
          clientId
        });
        notifications.show({
          title: 'Client unenrolled',
          message: 'Client successfully removed from time slot',
          color: 'green',
        });
        if (onRefresh) {
          onRefresh();
        }
      } catch (error: any) {
        notifications.show({
          title: 'Error',
          message: error.message || 'Failed to unenroll client',
          color: 'red',
        });
      }
    }
  };

  const getClientById = (clientId: string) => {
    return clients.find(c => c.id === clientId);
  };

  const getLocationById = (locationId: string) => {
    return locations.find(l => l.id === locationId);
  };


  // Get available clients for a specific timeslot (exclude those with conflicting times on same day)
  const getAvailableClientsForSlot = (dayOfWeek: number, timeSlotIndex: number) => {
    const targetSlot = schedule.days.find((d: any) => d.dayOfWeek === dayOfWeek)?.timeSlots[timeSlotIndex];
    if (!targetSlot) return [];

    return clients.filter(client => {
      // Don't show clients already in this exact timeslot
      if (targetSlot.clientIds.includes(client.id)) return false;

      // Check for time conflicts on the same day
      const daySchedule = schedule.days.find((d: any) => d.dayOfWeek === dayOfWeek);
      if (!daySchedule) return true;

      const hasConflict = daySchedule.timeSlots.some((slot: any) => {
        if (!slot.clientIds.includes(client.id)) return false;

        // Parse times for overlap check
        const targetStart = new Date(`2000-01-01T${targetSlot.startTime}:00`);
        const targetEnd = new Date(`2000-01-01T${targetSlot.endTime}:00`);
        const slotStart = new Date(`2000-01-01T${slot.startTime}:00`);
        const slotEnd = new Date(`2000-01-01T${slot.endTime}:00`);

        // Check if times overlap
        return targetStart < slotEnd && slotStart < targetEnd;
      });

      return !hasConflict;
    });
  };

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Stack gap="md">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <Group gap="xs" align="center" style={{ flex: 1, cursor: 'pointer' }} onClick={() => setIsExpanded(!isExpanded)}>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
            >
              {isExpanded ? <IconChevronDown size="1rem" /> : <IconChevronRight size="1rem" />}
            </ActionIcon>
            <IconClock size="1.2rem" color="var(--mantine-color-blue-6)" />
            <Title order={3} size="h4">
              {schedule.name}
            </Title>
            {!schedule.isTemplate && (
              <Badge variant="light" color="blue" size="sm">
                Active
              </Badge>
            )}
          </Group>
          
          <Stack gap="xs" align="flex-end">
            {schedule.description && (
              <Text c="gray.6" size="sm" ta="right">
                {schedule.description}
              </Text>
            )}

            {schedule.weekStartDate && (
              <Text c="gray.6" size="sm" ta="right">
                Week of {new Date(schedule.weekStartDate).toLocaleDateString()}
              </Text>
            )}
            
            <Group gap="xs">
              {!schedule.isTemplate ? (
                <Button
                  variant="light"
                  color="orange"
                  size="xs"
                  leftSection={<IconReload size="0.8rem" />}
                  onClick={onRollover}
                >
                  Rollover
                </Button>
              ) : (
                <Button
                  variant="light"
                  color="green"
                  size="xs"
                  leftSection={<IconPlus size="0.8rem" />}
                  onClick={onRollover}
                >
                  Create Active
                </Button>
              )}
              
              {schedule.isTemplate && (
                <Tooltip label="Edit template structure">
                  <ActionIcon
                    variant="subtle"
                    color="blue"
                    onClick={onEdit}
                  >
                    <IconEdit size="1rem" />
                  </ActionIcon>
                </Tooltip>
              )}
              
              <ActionIcon
                variant="subtle"
                color="red"
                onClick={onDelete}
              >
                <IconTrash size="1rem" />
              </ActionIcon>
            </Group>
          </Stack>
        </Group>

        <Collapse in={isExpanded}>
          <Stack gap="md" mt="md">
            {/* Weekly Grid - Flexbox with wrap and full width usage */}
            <div style={{ 
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--mantine-spacing-sm)',
              width: '100%'
            }}>
          {DAYS.map((dayName, dayIndex) => {
            const day = schedule.days.find((d: any) => d.dayOfWeek === dayIndex);
            
            return (
              <div 
                key={dayIndex} 
                style={{
                  flex: '0 0 auto', // Don't grow or shrink, use natural size
                  width: 'calc((100% - 6 * var(--mantine-spacing-sm)) / 7)', // Calculate equal width for 7 days
                  minWidth: '180px' // Minimum readable width
                }}
              >
                <Paper withBorder p="sm" h="300">
                  <Stack gap="xs" h="100%">
                    <Text fw={600} size="sm" ta="center" c="gray.8">
                      {dayName.slice(0, 3)}
                    </Text>
                    
                    <Divider size="xs" />
                    
                    <Stack gap="xs" style={{ flex: 1, overflow: 'auto' }}>
                      {day?.timeSlots.map((slot: any, slotIndex: number) => (
                        <Tooltip
                          key={slotIndex}
                          label={slot.activityType || 'General'}
                          position="top"
                        >
                          <Paper
                            withBorder
                            p="xs"
                            style={{
                              backgroundColor: slot.clientIds.length >= slot.maxCapacity 
                                ? 'var(--mantine-color-red-0)' 
                                : 'var(--mantine-color-gray-0)',
                              borderColor: slot.clientIds.length >= slot.maxCapacity 
                                ? 'var(--mantine-color-red-3)' 
                                : 'var(--mantine-color-gray-3)'
                            }}
                          >
                            <Stack gap={4}>
                              <Group justify="space-between" align="center">
                                <Text size="xs" fw={500}>
                                  {slot.startTime}-{slot.endTime}
                                </Text>
                                <Badge size="xs" variant="light">
                                  {slot.clientIds.length}/{slot.maxCapacity}
                                </Badge>
                              </Group>
                              
                              {/* Location Display */}
                              {slot.locationId && (
                                <Text size="xs" c="blue.6" fw={500}>
                                  📍 {getLocationById(slot.locationId)?.name || 'Unknown Location'}
                                </Text>
                              )}
                              
                              {slot.notes && (
                                <Text size="xs" c="gray.6" style={{ fontStyle: 'italic' }}>
                                  {slot.notes}
                                </Text>
                              )}
                              
                              <Stack gap={2}>
                                {slot.clientIds.map((clientId: string) => {
                                  const client = getClientById(clientId);
                                  if (!client) return null;
                                  
                                  return (
                                    <Group key={clientId} gap={4} justify="space-between">
                                      <Group gap={4}>
                                        <Avatar size="xs" color="blue">
                                          {client.firstName?.[0]}{client.lastName?.[0]}
                                        </Avatar>
                                        <Text size="xs" truncate>
                                          {client.firstName} {client.lastName}
                                        </Text>
                                      </Group>
                                      
                                      <ActionIcon
                                        size="xs"
                                        variant="subtle"
                                        color="red"
                                        onClick={() => handleUnenrollClient(dayIndex, slotIndex, clientId)}
                                      >
                                        <IconUserMinus size="0.6rem" />
                                      </ActionIcon>
                                    </Group>
                                  );
                                })}
                                
                                {slot.clientIds.length < slot.maxCapacity && (() => {
                                  const availableClients = getAvailableClientsForSlot(dayIndex, slotIndex);
                                  return (
                                    <Select
                                      placeholder="Add client..."
                                      size="xs"
                                      data={availableClients.map(client => ({
                                        value: client.id,
                                        label: `${client.firstName} ${client.lastName}`
                                      }))}
                                      value={null}
                                      onChange={(value) => {
                                        if (value) {
                                          handleEnrollClient(dayIndex, slotIndex, value);
                                        }
                                      }}
                                      searchable
                                      clearable={false}
                                      style={{ minWidth: '120px' }}
                                      comboboxProps={{ 
                                        withinPortal: true,
                                        zIndex: 1000 
                                      }}
                                    />
                                  );
                                })()}
                              </Stack>
                            </Stack>
                          </Paper>
                        </Tooltip>
                      )) || (
                        <Text size="xs" c="gray.5" ta="center" style={{ marginTop: 'auto', marginBottom: 'auto' }}>
                          No time slots
                        </Text>
                      )}
                    </Stack>
                  </Stack>
                </Paper>
              </div>
            );
          })}
            </div>
          </Stack>
        </Collapse>
      </Stack>
    </Card>
  );
}