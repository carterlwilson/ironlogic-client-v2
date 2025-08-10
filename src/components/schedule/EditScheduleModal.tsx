"use client";

import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  TextInput,
  Textarea,
  Button,
  Group,
  Title,
  Switch,
  Card,
  Grid,
  ActionIcon,
  NumberInput,
  Text,
  Divider,
  Select,
  Alert
} from "@mantine/core";
import {
  IconPlus,
  IconTrash,
  IconEdit,
  IconClock,
  IconInfoCircle
} from "@tabler/icons-react";
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api/client';
import { Location } from '@/types/api';

interface EditScheduleModalProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  schedule: any;
  loading: boolean;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function EditScheduleModal({ 
  opened, 
  onClose, 
  onSubmit, 
  schedule, 
  loading 
}: EditScheduleModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [days, setDays] = useState<any[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useAuth();
  const currentGymId = user?.gymMemberships?.[0]?.gym?.id;

  // Load locations when modal opens
  useEffect(() => {
    if (opened && currentGymId) {
      loadLocations();
    }
  }, [opened, currentGymId]);

  // Load schedule data when schedule changes
  useEffect(() => {
    if (schedule && opened) {
      setName(schedule.name || '');
      setDescription(schedule.description || '');
      setDays(schedule.days || []);
    }
  }, [schedule, opened]);

  const loadLocations = async () => {
    try {
      const locationsData = await apiClient.getGymLocations(currentGymId!) as Location[];
      setLocations(locationsData);
    } catch (error) {
      console.error('Error loading locations:', error);
      setError('Failed to load locations');
    }
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Please enter a schedule name');
      return;
    }

    // Validate that all time slots have locations
    const activeDays = days.filter(day => day.timeSlots.length > 0);
    for (const day of activeDays) {
      for (const slot of day.timeSlots) {
        if (!slot.locationId) {
          setError('All time slots must have a location assigned');
          return;
        }
      }
    }

    const scheduleData = {
      name,
      description,
      days: activeDays.map(day => ({
        dayOfWeek: day.dayOfWeek,
        timeSlots: day.timeSlots.map((slot: any) => ({
          startTime: slot.startTime,
          endTime: slot.endTime,
          maxCapacity: slot.maxCapacity,
          locationId: slot.locationId,
          activityType: slot.activityType,
          notes: slot.notes,
          clientIds: slot.clientIds || []
        }))
      })),
      isTemplate: schedule.isTemplate,
      templateId: schedule.templateId,
      weekStartDate: schedule.weekStartDate
    };

    setError(null);
    onSubmit(scheduleData);
  };

  const handleClose = () => {
    setName('');
    setDescription('');
    setDays([]);
    setError(null);
    onClose();
  };

  const addDay = (dayOfWeek: number) => {
    setDays(prev => [
      ...prev.filter(d => d.dayOfWeek !== dayOfWeek),
      {
        dayOfWeek,
        timeSlots: []
      }
    ]);
  };

  const removeDay = (dayOfWeek: number) => {
    setDays(prev => prev.filter(d => d.dayOfWeek !== dayOfWeek));
  };

  const addTimeSlot = (dayOfWeek: number) => {
    setDays(prev => prev.map(day => 
      day.dayOfWeek === dayOfWeek 
        ? {
            ...day,
            timeSlots: [
              ...day.timeSlots,
              {
                startTime: '09:00',
                endTime: '10:00',
                maxCapacity: 10,
                locationId: '',
                activityType: '',
                notes: '',
                clientIds: []
              }
            ]
          }
        : day
    ));
  };

  const removeTimeSlot = (dayOfWeek: number, slotIndex: number) => {
    setDays(prev => prev.map(day => 
      day.dayOfWeek === dayOfWeek 
        ? {
            ...day,
            timeSlots: day.timeSlots.filter((_: any, i: number) => i !== slotIndex)
          }
        : day
    ));
  };

  const updateTimeSlot = (dayOfWeek: number, slotIndex: number, field: string, value: any) => {
    setDays(prev => prev.map(day => 
      day.dayOfWeek === dayOfWeek 
        ? {
            ...day,
            timeSlots: day.timeSlots.map((slot: any, i: number) => 
              i === slotIndex ? { ...slot, [field]: value } : slot
            )
          }
        : day
    ));
  };

  const getDayData = (dayOfWeek: number) => {
    return days.find(d => d.dayOfWeek === dayOfWeek);
  };

  const isDayEnabled = (dayOfWeek: number) => {
    return days.some(d => d.dayOfWeek === dayOfWeek);
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="xs">
          <IconClock size="1.2rem" />
          <Title order={4}>
            Edit {schedule?.isTemplate ? 'Schedule Template' : 'Active Schedule'}
          </Title>
        </Group>
      }
      size="xl"
      scrollAreaComponent={Modal.NativeScrollArea}
    >
      <Stack gap="lg">
        <Alert 
          icon={<IconInfoCircle size={16} />} 
          variant="light"
          color="blue"
        >
          Edit the schedule structure. Make sure all time slots have locations assigned.
        </Alert>

        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}

        {/* Basic Information */}
        <Stack gap="md">
          <TextInput
            label="Schedule Name"
            placeholder="Enter schedule name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          
          <Textarea
            label="Description"
            placeholder="Optional description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
        </Stack>

        <Divider />

        {/* Days Configuration */}
        <Stack gap="md">
          <Title order={5}>Weekly Schedule</Title>
          
          <Grid gutter="md">
            {DAYS.map((dayName, dayIndex) => (
              <Grid.Col key={dayIndex} span={12}>
                <Card withBorder p="md">
                  <Stack gap="sm">
                    <Group justify="space-between" align="center">
                      <Group gap="xs">
                        <Switch
                          checked={isDayEnabled(dayIndex)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              addDay(dayIndex);
                            } else {
                              removeDay(dayIndex);
                            }
                          }}
                        />
                        <Text fw={500}>{dayName}</Text>
                      </Group>
                      
                      {isDayEnabled(dayIndex) && (
                        <Button
                          size="xs"
                          variant="light"
                          leftSection={<IconPlus size="0.8rem" />}
                          onClick={() => addTimeSlot(dayIndex)}
                        >
                          Add Time Slot
                        </Button>
                      )}
                    </Group>

                    {isDayEnabled(dayIndex) && (
                      <Stack gap="xs">
                        {getDayData(dayIndex)?.timeSlots.map((slot: any, slotIndex: number) => (
                          <Card key={slotIndex} withBorder p="sm" style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}>
                            <Grid gutter="xs" align="end">
                              <Grid.Col span={2}>
                                <TextInput
                                  label="Start"
                                  type="time"
                                  value={slot.startTime}
                                  onChange={(e) => updateTimeSlot(dayIndex, slotIndex, 'startTime', e.target.value)}
                                  size="xs"
                                />
                              </Grid.Col>
                              
                              <Grid.Col span={2}>
                                <TextInput
                                  label="End"
                                  type="time"
                                  value={slot.endTime}
                                  onChange={(e) => updateTimeSlot(dayIndex, slotIndex, 'endTime', e.target.value)}
                                  size="xs"
                                />
                              </Grid.Col>
                              
                              <Grid.Col span={2}>
                                <NumberInput
                                  label="Capacity"
                                  value={slot.maxCapacity}
                                  onChange={(value) => updateTimeSlot(dayIndex, slotIndex, 'maxCapacity', value)}
                                  min={1}
                                  max={50}
                                  size="xs"
                                />
                              </Grid.Col>
                              
                              <Grid.Col span={2}>
                                <Select
                                  label="Location"
                                  placeholder="Select location"
                                  data={locations.map(location => ({
                                    value: location.id,
                                    label: location.name
                                  }))}
                                  value={slot.locationId}
                                  onChange={(value) => updateTimeSlot(dayIndex, slotIndex, 'locationId', value)}
                                  size="xs"
                                  required
                                />
                              </Grid.Col>
                              
                              <Grid.Col span={2}>
                                <TextInput
                                  label="Activity"
                                  placeholder="e.g., CrossFit"
                                  value={slot.activityType || ''}
                                  onChange={(e) => updateTimeSlot(dayIndex, slotIndex, 'activityType', e.target.value)}
                                  size="xs"
                                />
                              </Grid.Col>
                              
                              <Grid.Col span={1}>
                                <TextInput
                                  label="Notes"
                                  placeholder="Optional"
                                  value={slot.notes || ''}
                                  onChange={(e) => updateTimeSlot(dayIndex, slotIndex, 'notes', e.target.value)}
                                  size="xs"
                                />
                              </Grid.Col>
                              
                              <Grid.Col span={1}>
                                <ActionIcon
                                  variant="subtle"
                                  color="red"
                                  onClick={() => removeTimeSlot(dayIndex, slotIndex)}
                                  size="sm"
                                >
                                  <IconTrash size="0.8rem" />
                                </ActionIcon>
                              </Grid.Col>
                            </Grid>
                            
                            {!schedule?.isTemplate && slot.clientIds && slot.clientIds.length > 0 && (
                              <Text size="xs" c="blue.6" mt="xs">
                                {slot.clientIds.length} client(s) enrolled
                              </Text>
                            )}
                          </Card>
                        ))}
                        
                        {getDayData(dayIndex)?.timeSlots.length === 0 && (
                          <Text size="sm" c="gray.6" ta="center" py="md">
                            No time slots added yet
                          </Text>
                        )}
                      </Stack>
                    )}
                  </Stack>
                </Card>
              </Grid.Col>
            ))}
          </Grid>
        </Stack>

        {/* Actions */}
        <Group justify="flex-end" gap="md">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            loading={loading}
            disabled={!name.trim() || days.filter(d => d.timeSlots.length > 0).length === 0}
            leftSection={<IconClock size={16} />}
          >
            Update Schedule
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}