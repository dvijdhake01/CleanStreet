import crypto from 'crypto';
import path from 'path';

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

export function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  return EPHEMERAL_FALLBACK_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function verifyPlaintextConstantTime(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function hashSessionToken(token: string): string {
  return crypto.createHmac('sha256', getSessionSecret()).update(token).digest('hex');
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Signed stateless math CAPTCHA challenge
export interface CaptchaChallenge {
  question: string;
  token: string;
}

export function generateCaptchaChallenge(): CaptchaChallenge {
  const a = crypto.randomInt(2, 12);
  const b = crypto.randomInt(1, 10);
  const answer = a + b;
  const expiresAt = Date.now() + 10 * 60 * 1000;
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${answer}.${expiresAt}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('hex');
  const token = Buffer.from(`${expiresAt}.${nonce}.${sig}`).toString('base64url');
  return {
    question: `${a} + ${b}`,
    token,
  };
}

export function verifyCaptchaAnswer(token: string, rawAnswer: string): boolean {
  if (!token || !rawAnswer) return false;
  const numericAnswer = Number.parseInt(rawAnswer.trim(), 10);
  if (Number.isNaN(numericAnswer)) return false;

  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const parts = decoded.split('.');
    if (parts.length !== 3) return false;
    const [expiresStr, nonce, providedSig] = parts;
    const expiresAt = Number.parseInt(expiresStr, 10);
    if (!expiresAt || Date.now() > expiresAt) return false;

    const payload = `${numericAnswer}.${expiresStr}.${nonce}`;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(payload)
      .digest('hex');

    const a = Buffer.from(providedSig, 'hex');
    const b = Buffer.from(expectedSig, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

// Sliding window in-memory rate limiter
export class SlidingRateLimiter {
  private hits = new Map<string, number[]>();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(windowMs: number, maxRequests: number) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  check(key: string): { allowed: boolean; retryAfterSec: number } {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const existing = (this.hits.get(key) ?? []).filter((t) => t > cutoff);

    if (existing.length >= this.maxRequests) {
      const oldest = existing[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.hits.set(key, existing);
      return { allowed: false, retryAfterSec };
    }

    existing.push(now);
    this.hits.set(key, existing);

    if (this.hits.size > 5000) {
      for (const [k, timestamps] of this.hits.entries()) {
        if (timestamps.every((t) => t <= cutoff)) {
          this.hits.delete(k);
        }
      }
    }

    return { allowed: true, retryAfterSec: 0 };
  }
}

export interface DetectedImage {
  mime: 'image/jpeg' | 'image/png' | 'image/webp';
  ext: 'jpg' | 'png' | 'webp';
}

export function detectImageFormat(buffer: Buffer): DetectedImage | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }

  return null;
}

// Pure-TypeScript metadata stripper (removes EXIF, XMP, IPTC, GPS, and text comments)
export function stripImageMetadata(buffer: Buffer, mime: DetectedImage['mime']): Buffer {
  if (mime === 'image/jpeg') {
    return stripJpegMetadata(buffer);
  }
  if (mime === 'image/png') {
    return stripPngMetadata(buffer);
  }
  return buffer;
}

function stripJpegMetadata(buf: Buffer): Buffer {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return buf;

  const chunks: Buffer[] = [buf.subarray(0, 2)];
  let offset = 2;

  while (offset < buf.length) {
    if (buf[offset] !== 0xff) {
      chunks.push(buf.subarray(offset));
      break;
    }

    // Skip padding 0xFF bytes
    while (offset < buf.length && buf[offset] === 0xff) {
      offset++;
    }
    if (offset >= buf.length) break;

    const marker = buf[offset];
    offset++;

    // Start of Scan (0xDA) or End of Image (0xD9): copy remaining bytes directly
    if (marker === 0xda || marker === 0xd9) {
      chunks.push(Buffer.from([0xff, marker]));
      chunks.push(buf.subarray(offset));
      break;
    }

    // Standalone markers without length (RST0-RST7, TEM)
    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      chunks.push(Buffer.from([0xff, marker]));
      continue;
    }

    if (offset + 2 > buf.length) break;
    const segmentLen = buf.readUInt16BE(offset);
    if (segmentLen < 2 || offset + segmentLen > buf.length) {
      chunks.push(Buffer.from([0xff, marker]));
      chunks.push(buf.subarray(offset));
      break;
    }

    // Strip APP1 (EXIF/XMP), APP2 (ICC/MPF), APP13 (IPTC), APP14, and COM (Comments)
    const isMetadataSegment =
      marker === 0xe1 ||
      marker === 0xe2 ||
      marker === 0xed ||
      marker === 0xee ||
      marker === 0xfe;

    if (!isMetadataSegment) {
      chunks.push(Buffer.from([0xff, marker]));
      chunks.push(buf.subarray(offset, offset + segmentLen));
    }

    offset += segmentLen;
  }

  return Buffer.concat(chunks);
}

function stripPngMetadata(buf: Buffer): Buffer {
  if (buf.length < 8) return buf;
  const chunks: Buffer[] = [buf.subarray(0, 8)];
  const strippedTypes = new Set(['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME', 'pHYs']);
  let offset = 8;

  while (offset + 12 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const totalChunkSize = 12 + length;

    if (offset + totalChunkSize > buf.length) {
      chunks.push(buf.subarray(offset));
      break;
    }

    if (!strippedTypes.has(type)) {
      chunks.push(buf.subarray(offset, offset + totalChunkSize));
    }

    offset += totalChunkSize;
    if (type === 'IEND') break;
  }

  return Buffer.concat(chunks);
}

export function resolveSafeUploadPath(uploadsDir: string, rawFilename: string): string | null {
  const safeName = path.basename(rawFilename);
  if (!safeName || safeName !== rawFilename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return null;
  }
  const baseDir = path.resolve(uploadsDir);
  const resolved = path.resolve(baseDir, safeName);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const sanitized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = sanitized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function formatIstDateTime(date: Date = new Date()): {
  dateStr: string;
  timeStr: string;
  combined: string;
} {
  const dateStr = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);

  const timeStr = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);

  return {
    dateStr,
    timeStr: `${timeStr} IST`,
    combined: `${dateStr}, ${timeStr} IST`,
  };
}
