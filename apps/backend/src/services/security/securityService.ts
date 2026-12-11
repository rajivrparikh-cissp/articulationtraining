import crypto from 'crypto';

function decodeMasterKey(rawKey: string | undefined): Buffer {
  if (!rawKey || !rawKey.trim()) {
    throw new Error(
      'ENCRYPTION_MASTER_KEY environment variable is required and must be a 32-byte hex (64 chars) or base64 key.'
    );
  }
  const trimmed = rawKey.trim();
  const isHex = /^[0-9a-fA-F]{64}$/.test(trimmed);
  const keyBuf = isHex ? Buffer.from(trimmed, 'hex') : Buffer.from(trimmed, 'base64');

  if (keyBuf.length !== 32) {
    throw new Error(
      `ENCRYPTION_MASTER_KEY must decode to exactly 32 bytes (AES-256); received ${keyBuf.length} bytes.`
    );
  }
  return keyBuf;
}

export class SecurityService {
  private readonly algorithm = 'aes-256-gcm';
  private key: Buffer | null = null;

  private getKey(): Buffer {
    if (!this.key) {
      this.key = decodeMasterKey(process.env.ENCRYPTION_MASTER_KEY);
    }
    return this.key;
  }

  /**
   * Encrypts raw audio buffer before persistence in Cloud Storage.
   * Pass `aad` (e.g., `${userId}:${sessionId}`) to cryptographically bind ciphertext to its owner/session.
   */
  public encryptAudioBuffer(
    audioBuffer: Buffer,
    aad?: string
  ): { encryptedData: Buffer; iv: Buffer; authTag: Buffer } {
    const iv = crypto.randomBytes(12); // Standard 96-bit IV for GCM
    const cipher = crypto.createCipheriv(this.algorithm, this.getKey(), iv);
    if (aad) {
      cipher.setAAD(Buffer.from(aad, 'utf8'));
    }

    const encryptedData = Buffer.concat([cipher.update(audioBuffer), cipher.final()]);
    const authTag = cipher.getAuthTag();

    return { encryptedData, iv, authTag };
  }

  /**
   * Decrypts audio buffer for authorized playback.
   * Must provide the exact same `aad` used during encryption.
   */
  public decryptAudioBuffer(
    encryptedData: Buffer,
    iv: Buffer,
    authTag: Buffer,
    aad?: string
  ): Buffer {
    const decipher = crypto.createDecipheriv(this.algorithm, this.getKey(), iv);
    if (aad) {
      decipher.setAAD(Buffer.from(aad, 'utf8'));
    }
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(encryptedData), decipher.final()]);
  }
}

export const securityService = new SecurityService();
