import * as ExpoCrypto from 'expo-crypto';

/**
 * React Native has no WebCrypto. Without these two functions supabase-js
 * falls back to a Math.random() PKCE verifier and a "plain" challenge.
 * Provide the minimum it needs (getRandomValues + SHA-256 digest) from
 * expo-crypto so sign-in links use a secure S256 challenge.
 */
type MinimalCrypto = {
  getRandomValues?: typeof ExpoCrypto.getRandomValues;
  subtle?: { digest: (algorithm: string, data: BufferSource) => Promise<ArrayBuffer> };
};

const g = globalThis as { crypto?: MinimalCrypto };
const c: MinimalCrypto = g.crypto ?? {};

if (typeof c.getRandomValues !== 'function') {
  c.getRandomValues = ExpoCrypto.getRandomValues;
}
if (!c.subtle) {
  c.subtle = {
    digest: (algorithm, data) => {
      if (algorithm !== 'SHA-256') {
        return Promise.reject(new Error(`Unsupported digest: ${algorithm}`));
      }
      return ExpoCrypto.digest(ExpoCrypto.CryptoDigestAlgorithm.SHA256, data);
    },
  };
}
if (!g.crypto) g.crypto = c;
