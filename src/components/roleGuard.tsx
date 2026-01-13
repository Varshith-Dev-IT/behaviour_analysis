/**
 * Role Guard Component
 * 
 * Enforces role-based access control
 * Prevents unauthorized access to role-specific screens
 */

import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuth } from '../context/authContext';
import { UserRole } from '../types';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
}

export function RoleGuard({ children, allowedRoles, redirectTo }: RoleGuardProps) {
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace('/(auth)/login');
      } else if (user && !allowedRoles.includes(user.role)) {
        // User is authenticated but doesn't have required role
        if (user.role === 'doctor') {
          router.replace('/(doctor)/dashboard');
        } else {
          router.replace('/(patient)/tracking');
        }
      }
    }
  }, [user, isLoading, isAuthenticated, allowedRoles]);

  if (isLoading) {
    return null; // Or a loading spinner
  }

  if (!isAuthenticated || (user && !allowedRoles.includes(user.role))) {
    return null;
  }

  return <>{children}</>;
}

