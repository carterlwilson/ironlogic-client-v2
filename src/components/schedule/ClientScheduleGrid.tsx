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
  Button,
  Divider,
  Paper,
  Tooltip,
  Accordion
} from "@mantine/core";
import {
  IconClock,
  IconUsers,
  IconUserPlus,
  IconUserMinus,
  IconMapPin
} from "@tabler/icons-react";
import { notifications } from '@mantine/notifications';
import { 
  useSelfEnrollInClass, 
  useSelfUnenrollFromClass 
} from '@/lib/api/hooks';

interface ClientScheduleGridProps {
  schedule: any;
  currentUserId: string;
  gymId: string;
  locationId: string;
  locationName?: string;
  onEnrollmentChange?: () => void;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function ClientScheduleGrid({ 
  schedule, 
  currentUserId,
  gymId, 
  locationId,
  locationName,
  onEnrollmentChange
}: ClientScheduleGridProps) {
  const enrollInClass = useSelfEnrollInClass(gymId, locationId, schedule.id);
  const unenrollFromClass = useSelfUnenrollFromClass(gymId, locationId, schedule.id);

  // Helper function to check if user is enrolled
  const isUserEnrolled = (slot: any): boolean => {
    return slot.clientIds.includes(currentUserId);
  };

  // Helper function to check if slot is full
  const isSlotFull = (slot: any): boolean => {
    return slot.clientIds.length >= slot.maxCapacity;
  };

  // Count user enrollments across the entire schedule
  const userEnrollmentsInSchedule = schedule.days.reduce((total: number, day: any) => {
    return total + day.timeSlots.filter((slot: any) => isUserEnrolled(slot)).length;
  }, 0);

  // Count total classes in the schedule
  const totalClassesInSchedule = schedule.days.reduce((total: number, day: any) => {
    return total + day.timeSlots.length;
  }, 0);

  const handleSelfEnroll = async (dayOfWeek: number, timeSlotIndex: number) => {
    try {
      await enrollInClass.mutateAsync({
        dayOfWeek,
        timeSlotIndex
      });
      notifications.show({
        title: 'Successfully enrolled',
        message: 'You have been enrolled in this class',
        color: 'green',
      });
      onEnrollmentChange?.();
    } catch (error: any) {
      notifications.show({
        title: 'Enrollment failed',
        message: error.message || 'Failed to enroll in class',
        color: 'red',
      });
    }
  };

  const handleSelfUnenroll = async (dayOfWeek: number, timeSlotIndex: number) => {
    try {
      await unenrollFromClass.mutateAsync({
        dayOfWeek,
        timeSlotIndex
      });
      notifications.show({
        title: 'Successfully unenrolled',
        message: 'You have been removed from this class',
        color: 'green',
      });
      onEnrollmentChange?.();
    } catch (error: any) {
      notifications.show({
        title: 'Unenrollment failed',
        message: error.message || 'Failed to unenroll from class',
        color: 'red',
      });
    }
  };


  return (
    <Accordion.Item value={schedule.id}>
      <Accordion.Control>
        <Group justify="space-between" align="center">
          <Stack gap="xs">
            <Group gap="xs" align="center">
              <IconClock size="1.2rem" color="var(--mantine-color-blue-6)" />
              <Title order={3} size="h4">
                {schedule.name}
              </Title>
              <Badge variant="light" color="blue" size="sm">
                Active
              </Badge>
            </Group>
            
            <Group gap="xs" align="center">
              {locationName && (
                <Group gap="xs" align="center">
                  <IconMapPin size="0.9rem" color="var(--mantine-color-gray-6)" />
                  <Text c="gray.6" size="sm" fw={500}>
                    {locationName}
                  </Text>
                </Group>
              )}
              
              {schedule.weekStartDate && (
                <Text c="gray.6" size="sm">
                  Week of {new Date(schedule.weekStartDate).toLocaleDateString()}
                </Text>
              )}
            </Group>
          </Stack>
          
          <Group gap="xs">
            {userEnrollmentsInSchedule > 0 && (
              <Badge variant="light" color="green" size="sm">
                {userEnrollmentsInSchedule} enrolled
              </Badge>
            )}
            <Badge variant="light" color="blue" size="sm">
              {totalClassesInSchedule} classes
            </Badge>
          </Group>
        </Group>
      </Accordion.Control>
      
      <Accordion.Panel>
        <Stack gap="md" mt="md">
          {schedule.description && (
            <Text c="gray.6" size="sm">
              {schedule.description}
            </Text>
          )}

          {/* Daily Schedule Layout */}
          <Stack gap="md">
            {DAYS.map((dayName, dayIndex) => {
              const day = schedule.days.find((d: any) => d.dayOfWeek === dayIndex);
              
              // Skip days with no time slots
              if (!day || !day.timeSlots || day.timeSlots.length === 0) {
                return null;
              }
              
              return (
                <Card key={dayIndex} withBorder padding="md">
                  <Stack gap="sm">
                    <Group gap="xs" align="center">
                      <IconClock size="1rem" color="var(--mantine-color-blue-6)" />
                      <Text fw={600} size="lg" c="gray.8">
                        {dayName}
                      </Text>
                    </Group>
                    
                    <Stack gap="xs">
                      {day.timeSlots.map((slot: any, slotIndex: number) => {
                        const userEnrolled = isUserEnrolled(slot);
                        const slotFull = isSlotFull(slot);
                        const canEnroll = !userEnrolled && !slotFull;
                        
                        return (
                          <Paper
                            key={slotIndex}
                            withBorder
                            p="md"
                            style={{
                              backgroundColor: userEnrolled 
                                ? 'var(--mantine-color-green-0)' 
                                : slotFull
                                ? 'var(--mantine-color-red-0)' 
                                : 'var(--mantine-color-gray-0)',
                              borderColor: userEnrolled 
                                ? 'var(--mantine-color-green-3)' 
                                : slotFull
                                ? 'var(--mantine-color-red-3)'
                                : 'var(--mantine-color-gray-3)'
                            }}
                          >
                            <Stack gap="sm">
                              {/* Time and Capacity */}
                              <Group justify="space-between" align="center">
                                <Group gap="xs">
                                  <Text size="lg" fw={600}>
                                    {slot.startTime} - {slot.endTime}
                                  </Text>
                                  {slot.activityType && (
                                    <Badge variant="light" size="sm">
                                      {slot.activityType}
                                    </Badge>
                                  )}
                                </Group>
                                <Badge 
                                  size="md" 
                                  variant="filled"
                                  color={slotFull ? 'red' : 'blue'}
                                >
                                  {slot.clientIds.length}/{slot.maxCapacity} spots
                                </Badge>
                              </Group>
                              
                              {slot.notes && (
                                <Text size="sm" c="gray.6" style={{ fontStyle: 'italic' }}>
                                  {slot.notes}
                                </Text>
                              )}
                              
                              {/* Enrollment Status and Actions */}
                              {userEnrolled ? (
                                <Group justify="space-between" align="center">
                                  <Group gap="xs">
                                    <IconUsers size="1rem" color="var(--mantine-color-green-6)" />
                                    <Text size="sm" c="green.7" fw={500}>
                                      You are enrolled in this class
                                    </Text>
                                  </Group>
                                  <Button
                                    variant="outline"
                                    color="red"
                                    leftSection={<IconUserMinus size="1rem" />}
                                    onClick={() => handleSelfUnenroll(dayIndex, slotIndex)}
                                    loading={unenrollFromClass.isPending}
                                    size="sm"
                                  >
                                    Leave Class
                                  </Button>
                                </Group>
                              ) : slotFull ? (
                                <Group justify="center">
                                  <Text size="sm" c="red.7" fw={500} ta="center">
                                    This class is full
                                  </Text>
                                </Group>
                              ) : (
                                <Group justify="space-between" align="center">
                                  <Text size="sm" c="gray.6">
                                    {slot.maxCapacity - slot.clientIds.length} spots available
                                  </Text>
                                  <Button
                                    variant="filled"
                                    color="green"
                                    leftSection={<IconUserPlus size="1rem" />}
                                    onClick={() => handleSelfEnroll(dayIndex, slotIndex)}
                                    loading={enrollInClass.isPending}
                                    size="sm"
                                  >
                                    Join Class
                                  </Button>
                                </Group>
                              )}
                            </Stack>
                          </Paper>
                        );
                      })}
                    </Stack>
                  </Stack>
                </Card>
              );
            })}
          </Stack>
        </Stack>
      </Accordion.Panel>
    </Accordion.Item>
  );
}