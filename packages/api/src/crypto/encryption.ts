/**
 * @fileoverview Client-side passphrase-based encryption utilities
 *
 * Provides AES-256-GCM helpers matching the server's `encrypt` / `decrypt` in
 * `apps/api/src/core/functions/auth/encryption.ts`.
 *
 * All crypto operations use the Web Crypto API for security.
 */
// ============================================
// Passphrase-based encryption (AES-256-GCM)
//
// Matches the server's `encrypt` / `decrypt` in
// `apps/api/src/core/functions/auth/encryption.ts`:
//
//   key    = SHA-256(passphrase)
//   payload = "v2:" + base64( iv[12] || tag[16] || ciphertext )
//
// These helpers are async because Web Crypto is async. Call sites must await.
// ============================================

const PASSPHRASE_PREFIX = 'v2:'
const GCM_IV_LENGTH = 12
const GCM_TAG_LENGTH = 16

async function derivePassphraseKey(passphrase: string): Promise<CryptoKey> {
  const keyBytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(String(passphrase))
  )

  return crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt'
  ])
}

export async function encrypt(text: string, key: string): Promise<string> {
  const cryptoKey = await derivePassphraseKey(key)

  const iv = crypto.getRandomValues(new Uint8Array(GCM_IV_LENGTH))

  const sealed = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, tagLength: GCM_TAG_LENGTH * 8 },
      cryptoKey,
      new TextEncoder().encode(text)
    )
  )

  // Web Crypto appends the tag to the ciphertext; the server expects
  // iv || tag || ciphertext.
  const ciphertext = sealed.slice(0, sealed.length - GCM_TAG_LENGTH)

  const tag = sealed.slice(sealed.length - GCM_TAG_LENGTH)

  const payload = new Uint8Array(iv.length + tag.length + ciphertext.length)

  payload.set(iv, 0)
  payload.set(tag, iv.length)
  payload.set(ciphertext, iv.length + tag.length)

  return PASSPHRASE_PREFIX + bytesToBase64(payload)
}

export async function decrypt(payload: string, key: string): Promise<string> {
  if (!payload.startsWith(PASSPHRASE_PREFIX)) {
    throw new Error('Unsupported encrypted value: expected a v2 payload')
  }

  const bytes = base64ToUint8Array(payload.slice(PASSPHRASE_PREFIX.length))

  const iv = new Uint8Array(bytes.subarray(0, GCM_IV_LENGTH))

  const tag = new Uint8Array(
    bytes.subarray(GCM_IV_LENGTH, GCM_IV_LENGTH + GCM_TAG_LENGTH)
  )

  const ciphertext = new Uint8Array(
    bytes.subarray(GCM_IV_LENGTH + GCM_TAG_LENGTH)
  )

  const sealed = new Uint8Array(ciphertext.length + tag.length)

  sealed.set(ciphertext, 0)
  sealed.set(tag, ciphertext.length)

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, tagLength: GCM_TAG_LENGTH * 8 },
    await derivePassphraseKey(key),
    sealed
  )

  return new TextDecoder().decode(decrypted)
}

/**
 * Helper: Convert bytes to base64 string.
 */
function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''

  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]!)
  }

  return btoa(binary)
}

/**
 * Helper: Convert base64 string to Uint8Array.
 */
function base64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64)

  const bytes = new Uint8Array(binary.length)

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }

  return bytes
}
