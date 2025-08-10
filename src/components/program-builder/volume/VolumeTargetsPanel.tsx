'use client';

import { Card, Text, Stack, Progress, Badge, Group, Divider } from '@mantine/core';
import { IconTarget, IconTrendingUp, IconTrendingDown, IconCheck, IconAlertTriangle } from '@tabler/icons-react';
import { calculateProgramVolume, calculateBlockVolume, calculateWeekVolume, getTargetStatusColor, getTargetStatusText } from '@/lib/utils/volumeCalculations';
import { VolumeDistributionChart } from './VolumeDistributionChart';
import { useActivityGroups } from '@/lib/api/hooks';
import type { Program } from '@ironlogic/shared';

interface VolumeTargetsPanelProps {
  program: Program;
}

export function VolumeTargetsPanel({ program }: VolumeTargetsPanelProps) {
  // Add defensive check for program object
  if (!program || !program.blocks) {
    return (
      <Card padding="lg" withBorder h="fit-content" style={{ position: 'sticky', top: '20px' }}>
        <Stack gap="md">
          <div>
            <Text fw={600} size="lg">Volume Analysis</Text>
            <Text size="sm" c="dimmed">
              Loading program data...
            </Text>
          </div>
        </Stack>
      </Card>
    );
  }

  const { data: activityGroups = [] } = useActivityGroups();
  const groups = Array.isArray(activityGroups) ? activityGroups : [];

  const volumeData = calculateProgramVolume(program);

  return (
    <Card padding="lg" withBorder h="fit-content" style={{ position: 'sticky', top: '20px' }}>
      <Stack gap="md">
        <div>
          <Text fw={600} size="lg">Volume Targets</Text>
          <Text size="sm" c="dimmed">
            Target vs actual volume tracking
          </Text>
        </div>

        {/* Program Overview */}
        <Card padding="md" withBorder>
          <Group justify="space-between" mb="xs">
            <Text fw={500} size="sm">Program Total</Text>
            <Badge variant="light" color="blue">
              {volumeData.totalReps} reps
            </Badge>
          </Group>
        </Card>

        {/* Block-level Target Tracking */}
        {program.blocks.map((block, blockIndex) => {
          const blockVolume = calculateBlockVolume(block);
          const hasTargets = block.groupTargetPercentages && block.groupTargetPercentages.length > 0;

          if (!hasTargets) return null;

          return (
            <div key={block.id}>
              <Divider 
                label={`${block.name || `Block ${blockIndex + 1}`} Targets`} 
                labelPosition="center" 
              />
              
              <Stack gap="xs">
                {blockVolume.targetsMet.map((targetResult) => {
                  const group = groups.find(g => g.id === targetResult.groupId);
                  const groupName = group?.name || `Group ${targetResult.groupId.slice(-8)}`;
                  const statusColor = getTargetStatusColor(targetResult.variance);
                  const isOnTarget = Math.abs(targetResult.variance) <= 5;
                  const isOver = targetResult.variance > 5;
                  
                  return (
                    <Card key={targetResult.groupId} padding="sm" withBorder>
                      <Group justify="space-between" mb="xs">
                        <Group gap="xs">
                          {isOnTarget ? (
                            <IconCheck size={14} color="var(--mantine-color-green-6)" />
                          ) : isOver ? (
                            <IconTrendingUp size={14} color="var(--mantine-color-red-6)" />
                          ) : (
                            <IconTrendingDown size={14} color="var(--mantine-color-red-6)" />
                          )}
                          <Text size="sm" fw={500}>{groupName}</Text>
                        </Group>
                        <Badge size="sm" color={statusColor} variant="light">
                          {getTargetStatusText(targetResult.variance)}
                        </Badge>
                      </Group>

                      <Group justify="space-between" mb="xs">
                        <Text size="xs" c="dimmed">Target: {targetResult.target.toFixed(1)}%</Text>
                        <Text size="xs" c="dimmed">Actual: {targetResult.actual.toFixed(1)}%</Text>
                      </Group>

                      <Progress
                        value={Math.min(targetResult.actual, 100)}
                        size="sm"
                        color={statusColor}
                        style={{ marginBottom: '4px' }}
                      />
                      
                      <Text size="xs" c={statusColor === 'red' ? 'red' : 'dimmed'}>
                        {targetResult.variance > 0 ? '+' : ''}{targetResult.variance.toFixed(1)}% 
                        {isOnTarget ? ' (on target)' : isOver ? ' over target' : ' under target'}
                      </Text>
                    </Card>
                  );
                })}
              </Stack>
            </div>
          );
        })}

        {/* Week-level Target Tracking */}
        {program.blocks.map((block, blockIndex) => 
          block.weeks.map((week, weekIndex) => {
            const weekVolume = calculateWeekVolume(week);
            const hasTargets = week.groupTargetPercentages && week.groupTargetPercentages.length > 0;

            if (!hasTargets) return null;

            return (
              <div key={`${block.id}-${week.id}`}>
                <Divider 
                  label={`${week.name || `Week ${weekIndex + 1}`} Targets`} 
                  labelPosition="center" 
                />
                
                <Stack gap="xs">
                  {weekVolume.targetsMet.map((targetResult: { groupId: string; target: number; actual: number; met: boolean; variance: number }) => {
                    const group = groups.find(g => g.id === targetResult.groupId);
                    const groupName = group?.name || `Group ${targetResult.groupId.slice(-8)}`;
                    const statusColor = getTargetStatusColor(targetResult.variance);
                    const isOnTarget = Math.abs(targetResult.variance) <= 5;
                    const isOver = targetResult.variance > 5;
                    
                    return (
                      <Card key={targetResult.groupId} padding="sm" withBorder>
                        <Group justify="space-between" mb="xs">
                          <Group gap="xs">
                            {isOnTarget ? (
                              <IconCheck size={14} color="var(--mantine-color-green-6)" />
                            ) : isOver ? (
                              <IconTrendingUp size={14} color="var(--mantine-color-red-6)" />
                            ) : (
                              <IconTrendingDown size={14} color="var(--mantine-color-red-6)" />
                            )}
                            <Text size="sm" fw={500}>{groupName}</Text>
                          </Group>
                          <Badge size="sm" color={statusColor} variant="light">
                            {getTargetStatusText(targetResult.variance)}
                          </Badge>
                        </Group>

                        <Group justify="space-between" mb="xs">
                          <Text size="xs" c="dimmed">Target: {targetResult.target.toFixed(1)}%</Text>
                          <Text size="xs" c="dimmed">Actual: {targetResult.actual.toFixed(1)}%</Text>
                        </Group>

                        <Progress
                          value={Math.min(targetResult.actual, 100)}
                          size="sm"
                          color={statusColor}
                          style={{ marginBottom: '4px' }}
                        />
                        
                        <Text size="xs" c={statusColor === 'red' ? 'red' : 'dimmed'}>
                          {targetResult.variance > 0 ? '+' : ''}{targetResult.variance.toFixed(1)}% 
                          {isOnTarget ? ' (on target)' : isOver ? ' over target' : ' under target'}
                        </Text>
                      </Card>
                    );
                  })}
                </Stack>
              </div>
            );
          })
        )}

        {/* No targets state */}
        {program.blocks.every(block => 
          (!block.groupTargetPercentages || block.groupTargetPercentages.length === 0) &&
          block.weeks.every(week => !week.groupTargetPercentages || week.groupTargetPercentages.length === 0)
        ) && (
          <Card padding="md" withBorder style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}>
            <div style={{ textAlign: 'center' }}>
              <IconTarget size={24} color="var(--mantine-color-gray-4)" />
              <Text c="dimmed" size="sm" mt="xs">
                No volume targets set
              </Text>
              <Text size="xs" c="dimmed" mt="xs">
                Set targets in blocks or weeks to track volume distribution
              </Text>
            </div>
          </Card>
        )}

        {/* Real-time indicator */}
        <Card padding="sm" withBorder style={{ backgroundColor: 'var(--mantine-color-blue-0)' }}>
          <Group>
            <IconTarget size={16} color="var(--mantine-color-blue-6)" />
            <div>
              <Text size="sm" fw={500}>Real-time Tracking</Text>
              <Text size="xs" c="dimmed">
                Targets update as you add/modify activities
              </Text>
            </div>
          </Group>
        </Card>
      </Stack>
    </Card>
  );
}