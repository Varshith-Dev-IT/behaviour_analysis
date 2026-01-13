/**
 * Global type declarations
 * 
 * Web Crypto API is available in modern React Native (Expo SDK 51+)
 * These declarations ensure TypeScript recognizes the crypto global
 */

declare global {
  const crypto: {
    subtle: SubtleCrypto;
    getRandomValues<T extends ArrayBufferView | null>(array: T): T;
  };
}

export {};

