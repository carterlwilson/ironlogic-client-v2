'use client';

import { useParams, useRouter } from 'next/navigation';
import { Container, Title, Button, Group, Loader, Alert, Breadcrumbs, Anchor } from '@mantine/core';
import { IconArrowLeft, IconDeviceFloppy } from '@tabler/icons-react';
import { useProgram, useCreateProgram, useUpdateProgram } from '@/lib/hooks/usePrograms';
import { useAuth } from '@/contexts/AuthContext';
import { ProgramBuilder } from '@/components/program-builder/ProgramBuilder';
import { useState, useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import type { Program } from '@ironlogic/shared';

export default function ProgramBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [localProgram, setLocalProgram] = useState<Program | null>(null);

  const programId = params.programId as string;
  const isNewProgram = programId === 'new';
  const gymId = user?.gymMemberships?.[0]?.gym?.id;

  const { data: program, isLoading, error } = useProgram(
    gymId || '', 
    programId
  );

  const createMutation = useCreateProgram();
  const updateMutation = useUpdateProgram();

  // Convert server data (3 arrays) to client data (1 array)
  const convertServerToClientData = (program: any): Program => {
    const { _id: programId, ...cleanProgram } = program;
    return {
      ...cleanProgram,
      blocks: (program.blocks || []).map((block: any) => {
        const { _id: blockId, ...cleanBlock } = block;
        return {
          ...cleanBlock,
          groupTargetPercentages: (block.groupTargetPercentages || []).map((gtp: any) => {
            const { _id: gtpId, ...cleanGtp } = gtp;
            return cleanGtp;
          }),
          weeks: (block.weeks || []).map((week: any) => {
            const { _id: weekId, ...cleanWeek } = week;
            return {
              ...cleanWeek,
              groupTargetPercentages: (week.groupTargetPercentages || []).map((gtp: any) => {
                const { _id: gtpId, ...cleanGtp } = gtp;
                return cleanGtp;
              }),
              days: (week.days || []).map((day: any) => {
                // Convert three arrays from server to single activities array for client
                const activities = [
                  ...(day.primaryLiftActivities || []).map((a: any) => ({ ...a, type: 'PrimaryLift' })),
                  ...(day.accessoryLiftActivities || []).map((a: any) => ({ ...a, type: 'AccessoryLift' })),
                  ...(day.otherActivities || []).map((a: any) => ({ ...a, type: 'Other' }))
                ].map((activity: any) => {
                  const { _id: activityId, ...cleanActivity } = activity;
                  return cleanActivity;
                });
                
                // Remove old arrays and MongoDB _id
                const { primaryLiftActivities, accessoryLiftActivities, otherActivities, _id: dayId, ...cleanDay } = day;
                return {
                  ...cleanDay,
                  activities
                };
              })
            };
          })
        };
      })
    };
  };

  // Convert client data (1 array) to server data (3 arrays)
  const convertClientToServerData = (program: any): any => {
    const { _id: programId, ...cleanProgram } = program;
    return {
      ...cleanProgram,
      blocks: (program.blocks || []).map((block: any) => {
        const { _id: blockId, ...cleanBlock } = block;
        return {
          ...cleanBlock,
          groupTargetPercentages: (block.groupTargetPercentages || []).map((gtp: any) => {
            const { _id: gtpId, ...cleanGtp } = gtp;
            return cleanGtp;
          }),
          weeks: (block.weeks || []).map((week: any) => {
            const { _id: weekId, ...cleanWeek } = week;
            return {
              ...cleanWeek,
              groupTargetPercentages: (week.groupTargetPercentages || []).map((gtp: any) => {
                const { _id: gtpId, ...cleanGtp } = gtp;
                return cleanGtp;
              }),
              days: (week.days || []).map((day: any) => {
                // Transform single activities array to three separate arrays for server
                const activities = day.activities || [];
                const primaryLiftActivities = activities.filter((a: any) => a.type === 'PrimaryLift').map((a: any) => {
                  const { _id, type, ...clean } = a;
                  return clean;
                });
                const accessoryLiftActivities = activities.filter((a: any) => a.type === 'AccessoryLift').map((a: any) => {
                  const { _id, type, ...clean } = a;
                  return clean;
                });
                const otherActivities = activities.filter((a: any) => a.type === 'Other').map((a: any) => {
                  const { _id, type, ...clean } = a;
                  return clean;
                });
                
                // Remove client activities array and MongoDB _id, return server structure
                const { _id: dayId, activities: clientActivities, ...cleanDay } = day;
                return {
                  ...cleanDay,
                  primaryLiftActivities,
                  accessoryLiftActivities,
                  otherActivities
                };
              })
            };
          })
        };
      })
    };
  };

  // Initialize local program state
  useEffect(() => {
    if (isNewProgram) {
      setLocalProgram({
        id: 'new',
        name: 'New Program',
        isTemplate: true,
        gymId: gymId || '',
        createdBy: user?.id || '',
        blocks: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } else if (program) {
      setLocalProgram(convertServerToClientData(program));
    }
  }, [isNewProgram, program, gymId, user?.id]);

  const handleSave = async () => {
    if (!localProgram || !gymId) return;

    // Convert client data to server format before saving
    const serverProgram = convertClientToServerData(localProgram);

    // Debug: Log what we're trying to save
    console.log('Saving program data:', JSON.stringify(serverProgram, null, 2));

    try {
      if (isNewProgram) {
        const result = await createMutation.mutateAsync({
          gymId,
          programData: serverProgram,
        });
        
        notifications.show({
          title: 'Success',
          message: 'Program created successfully',
          color: 'green',
        });

        // Navigate to the created program
        router.replace(`/programs/builder/${(result as any).id}`);
      } else {
        await updateMutation.mutateAsync({
          gymId,
          programId: localProgram.id,
          programData: serverProgram,
        });
        
        notifications.show({
          title: 'Success',
          message: 'Program saved successfully',
          color: 'green',
        });
      }

      setHasUnsavedChanges(false);
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to save program',
        color: 'red',
      });
    }
  };

  const handleProgramChange = (updatedProgram: Program) => {
    setLocalProgram(updatedProgram);
    setHasUnsavedChanges(true);
  };

  const handleBack = () => {
    if (hasUnsavedChanges) {
      if (window.confirm('You have unsaved changes. Are you sure you want to leave?')) {
        router.push('/programs');
      }
    } else {
      router.push('/programs');
    }
  };

  if (!gymId) {
    return (
      <Container size="lg" py="xl">
        <Alert color="yellow">
          Please select a gym to build programs.
        </Alert>
      </Container>
    );
  }

  if (!isNewProgram && isLoading) {
    return (
      <Container size="lg" py="xl">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <Loader size="lg" />
        </div>
      </Container>
    );
  }

  if (!isNewProgram && error) {
    return (
      <Container size="lg" py="xl">
        <Alert color="red">
          Error loading program. Please try again.
        </Alert>
      </Container>
    );
  }

  if (!localProgram) {
    return (
      <Container size="lg" py="xl">
        <Alert color="red">
          Program not found.
        </Alert>
      </Container>
    );
  }

  return (
    <Container size="xl" py="md">
      <Group justify="space-between" mb="lg">
        <div>
          <Breadcrumbs mb="xs">
            <Anchor onClick={handleBack} style={{ cursor: 'pointer' }}>
              Programs
            </Anchor>
            <span>Builder</span>
            <span>{localProgram.name}</span>
          </Breadcrumbs>
          
          <Group>
            <Button
              variant="subtle"
              leftSection={<IconArrowLeft size={16} />}
              onClick={handleBack}
            >
              Back to Programs
            </Button>
            <Title order={2}>{localProgram.name}</Title>
          </Group>
        </div>

        <Group>
          {hasUnsavedChanges && (
            <span style={{ color: 'orange', fontSize: '14px' }}>
              Unsaved changes
            </span>
          )}
          <Button
            leftSection={<IconDeviceFloppy size={16} />}
            onClick={handleSave}
            loading={createMutation.isPending || updateMutation.isPending}
            disabled={!hasUnsavedChanges}
          >
            Save Program
          </Button>
        </Group>
      </Group>

      <ProgramBuilder
        program={localProgram}
        onChange={handleProgramChange}
      />
    </Container>
  );
}