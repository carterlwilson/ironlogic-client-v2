"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button, TextInput, PasswordInput, Card, Title, Text, Alert, Stack, Box } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await login({ email, password });

      if (result.success) {
        router.push("/dashboard");
      } else {
        setError(result.message || "Login failed. Please try again.");
      }
    } catch (err: unknown) {
      console.error("Login error:", err);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card shadow="sm" padding="xl" radius="md" withBorder>
      <Stack gap="lg">
        <Box ta="center">
          <Title order={1} size="h2" fw={700} c="gray.8">
            IronLogic
          </Title>
          <Text c="gray.6" size="sm" mt="xs">
            Sign in to your account
          </Text>
        </Box>

        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            {error && (
              <Alert 
                icon={<IconAlertCircle size="1rem" />} 
                title="Error" 
                color="red"
                variant="light"
              >
                {error}
              </Alert>
            )}

            <TextInput
              label="Email"
              placeholder="Enter your email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              size="md"
            />

            <PasswordInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              size="md"
            />

            <Button 
              type="submit" 
              loading={loading}
              size="md"
              fullWidth
              mt="sm"
            >
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </Stack>
        </form>
      </Stack>
    </Card>
  );
}