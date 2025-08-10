'use client';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Stack } from '@mantine/core';
import { ActivityCard } from './ActivityCard';
import type { Activity } from '@ironlogic/shared';

interface ActivityListProps {
  activities: Activity[];
  onUpdate: (activityId: string, updates: Partial<Activity>) => void;
  onDelete: (activityId: string) => void;
  onReorder: (reorderedActivities: Activity[]) => void;
  newlyAddedActivityId?: string | null;
}

export function ActivityList({ activities, onUpdate, onDelete, onReorder, newlyAddedActivityId }: ActivityListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Sort activities by their order property
  const sortedActivities = [...activities].sort((a, b) => a.order - b.order);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sortedActivities.findIndex((activity) => activity.id === active.id);
      const newIndex = sortedActivities.findIndex((activity) => activity.id === over.id);

      const reorderedActivities = arrayMove(sortedActivities, oldIndex, newIndex);
      onReorder(reorderedActivities);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={sortedActivities.map(a => a.id)} strategy={verticalListSortingStrategy}>
        <Stack gap="sm">
          {sortedActivities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              onUpdate={(updates) => onUpdate(activity.id, updates)}
              onDelete={() => onDelete(activity.id)}
              isNewlyAdded={activity.id === newlyAddedActivityId}
            />
          ))}
        </Stack>
      </SortableContext>
    </DndContext>
  );
}