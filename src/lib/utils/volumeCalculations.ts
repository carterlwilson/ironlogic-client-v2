import type { Program, Block, Week, Day, Activity, GroupPercentage } from '@ironlogic/shared';

interface VolumeData {
  activityGroupId: string;
  groupName?: string;
  totalReps: number;
  percentage: number;
}

interface VolumeCalculationResult {
  totalReps: number;
  groupVolumes: VolumeData[];
  targetsMet: {
    groupId: string;
    target: number;
    actual: number;
    met: boolean;
    variance: number; // percentage difference from target
  }[];
}

/**
 * Calculate rep volume for activities within a specific timeframe
 */
export function calculateRepVolume(activities: Activity[]): { [groupId: string]: number } {
  const groupVolumes: { [groupId: string]: number } = {};

  activities.forEach(activity => {
    // Only calculate reps for activities that have both sets and repetitions defined
    if (activity && 
        typeof activity.sets === 'number' && activity.sets > 0 &&
        typeof activity.repetitions === 'number' && activity.repetitions > 0 &&
        activity.activityGroupId) {
      const reps = activity.sets * activity.repetitions;
      if (groupVolumes[activity.activityGroupId]) {
        groupVolumes[activity.activityGroupId] += reps;
      } else {
        groupVolumes[activity.activityGroupId] = reps;
      }
    }
  });

  return groupVolumes;
}

/**
 * Calculate volume distribution for a week
 */
export function calculateWeekVolume(week: Week): VolumeCalculationResult {
  // Collect all activities from all days in the week
  const allActivities = (week.days || []).flatMap(day => (day.activities || []));
  
  // Calculate rep volumes by group
  const groupVolumes = calculateRepVolume(allActivities);
  const totalReps = Object.values(groupVolumes).reduce((sum, reps) => sum + reps, 0);

  // Create volume data with percentages
  const volumeData: VolumeData[] = Object.entries(groupVolumes).map(([groupId, reps]) => ({
    activityGroupId: groupId,
    totalReps: reps,
    percentage: totalReps > 0 ? (reps / totalReps) * 100 : 0,
  }));

  // Check targets
  const targetsMet = (week.groupTargetPercentages || []).map(target => {
    const actualVolume = volumeData.find(v => v.activityGroupId === target.groupId);
    const actualPercentage = actualVolume ? actualVolume.percentage : 0;
    const variance = actualPercentage - target.percentage;
    
    return {
      groupId: target.groupId,
      target: target.percentage,
      actual: actualPercentage,
      met: Math.abs(variance) <= 5, // Within 5% is considered "met"
      variance,
    };
  });

  return {
    totalReps,
    groupVolumes: volumeData,
    targetsMet,
  };
}

/**
 * Calculate volume distribution for a block
 */
export function calculateBlockVolume(block: Block): VolumeCalculationResult {
  // Collect all activities from all weeks/days in the block
  const allActivities = (block.weeks || []).flatMap(week => 
    (week.days || []).flatMap(day => (day.activities || []))
  );
  
  // Calculate rep volumes by group
  const groupVolumes = calculateRepVolume(allActivities);
  const totalReps = Object.values(groupVolumes).reduce((sum, reps) => sum + reps, 0);

  // Create volume data with percentages
  const volumeData: VolumeData[] = Object.entries(groupVolumes).map(([groupId, reps]) => ({
    activityGroupId: groupId,
    totalReps: reps,
    percentage: totalReps > 0 ? (reps / totalReps) * 100 : 0,
  }));

  // Check targets
  const targetsMet = (block.groupTargetPercentages || []).map(target => {
    const actualVolume = volumeData.find(v => v.activityGroupId === target.groupId);
    const actualPercentage = actualVolume ? actualVolume.percentage : 0;
    const variance = actualPercentage - target.percentage;
    
    return {
      groupId: target.groupId,
      target: target.percentage,
      actual: actualPercentage,
      met: Math.abs(variance) <= 5, // Within 5% is considered "met"
      variance,
    };
  });

  return {
    totalReps,
    groupVolumes: volumeData,
    targetsMet,
  };
}

/**
 * Calculate volume distribution for entire program
 */
export function calculateProgramVolume(program: Program): VolumeCalculationResult {
  // Collect all activities from all blocks/weeks/days in the program
  const allActivities = (program.blocks || []).flatMap(block =>
    (block.weeks || []).flatMap(week => 
      (week.days || []).flatMap(day => (day.activities || []))
    )
  );
  
  // Calculate rep volumes by group
  const groupVolumes = calculateRepVolume(allActivities);
  const totalReps = Object.values(groupVolumes).reduce((sum, reps) => sum + reps, 0);

  // Create volume data with percentages
  const volumeData: VolumeData[] = Object.entries(groupVolumes).map(([groupId, reps]) => ({
    activityGroupId: groupId,
    totalReps: reps,
    percentage: totalReps > 0 ? (reps / totalReps) * 100 : 0,
  }));

  return {
    totalReps,
    groupVolumes: volumeData,
    targetsMet: [], // No program-level targets for now
  };
}

/**
 * Get status color based on target variance
 */
export function getTargetStatusColor(variance: number): string {
  if (Math.abs(variance) <= 5) return 'green';
  if (Math.abs(variance) <= 15) return 'yellow';
  return 'red';
}

/**
 * Get status text based on target variance
 */
export function getTargetStatusText(variance: number): string {
  if (Math.abs(variance) <= 5) return 'On Target';
  if (variance > 0) return 'Over Target';
  return 'Under Target';
}