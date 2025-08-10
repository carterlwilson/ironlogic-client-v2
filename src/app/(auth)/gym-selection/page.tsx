"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, Title, Text, Stack, LoadingOverlay } from "@mantine/core";
import { useAuth } from "@/contexts/AuthContext";

export default function GymSelectionPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // Admin users don't need gym selection, redirect to dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/dashboard");
    } else if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return <LoadingOverlay visible />;
  }

  return (
    <Card shadow="sm" padding="xl" radius="md" withBorder>
      <Stack gap="md" ta="center">
        <Title order={2} c="gray.8">
          Redirecting...
        </Title>
        <Text c="gray.6">
          Admin users don't need gym selection. Redirecting to dashboard.
        </Text>
      </Stack>
    </Card>
  );
}