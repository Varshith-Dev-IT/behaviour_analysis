/**
 * Secure Storage Utilities
 * 
 * Wraps expo-secure-store with encryption layer
 * All data is encrypted before storage (defense in depth)
 */

import * as SecureStore from 'expo-secure-store';
import { encryptData, decryptData } from './encryption';

const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_ROLE: 'user_role',
  USER_ID: 'user_id',
  PATIENT_DATA: 'patient_data',
  TRACKING_START_TIME: 'tracking_start_time',
  GRID_DATA: 'grid_data',
  EXPIRY_TIMESTAMP: 'expiry_timestamp',
} as const;

/**
 * Stores encrypted data in secure storage
 */
export async function setSecureItem(key: string, value: string): Promise<void> {
  try {
    const encrypted = await encryptData(value);
    await SecureStore.setItemAsync(key, encrypted);
  } catch (error) {
    console.error(`Error setting secure item ${key}:`, error);
    throw error;
  }
}

/**
 * Retrieves and decrypts data from secure storage
 */
export async function getSecureItem(key: string): Promise<string | null> {
  try {
    const encrypted = await SecureStore.getItemAsync(key);
    if (!encrypted) return null;
    
    return await decryptData(encrypted);
  } catch (error) {
    console.error(`Error getting secure item ${key}:`, error);
    return null;
  }
}

/**
 * Removes an item from secure storage
 */
export async function removeSecureItem(key: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error(`Error removing secure item ${key}:`, error);
  }
}

/**
 * Clears all secure storage (used for logout)
 */
export async function clearSecureStorage(): Promise<void> {
  try {
    // Note: We don't clear encryption_key as it's needed for future sessions
    const keys = Object.values(STORAGE_KEYS);
    await Promise.all(keys.map(key => removeSecureItem(key)));
  } catch (error) {
    console.error('Error clearing secure storage:', error);
  }
}

export { STORAGE_KEYS };

