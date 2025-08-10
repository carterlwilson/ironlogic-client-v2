'use client';

import { useState } from 'react';
import { Stack, TextInput, Card, Group, Button, ActionIcon, Text, Badge } from '@mantine/core';
import { IconPlus, IconTrash, IconGripVertical, IconCopy } from '@tabler/icons-react';
import { BlockBuilder } from './BlockBuilder';
import type { Program, Block } from '@ironlogic/shared';
import { nanoid } from 'nanoid';

interface ProgramBuilderProps {
  program: Program;
  onChange: (program: Program) => void;
}

export function ProgramBuilder({ program, onChange }: ProgramBuilderProps) {
  const [openBlocks, setOpenBlocks] = useState<string[]>([]);

  const updateProgram = (updates: Partial<Program>) => {
    onChange({ ...program, ...updates });
  };

  const updateProgramName = (name: string) => {
    updateProgram({ name });
  };

  const addBlock = () => {
    const newBlock: Block = {
      id: nanoid(),
      name: `Block ${program.blocks.length + 1}`,
      weeks: [],
      groupTargetPercentages: [],
    };

    const updatedBlocks = [...program.blocks, newBlock];
    updateProgram({ blocks: updatedBlocks });
    
    // Auto-open the new block
    setOpenBlocks(prev => [...prev, newBlock.id]);
  };

  const updateBlock = (blockId: string, updates: Partial<Block>) => {
    const updatedBlocks = program.blocks.map(block =>
      block.id === blockId ? { ...block, ...updates } : block
    );
    updateProgram({ blocks: updatedBlocks });
  };

  const deleteBlock = (blockId: string) => {
    const updatedBlocks = program.blocks.filter(block => block.id !== blockId);
    updateProgram({ blocks: updatedBlocks });
    
    // Remove from open blocks
    setOpenBlocks(prev => prev.filter(id => id !== blockId));
  };

  const copyBlock = (blockId: string) => {
    const blockIndex = program.blocks.findIndex(block => block.id === blockId);
    const blockToCopy = program.blocks[blockIndex];
    if (!blockToCopy) return;
    
    const copiedBlock: Block = {
      ...blockToCopy,
      id: nanoid(), // New unique ID
      name: `Block ${program.blocks.length + 1}`, // Name based on final array length
      weeks: blockToCopy.weeks.map(week => ({
        ...week,
        id: nanoid(), // New unique ID for week
        days: week.days.map(day => ({
          ...day,
          id: nanoid(), // New unique ID for day
          activities: day.activities.map(activity => ({
            ...activity,
            id: nanoid() // New unique ID for activity
          }))
        }))
      })),
      // Copy volume target percentages
      groupTargetPercentages: blockToCopy.groupTargetPercentages.map(gtp => ({
        ...gtp
      }))
    };
    
    // Insert immediately after the original block
    const updatedBlocks = [
      ...program.blocks.slice(0, blockIndex + 1),
      copiedBlock,
      ...program.blocks.slice(blockIndex + 1)
    ];
    updateProgram({ blocks: updatedBlocks });
  };

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const currentIndex = program.blocks.findIndex(block => block.id === blockId);
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === program.blocks.length - 1)
    ) {
      return;
    }

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const updatedBlocks = [...program.blocks];
    [updatedBlocks[currentIndex], updatedBlocks[newIndex]] = [updatedBlocks[newIndex], updatedBlocks[currentIndex]];
    
    updateProgram({ blocks: updatedBlocks });
  };

  return (
    <Stack gap="lg">
      {/* Program Header */}
      <Card padding="lg" withBorder>
        <TextInput
          label="Program Name"
          value={program.name || ''}
          onChange={(event) => updateProgramName(event.currentTarget.value)}
          size="lg"
          styles={{
            input: {
              fontSize: '18px',
              fontWeight: 600,
            },
          }}
        />
      </Card>

      {/* Blocks Section */}
      <Card padding="lg" withBorder>
        <Group justify="space-between" mb="md">
          <div>
            <Text fw={600} size="lg">Blocks</Text>
            <Text size="sm" c="dimmed">
              Organize your program into training blocks
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={addBlock}
            variant="light"
          >
            Add Block
          </Button>
        </Group>

        {program.blocks.length === 0 ? (
          <Card padding="xl" withBorder style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}>
            <div style={{ textAlign: 'center' }}>
              <Text c="dimmed" mb="md">
                No blocks yet. Add your first block to get started.
              </Text>
              <Button
                leftSection={<IconPlus size={16} />}
                onClick={addBlock}
              >
                Add First Block
              </Button>
            </div>
          </Card>
        ) : (
          <Stack gap="md">
            {program.blocks.map((block, index) => (
              <Card key={block.id} withBorder>
                <Group justify="space-between" p="sm">
                  <Group 
                    style={{ flex: 1, cursor: 'pointer' }}
                    onClick={() => {
                      setOpenBlocks(prev => 
                        prev.includes(block.id) 
                          ? prev.filter(id => id !== block.id)
                          : [...prev, block.id]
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
                      <Text fw={500}>{block.name || `Block ${index + 1}`}</Text>
                      <Group gap="xs">
                        <Badge size="sm" variant="light">
                          {block.weeks.length} Week{block.weeks.length !== 1 ? 's' : ''}
                        </Badge>
                        {block.groupTargetPercentages.length > 0 && (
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
                        copyBlock(block.id);
                      }}
                      title="Copy block"
                    >
                      <IconCopy size={14} />
                    </ActionIcon>
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete ${block.name || 'this block'}?`)) {
                          deleteBlock(block.id);
                        }
                      }}
                    >
                      <IconTrash size={14} />
                    </ActionIcon>
                  </Group>
                </Group>
                
                {openBlocks.includes(block.id) && (
                  <div style={{ 
                    paddingTop: '16px', 
                    borderTop: '1px solid var(--mantine-color-gray-3)',
                    marginTop: '8px'
                  }}>
                    <BlockBuilder
                      block={block}
                      blockIndex={index}
                      onChange={(updates) => updateBlock(block.id, updates)}
                    />
                  </div>
                )}
              </Card>
            ))}
          </Stack>
        )}
      </Card>
    </Stack>
  );
}