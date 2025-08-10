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
  Alert,
  Checkbox
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import {
  IconPlus,
  IconTrash,
  IconClock,
  IconInfoCircle
} from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/lib/api/client";
import { Coach, Location, WeeklySchedule } from "@/types/api";

interface CreateScheduleModalProps {
  opened: boolean;
  onClose: () => void;
  onScheduleCreated: (schedule: WeeklySchedule) => void;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function CreateScheduleModal({ 
  opened, 
  onClose, 
  onScheduleCreated
}: CreateScheduleModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coachId, setCoachId] = useState('');
  const [isTemplate, setIsTemplate] = useState(false);
  const [weekStartDate, setWeekStartDate] = useState<Date | null>(null);
  const [days, setDays] = useState<any[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useAuth();
  const currentGymId = user?.gymMemberships?.[0]?.gym?.id;
  const currentUserRole = user?.gymMemberships?.[0]?.role;
  const currentUserId = user?.id;

  // Load coaches and locations when modal opens
  useEffect(() => {
    if (opened && currentGymId) {
      loadData();
      // Set default coach for trainers
      if (currentUserRole === 'trainer' && currentUserId) {
        setCoachId(currentUserId);
      }
    }
  }, [opened, currentGymId, currentUserRole, currentUserId]);

  const loadData = async () => {
    try {
      const [coachesData, locationsData] = await Promise.all([
        apiClient.getGymCoaches(currentGymId!) as Promise<Coach[]>,
        apiClient.getGymLocations(currentGymId!) as Promise<Location[]>
      ]);
      setCoaches(coachesData);
      setLocations(locationsData);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load coaches and locations');
    }
  };

  const handleSubmit = async () => {
    if (!currentGymId || !coachId || !name.trim()) {
      setError('Please fill in all required fields');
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

    try {
      setLoading(true);
      setError(null);

      const scheduleData = {
        coachId,
        name,
        description,
        isTemplate: true, // Always create as template
        weekStartDate: weekStartDate?.toISOString().split('T')[0],
        days: activeDays.map(day => ({
          dayOfWeek: day.dayOfWeek,
          timeSlots: day.timeSlots.map((slot: any) => ({
            startTime: slot.startTime,
            endTime: slot.endTime,
            maxCapacity: slot.maxCapacity,
            locationId: slot.locationId,
            activityType: slot.activityType,
            notes: slot.notes,
            clientIds: []
          }))
        }))
      };

      // Pass data to parent - don't make API call here
      onScheduleCreated(scheduleData);
      handleClose();
    } catch (error: any) {
      console.error('Error preparing schedule data:', error);
      setError(error.message || 'Failed to prepare schedule data');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setName('');
    setDescription('');
    setCoachId('');
    setIsTemplate(false);
    setWeekStartDate(null);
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
                notes: ''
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
            Create New Template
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
          Create a new schedule template for a coach. Add time slots for each day and assign them to specific locations. You can later create active schedules from this template.
        </Alert>

        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}

        {/* Basic Information */}
        <Stack gap="md">
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="Template Name"
                placeholder="Enter template name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <Select
                label="Coach"
                placeholder="Select a coach"
                data={coaches.map(coach => ({
                  value: coach.id,
                  label: `${coach.name} (${coach.role})`
                }))}
                value={coachId}
                onChange={(value) => setCoachId(value || '')}
                disabled={currentUserRole === 'trainer'}
                description={currentUserRole === 'trainer' ? 'You can only create templates for yourself' : undefined}
                required
              />
            </Grid.Col>
          </Grid>
          
          <Textarea
            label="Description"
            placeholder="Optional description for this template"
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
                                  value={slot.activityType}
                                  onChange={(e) => updateTimeSlot(dayIndex, slotIndex, 'activityType', e.target.value)}
                                  size="xs"
                                />
                              </Grid.Col>
                              
                              <Grid.Col span={1}>
                                <TextInput
                                  label="Notes"
                                  placeholder="Optional"
                                  value={slot.notes}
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
            disabled={!name.trim() || !coachId || days.filter(d => d.timeSlots.length > 0).length === 0}
            leftSection={<IconClock size={16} />}
          >
            Create Template
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}