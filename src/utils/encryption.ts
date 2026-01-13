/**
 * AES-256 Encryption Utilities
 * 
 * Security Notes:
 * - Uses Web Crypto API for AES-GCM encryption
 * - Each encryption operation uses a unique IV (Initialization Vector)
 * - Keys are stored securely using expo-secure-store
 * - Implements authenticated encryption (prevents tampering)
 */

import * as SecureStore from 'expo-secure-store';

const ALGORITHM = 'AES-GCM';
const KEY_LENGTH = 256;
const IV_LENGTH = 12; // 96 bits for GCM
const TAG_LENGTH = 128; // Authentication tag length

/**
 * Generates a cryptographically secure encryption key
 * Keys are stored in expo-secure-store (uses iOS Keychain/Android Keystore)
 */
export async function generateEncryptionKey(): Promise<string> {
  try {
    // Check if key already exists
    const existingKey = await SecureStore.getItemAsync('encryption_key');
    if (existingKey) {
      return existingKey;
    }

    // Generate new key using Web Crypto API
    const key = await crypto.subtle.generateKey(
      {
        name: ALGORITHM,
        length: KEY_LENGTH,
      },
      true, // extractable
      ['encrypt', 'decrypt']
    );

    // Export key as raw bytes and convert to base64 for storage
    const exportedKey = await crypto.subtle.exportKey('raw', key);
    const keyBase64 = btoa(String.fromCharCode(...new Uint8Array(exportedKey)));
    
    // Store in secure storage
    await SecureStore.setItemAsync('encryption_key', keyBase64);
    
    return keyBase64;
  } catch (error) {
    console.error('Error generating encryption key:', error);
    throw new Error('Failed to generate encryption key');
  }
}

/**
 * Retrieves the encryption key from secure storage
 */
async function getEncryptionKey(): Promise<CryptoKey> {
  const keyBase64 = await generateEncryptionKey();
  const keyBuffer = Uint8Array.from(atob(keyBase64), c => c.charCodeAt(0));
  
  return crypto.subtle.importKey(
    'raw',
    keyBuffer,
    {
      name: ALGORITHM,
      length: KEY_LENGTH,
    },
    false, // not extractable
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts data using AES-256-GCM
 * Returns base64-encoded string containing IV + ciphertext + tag
 */
export async function encryptData(plaintext: string): Promise<string> {
  try {
    const key = await getEncryptionKey();
    
    // Generate random IV for each encryption (prevents pattern analysis)
    const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
    
    // Convert plaintext to ArrayBuffer
    const plaintextBuffer = new TextEncoder().encode(plaintext);
    
    // Encrypt
    const encryptedBuffer = await crypto.subtle.encrypt(
      {
        name: ALGORITHM,
        iv: iv,
        tagLength: TAG_LENGTH,
      },
      key,
      plaintextBuffer
    );

    // Combine IV + ciphertext + tag for storage
    const combined = new Uint8Array(IV_LENGTH + encryptedBuffer.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(encryptedBuffer), IV_LENGTH);
    
    // Convert to base64 for storage
    return btoa(String.fromCharCode(...combined));
  } catch (error) {
    console.error('Error encrypting data:', error);
    throw new Error('Encryption failed');
  }
}

/**
 * Decrypts data encrypted with encryptData
 */
export async function decryptData(encryptedBase64: string): Promise<string> {
  try {
    const key = await getEncryptionKey();
    
    // Decode from base64
    const combined = Uint8Array.from(
      atob(encryptedBase64),
      c => c.charCodeAt(0)
    );
    
    // Extract IV and ciphertext
    const iv = combined.slice(0, IV_LENGTH);
    const ciphertext = combined.slice(IV_LENGTH);
    
    // Decrypt
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: ALGORITHM,
        iv: iv,
        tagLength: TAG_LENGTH,
      },
      key,
      ciphertext
    );
    
    // Convert back to string
    return new TextDecoder().decode(decryptedBuffer);
  } catch (error) {
    console.error('Error decrypting data:', error);
    throw new Error('Decryption failed');
  }
}

