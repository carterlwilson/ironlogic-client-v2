'use client';

import { RingProgress, Text, Group, Stack } from '@mantine/core';

interface VolumeData {
  activityGroupId: string;
  groupName?: string;
  totalReps: number;
  percentage: number;
}

interface VolumeDistributionChartProps {
  groupVolumes: VolumeData[];
}

export function VolumeDistributionChart({ groupVolumes }: VolumeDistributionChartProps) {
  if (groupVolumes.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <Text c="dimmed" size="sm">
          No volume data to display
        </Text>
      </div>
    );
  }

  // Generate colors for each group
  const colors = ['blue', 'green', 'orange', 'red', 'violet', 'yellow', 'teal', 'pink'];
  
  // Prepare data for RingProgress
  const ringData = groupVolumes.map((group, index) => ({
    value: group.percentage,
    color: colors[index % colors.length],
    tooltip: `Group ${group.activityGroupId.slice(-8)}: ${group.percentage.toFixed(1)}%`,
  }));

  // Get total percentage (should be 100, but might be less if there are activities without groups)
  const totalPercentage = groupVolumes.reduce((sum, group) => sum + group.percentage, 0);

  return (
    <Stack gap="md" align="center">
      <RingProgress
        size={120}
        thickness={12}
        sections={ringData}
        label={
          <div style={{ textAlign: 'center' }}>
            <Text size="xs" c="dimmed">Total</Text>
            <Text fw={700} size="sm">
              {totalPercentage.toFixed(0)}%
            </Text>
          </div>
        }
      />
      
      {/* Legend */}
      <Stack gap="xs" style={{ width: '100%' }}>
        {groupVolumes.map((group, index) => (
          <Group key={group.activityGroupId} justify="space-between" gap="xs">
            <Group gap="xs">
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: `var(--mantine-color-${colors[index % colors.length]}-6)`,
                }}
              />
              <Text size="xs" style={{ flex: 1 }}>
                Group {group.activityGroupId.slice(-8)}
              </Text>
            </Group>
            <Text size="xs" c="dimmed" fw={500}>
              {group.percentage.toFixed(1)}%
            </Text>
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}