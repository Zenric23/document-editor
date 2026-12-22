
import { useState } from 'react';
import {
  Button,
  Card,
  Container,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { api } from '../lib/api';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('owner@example.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);

    try {
      const { data } = await api.post('/auth/demo-login', {
        email,
        password,
      });

      onLogin(data.user);
    } catch (error) {
      notifications.show({
        title: 'Login failed',
        message: error.response?.data?.message || 'Unable to log in.',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container size={420} py={100}>
      <Card withBorder shadow="sm" radius="md" p="xl">
        <Stack gap="lg">
          <div>
            <Title order={2}>Welcome back</Title>
            <Text c="dimmed" size="sm" mt={5}>
              Sign in to access your documents.
            </Text>
          </div>

          <form onSubmit={handleSubmit}>
            <Stack>
              <TextInput
                label="Email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.currentTarget.value)}
                required
              />

              <PasswordInput
                label="Password"
                value={password}
                onChange={(event) => setPassword(event.currentTarget.value)}
                required
              />

              <Button type="submit" loading={loading} fullWidth>
                Sign in
              </Button>
            </Stack>
          </form>

          <Text size="xs" c="dimmed">
            Demo account: owner@example.com
          </Text>
        </Stack>
      </Card>
    </Container>
  );
}
