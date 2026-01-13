/**
 * Authentication Context
 * 
 * Implements lightweight token-based authentication
 * No third-party providers - simple username/password
 * Tokens are encrypted and stored securely
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { router } from 'expo-router';
import { getSecureItem, setSecureItem, removeSecureItem, STORAGE_KEYS } from '../utils/secureStorage';
import { User, UserRole, AuthToken } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// In-memory user database (in production, this would be on a secure backend)
// For demo purposes only - in real app, use secure backend API
const DEMO_USERS = {
  doctor: [
    { username: 'doctor1', password: 'secure123', role: 'doctor' as UserRole, id: 'doc-001' },
    { username: 'dr.smith', password: 'medical2024', role: 'doctor' as UserRole, id: 'doc-002' },
  ],
  patient: [
    { username: 'patient1', password: 'patient123', role: 'patient' as UserRole, id: 'pat-001' },
    { username: 'patient2', password: 'health456', role: 'patient' as UserRole, id: 'pat-002' },
  ],
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    checkAuthState();
  }, []);

  async function checkAuthState() {
    try {
      const tokenStr = await getSecureItem(STORAGE_KEYS.AUTH_TOKEN);
      const roleStr = await getSecureItem(STORAGE_KEYS.USER_ROLE);
      const userIdStr = await getSecureItem(STORAGE_KEYS.USER_ID);

      if (tokenStr && roleStr && userIdStr) {
        const token: AuthToken = JSON.parse(tokenStr);
        
        // Check if token is expired
        if (token.expiresAt > Date.now()) {
          setUser({
            id: token.userId,
            role: token.role,
            username: userIdStr, // Using stored username
          });
        } else {
          // Token expired, clear storage
          await logout();
        }
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
      await logout();
    } finally {
      setIsLoading(false);
    }
  }

  async function login(username: string, password: string, role: UserRole): Promise<boolean> {
    try {
      // In production, this would be an API call with TLS 1.3 + certificate pinning
      // For demo: simple in-memory check
      const userList = DEMO_USERS[role];
      const foundUser = userList.find(
        u => u.username === username && u.password === password
      );

      if (!foundUser) {
        return false;
      }

      // Generate token (in production, backend would issue this)
      const token: AuthToken = {
        token: generateToken(),
        role: foundUser.role,
        userId: foundUser.id,
        expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
      };

      // Store encrypted credentials
      await setSecureItem(STORAGE_KEYS.AUTH_TOKEN, JSON.stringify(token));
      await setSecureItem(STORAGE_KEYS.USER_ROLE, foundUser.role);
      await setSecureItem(STORAGE_KEYS.USER_ID, foundUser.username);

      setUser({
        id: foundUser.id,
        role: foundUser.role,
        username: foundUser.username,
      });

      // Navigate based on role
      if (foundUser.role === 'doctor') {
        router.replace('/(doctor)/dashboard');
      } else {
        router.replace('/(patient)/tracking');
      }

      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }

  async function logout() {
    try {
      setUser(null);
      await removeSecureItem(STORAGE_KEYS.AUTH_TOKEN);
      await removeSecureItem(STORAGE_KEYS.USER_ROLE);
      await removeSecureItem(STORAGE_KEYS.USER_ID);
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  function generateToken(): string {
    // Simple token generation (in production, use JWT from backend)
    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    return Array.from(randomBytes, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

