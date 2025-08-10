'use client';

import { useState } from 'react';
import { Stack, TextInput, Group, Button, ActionIcon, Text, Badge, Card } from '@mantine/core';
import { IconPlus, IconTrash, IconGripVertical, IconCopy } from '@tabler/icons-react';
import { DayBuilder } from './DayBuilder';
import { GroupPercentageEditor } from './volume/GroupPercentageEditor';
import type { Week, Day } from '@ironlogic/shared';
import { nanoid } from 'nanoid';

interface WeekBuilderProps {
  week: Week;
  weekIndex: number;
  onChange: (updates: Partial<Week>) => void;
}

export function WeekBuilder({ week, weekIndex, onChange }: WeekBuilderProps) {
  const [openDays, setOpenDays] = useState<string[]>([]);

  const updateWeek = (updates: Partial<Week>) => {
    onChange(updates);
  };

  const updateWeekName = (name: string) => {
    updateWeek({ name });
  };

  const addDay = () => {
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const currentDays = week.days || [];
    const newDay: Day = {
      id: nanoid(),
      name: dayNames[currentDays.length] || `Day ${currentDays.length + 1}`,
      activities: [],
    };

    const updatedDays = [...currentDays, newDay];
    updateWeek({ days: updatedDays });
    
    // Auto-open the new day
    setOpenDays(prev => [...prev, newDay.id]);
  };

  const updateDay = (dayId: string, updates: Partial<Day>) => {
    const updatedDays = (week.days || []).map(day =>
      day.id === dayId ? { ...day, ...updates } : day
    );
    updateWeek({ days: updatedDays });
  };

  const copyDay = (dayId: string) => {
    const currentDays = week.days || [];
    const dayIndex = currentDays.findIndex(day => day.id === dayId);
    const dayToCopy = currentDays[dayIndex];
    if (!dayToCopy) return;
    
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const copiedDay: Day = {
      ...dayToCopy,
      id: nanoid(),
      name: dayNames[currentDays.length] || `Day ${currentDays.length + 1}`, // Name based on final array length
      activities: dayToCopy.activities.map(activity => ({
        ...activity,
        id: nanoid()
      }))
    };
    
    // Insert immediately after the original day
    const updatedDays = [
      ...currentDays.slice(0, dayIndex + 1),
      copiedDay,
      ...currentDays.slice(dayIndex + 1)
    ];
    updateWeek({ days: updatedDays });
  };

  const deleteDay = (dayId: string) => {
    const updatedDays = (week.days || []).filter(day => day.id !== dayId);
    updateWeek({ days: updatedDays });
    
    // Remove from open days
    setOpenDays(prev => prev.filter(id => id !== dayId));
  };

  return (
    <Stack gap="lg">
      {/* Week Header */}
      <Group>
        <TextInput
          label="Week Name"
          value={week.name || `Week ${weekIndex + 1}`}
          onChange={(event) => updateWeekName(event.currentTarget.value)}
          style={{ flex: 1 }}
        />
      </Group>

      {/* Week-level Volume Targets */}
      <Card padding="md" withBorder>
        <Text fw={600} size="sm" mb="md">Week Volume Targets</Text>
        <GroupPercentageEditor
          groupPercentages={week.groupTargetPercentages || []}
          onChange={(groupTargetPercentages) => updateWeek({ groupTargetPercentages })}
          scope="week"
        />
      </Card>

      {/* Days Section */}
      <div>
        <Group justify="space-between" mb="md">
          <div>
            <Text fw={600} size="md">Days</Text>
            <Text size="sm" c="dimmed">
              Add training days to this week
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={addDay}
            variant="light"
            size="sm"
          >
            Add Day
          </Button>
        </Group>

        {(week.days || []).length === 0 ? (
          <Card padding="lg" withBorder style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}>
            <div style={{ textAlign: 'center' }}>
              <Text c="dimmed" mb="md">
                No days yet. Add your first training day to this week.
              </Text>
              <Button
                leftSection={<IconPlus size={16} />}
                onClick={addDay}
                size="sm"
              >
                Add First Day
              </Button>
            </div>
          </Card>
        ) : (
          <Stack gap="md">
            {(week.days || []).map((day, index) => (
              <Card key={day.id} withBorder>
                <Group justify="space-between" p="sm">
                  <Group 
                    style={{ flex: 1, cursor: 'pointer' }}
                    onClick={() => {
                      setOpenDays(prev => 
                        prev.includes(day.id) 
                          ? prev.filter(id => id !== day.id)
                          : [...prev, day.id]
                      );
                    }}
                  >
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      size="sm"
                      style={{ cursor: 'grab' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <IconGripVertical size={14} />
                    </ActionIcon>
                    <div>
                      <Text fw={500}>{day.name}</Text>
                      <Group gap="xs">
                        <Badge size="sm" variant="light">
                          {(day.activities || []).length} Activit{(day.activities || []).length !== 1 ? 'ies' : 'y'}
                        </Badge>
                      </Group>
                    </div>
                  </Group>
                  <Group gap="xs">
                    <ActionIcon
                      variant="subtle"
                      color="blue"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyDay(day.id);
                      }}
                      title="Copy day"
                    >
                      <IconCopy size={14} />
                    </ActionIcon>
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete ${day.name}?`)) {
                          deleteDay(day.id);
                        }
                      }}
                    >
                      <IconTrash size={14} />
                    </ActionIcon>
                  </Group>
                </Group>
                
                {openDays.includes(day.id) && (
                  <div style={{ 
                    paddingTop: '16px', 
                    borderTop: '1px solid var(--mantine-color-gray-3)',
                    marginTop: '8px'
                  }}>
                    <DayBuilder
                      day={day}
                      dayIndex={index}
                      onChange={(updates) => updateDay(day.id, updates)}
                    />
                  </div>
                )}
              </Card>
            ))}
          </Stack>
        )}
      </div>
    </Stack>
  );
}