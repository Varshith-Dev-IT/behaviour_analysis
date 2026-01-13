import { Stack } from 'expo-router';
import { RoleGuard } from '@/src/components/roleGuard';

export default function PatientLayout() {
  return (
    <RoleGuard allowedRoles={['patient']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="tracking" />
      </Stack>
    </RoleGuard>
  );
}

