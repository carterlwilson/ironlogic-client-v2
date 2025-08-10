'use client';

import { useState, useRef } from 'react';
import { Stack, TextInput, Group, Button, Text, Card } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { ActivityList } from './activities/ActivityList';
import { AddActivityModal } from './activities/AddActivityModal';
import type { Day, Activity } from '@ironlogic/shared';
import { nanoid } from 'nanoid';

interface DayBuilderProps {
  day: Day;
  dayIndex: number;
  onChange: (updates: Partial<Day>) => void;
}

export function DayBuilder({ day, dayIndex, onChange }: DayBuilderProps) {
  const [addActivityModalOpen, setAddActivityModalOpen] = useState(false);
  const [newlyAddedActivityId, setNewlyAddedActivityId] = useState<string | null>(null);

  const updateDay = (updates: Partial<Day>) => {
    onChange(updates);
  };

  const updateDayName = (name: string) => {
    updateDay({ name });
  };

  const addActivity = (activityData: Omit<Activity, 'id' | 'order'>) => {
    const currentActivities = day.activities || [];
    const newActivityId = nanoid();
    const newActivity: Activity = {
      ...activityData,
      id: newActivityId,
      order: currentActivities.length,
    };

    const updatedActivities = [...currentActivities, newActivity].sort((a, b) => a.order - b.order);
    updateDay({ activities: updatedActivities });
    
    // Mark this activity as newly added for auto-expansion
    setNewlyAddedActivityId(newActivityId);
    // Clear the newly added flag after a short delay
    setTimeout(() => setNewlyAddedActivityId(null), 100);
  };

  const updateActivity = (activityId: string, updates: Partial<Activity>) => {
    const updatedActivities = (day.activities || []).map(activity =>
      activity.id === activityId ? { ...activity, ...updates } : activity
    );
    updateDay({ activities: updatedActivities });
  };

  const deleteActivity = (activityId: string) => {
    const updatedActivities = (day.activities || []).filter(activity => activity.id !== activityId);
    // Re-order remaining activities
    const reorderedActivities = updatedActivities.map((activity, index) => ({
      ...activity,
      order: index,
    }));
    updateDay({ activities: reorderedActivities });
  };

  const reorderActivities = (reorderedActivities: Activity[]) => {
    // Update order based on new position
    const activitiesWithNewOrder = reorderedActivities.map((activity, index) => ({
      ...activity,
      order: index,
    }));
    updateDay({ activities: activitiesWithNewOrder });
  };

  return (
    <>
      <Stack gap="lg">
        {/* Day Header */}
        <Group>
          <TextInput
            label="Day Name"
            value={day.name || ''}
            onChange={(event) => updateDayName(event.currentTarget.value)}
            style={{ flex: 1 }}
          />
        </Group>

        {/* Activities Section */}
        <Card padding="lg" withBorder>
          <Group justify="space-between" mb="md">
            <div>
              <Text fw={600} size="md">Activities</Text>
              <Text size="sm" c="dimmed">
                Drag and drop activities to reorder them
              </Text>
            </div>
            <Button
              leftSection={<IconPlus size={16} />}
              variant="light"
              size="sm"
              onClick={() => setAddActivityModalOpen(true)}
            >
              Add Activity
            </Button>
          </Group>

          {(day.activities || []).length === 0 ? (
            <Card padding="lg" withBorder style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}>
              <div style={{ textAlign: 'center' }}>
                <Text c="dimmed" mb="md">
                  No activities yet. Add your first activity to this day.
                </Text>
                <Button
                  leftSection={<IconPlus size={16} />}
                  onClick={() => setAddActivityModalOpen(true)}
                  size="sm"
                >
                  Add First Activity
                </Button>
              </div>
            </Card>
          ) : (
            <ActivityList
              activities={day.activities || []}
              onUpdate={updateActivity}
              onDelete={deleteActivity}
              onReorder={reorderActivities}
              newlyAddedActivityId={newlyAddedActivityId}
            />
          )}
        </Card>
      </Stack>

      <AddActivityModal
        opened={addActivityModalOpen}
        onClose={() => setAddActivityModalOpen(false)}
        onAdd={addActivity}
      />
    </>
  );
}