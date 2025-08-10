'use client';

import { useState } from 'react';
import { Stack, TextInput, Group, Button, ActionIcon, Text, Badge, Card, Collapse, Progress } from '@mantine/core';
import { IconPlus, IconTrash, IconGripVertical, IconTarget, IconChevronDown, IconChevronRight, IconCheck, IconTrendingUp, IconTrendingDown, IconCopy } from '@tabler/icons-react';
import { WeekBuilder } from './WeekBuilder';
import { GroupPercentageEditor } from './volume/GroupPercentageEditor';
import { calculateBlockVolume, getTargetStatusColor, getTargetStatusText } from '@/lib/utils/volumeCalculations';
import { useActivityGroups } from '@/lib/api/hooks';
import type { Block, Week } from '@ironlogic/shared';
import { nanoid } from 'nanoid';

interface BlockBuilderProps {
  block: Block;
  blockIndex: number;
  onChange: (updates: Partial<Block>) => void;
}

export function BlockBuilder({ block, blockIndex, onChange }: BlockBuilderProps) {
  const [openWeeks, setOpenWeeks] = useState<string[]>([]);
  const [showTargets, setShowTargets] = useState(false);
  
  const { data: activityGroups = [] } = useActivityGroups();
  const groups = Array.isArray(activityGroups) ? activityGroups : [];

  const updateBlock = (updates: Partial<Block>) => {
    onChange(updates);
  };

  const updateBlockName = (name: string) => {
    updateBlock({ name });
  };

  const addWeek = () => {
    const newWeek: Week = {
      id: nanoid(),
      name: `Week ${block.weeks.length + 1}`,
      days: [],
      groupTargetPercentages: [],
    };

    const updatedWeeks = [...block.weeks, newWeek];
    updateBlock({ weeks: updatedWeeks });
    
    // Auto-open the new week
    setOpenWeeks(prev => [...prev, newWeek.id]);
  };

  const updateWeek = (weekId: string, updates: Partial<Week>) => {
    const updatedWeeks = block.weeks.map(week =>
      week.id === weekId ? { ...week, ...updates } : week
    );
    updateBlock({ weeks: updatedWeeks });
  };

  const copyWeek = (weekId: string) => {
    const weekIndex = block.weeks.findIndex(week => week.id === weekId);
    const weekToCopy = block.weeks[weekIndex];
    if (!weekToCopy) return;
    
    const copiedWeek: Week = {
      ...weekToCopy,
      id: nanoid(),
      name: `Week ${block.weeks.length + 1}`, // Name based on final array length
      days: weekToCopy.days.map(day => ({
        ...day,
        id: nanoid(),
        activities: day.activities.map(activity => ({
          ...activity,
          id: nanoid()
        }))
      })),
      // Copy volume target percentages
      groupTargetPercentages: weekToCopy.groupTargetPercentages.map(gtp => ({
        ...gtp
      }))
    };
    
    // Insert immediately after the original week
    const updatedWeeks = [
      ...block.weeks.slice(0, weekIndex + 1),
      copiedWeek,
      ...block.weeks.slice(weekIndex + 1)
    ];
    updateBlock({ weeks: updatedWeeks });
  };

  const deleteWeek = (weekId: string) => {
    const updatedWeeks = block.weeks.filter(week => week.id !== weekId);
    updateBlock({ weeks: updatedWeeks });
    
    // Remove from open weeks
    setOpenWeeks(prev => prev.filter(id => id !== weekId));
  };

  return (
    <Stack gap="lg">
      {/* Block Header */}
      <Group>
        <TextInput
          label="Block Name"
          value={block.name || `Block ${blockIndex + 1}`}
          onChange={(event) => updateBlockName(event.currentTarget.value)}
          style={{ flex: 1 }}
        />
      </Group>

      {/* Block-level Volume Targets Configuration */}
      <Card padding="md" withBorder>
        <Text fw={600} size="sm" mb="md">Block Volume Target Settings</Text>
        <GroupPercentageEditor
          groupPercentages={block.groupTargetPercentages}
          onChange={(groupTargetPercentages) => updateBlock({ groupTargetPercentages })}
          scope="block"
        />
      </Card>

      {/* Volume Targets Progress (Collapsible) */}
      {block.groupTargetPercentages && block.groupTargetPercentages.length > 0 && (
        <Card padding="md" withBorder>
          <Group 
            justify="space-between" 
            style={{ cursor: 'pointer' }}
            onClick={() => setShowTargets(!showTargets)}
          >
            <Group gap="xs">
              <IconTarget size={16} />
              <Text fw={600} size="sm">Volume Target Progress</Text>
            </Group>
            <ActionIcon variant="subtle" size="sm">
              {showTargets ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
            </ActionIcon>
          </Group>
          
          <Collapse in={showTargets}>
            <div style={{ paddingTop: '16px' }}>
              {(() => {
                const volumeResult = calculateBlockVolume(block);
                const groupNameMap = new Map(groups.map(g => [g.id, g.name]));
                
                return volumeResult.targetsMet.map((target) => {
                  const groupName = groupNameMap.get(target.groupId) || target.groupId;
                  const statusColor = getTargetStatusColor(target.variance);
                  const statusText = getTargetStatusText(target.variance);
                  const statusIcon = target.variance < -2 ? <IconTrendingDown size={14} color={statusColor} /> :
                                   target.variance > 2 ? <IconTrendingUp size={14} color={statusColor} /> :
                                   <IconCheck size={14} color={statusColor} />;
                  
                  return (
                    <div key={target.groupId} style={{ marginBottom: '12px' }}>
                      <Group justify="space-between" mb="xs">
                        <Group gap="xs">
                          {statusIcon}
                          <Text size="sm" fw={500}>{groupName}</Text>
                        </Group>
                        <Group gap="xs">
                          <Text size="sm" c="dimmed">
                            {target.actual.toFixed(1)}% / {target.target.toFixed(1)}%
                          </Text>
                          <Badge size="sm" color={statusColor} variant="light">
                            {statusText}
                          </Badge>
                        </Group>
                      </Group>
                      <Progress 
                        value={Math.min(target.actual, 100)} 
                        size="sm" 
                        color={statusColor}
                        striped={target.variance > 2}
                      />
                    </div>
                  );
                });
              })()}
            </div>
          </Collapse>
        </Card>
      )}

      {/* Weeks Section */}
      <div>
        <Group justify="space-between" mb="md">
          <div>
            <Text fw={600} size="md">Weeks</Text>
            <Text size="sm" c="dimmed">
              Add training weeks to this block
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={addWeek}
            variant="light"
            size="sm"
          >
            Add Week
          </Button>
        </Group>

        {block.weeks.length === 0 ? (
          <Card padding="lg" withBorder style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}>
            <div style={{ textAlign: 'center' }}>
              <Text c="dimmed" mb="md">
                No weeks yet. Add your first week to this block.
              </Text>
              <Button
                leftSection={<IconPlus size={16} />}
                onClick={addWeek}
                size="sm"
              >
                Add First Week
              </Button>
            </div>
          </Card>
        ) : (
          <Stack gap="md">
            {block.weeks.map((week, index) => (
              <Card key={week.id} withBorder>
                <Group justify="space-between" p="sm">
                  <Group 
                    style={{ flex: 1, cursor: 'pointer' }}
                    onClick={() => {
                      setOpenWeeks(prev => 
                        prev.includes(week.id) 
                          ? prev.filter(id => id !== week.id)
                          : [...prev, week.id]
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
                      <Text fw={500}>{week.name || `Week ${index + 1}`}</Text>
                      <Group gap="xs">
                        <Badge size="sm" variant="light">
                          {week.days.length} Day{week.days.length !== 1 ? 's' : ''}
                        </Badge>
                        {week.groupTargetPercentages.length > 0 && (
                          <Badge size="sm" variant="light" color="orange">
                            Volume Targets
                          </Badge>
                        )}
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
                        copyWeek(week.id);
                      }}
                      title="Copy week"
                    >
                      <IconCopy size={14} />
                    </ActionIcon>
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete ${week.name || 'this week'}?`)) {
                          deleteWeek(week.id);
                        }
                      }}
                    >
                      <IconTrash size={14} />
                    </ActionIcon>
                  </Group>
                </Group>
                
                {openWeeks.includes(week.id) && (
                  <div style={{ 
                    paddingTop: '16px', 
                    borderTop: '1px solid var(--mantine-color-gray-3)',
                    marginTop: '8px'
                  }}>
                    <WeekBuilder
                      week={week}
                      weekIndex={index}
                      onChange={(updates) => updateWeek(week.id, updates)}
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