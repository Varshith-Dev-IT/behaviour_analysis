import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/src/context/authContext';
import { cleanupExpiredData } from '@/src/services/dataManager';

export default function Index() {
  const { isAuthenticated, user, isLoading } = useAuth();

  useEffect(() => {
    // Clean up expired data on app start
    cleanupExpiredData();

    if (!isLoading) {
      if (isAuthenticated && user) {
        // Redirect to appropriate dashboard
        if (user.role === 'doctor') {
          router.replace('/(doctor)/dashboard');
        } else {
          router.replace('/(patient)/tracking');
        }
      } else {
        router.replace('/(auth)/login');
      }
    }
  }, [isAuthenticated, user, isLoading]);

  return null;
}

