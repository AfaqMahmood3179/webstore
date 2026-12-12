import { headers } from 'next/headers';

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * In-memory sliding window rate limiter for public submissions.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 8,
  windowMs = 10 * 60 * 1000
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = buckets.get(key);
  const timestamps = (existing?.timestamps ?? []).filter((ts) => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, { timestamps });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  timestamps.push(now);
  buckets.set(key, { timestamps });

  // Prevent unbounded memory growth across long uptimes
  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.every((ts) => ts <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - timestamps.length),
    retryAfterSeconds: 0,
  };
}

export async function getClientIp(): Promise<string> {
  try {
    const hdrs = await headers();
    const forwarded = hdrs.get('x-forwarded-for');
    if (forwarded) {
      return forwarded.split(',')[0]?.trim() || 'unknown';
    }
    return hdrs.get('x-real-ip') || 'unknown';
  } catch {
    return 'unknown';
  }
}

export function isHoneypotTriggered(value: FormDataEntryValue | null): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

const ALLOWED_B2B_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_B2B_FILE_BYTES = 5 * 1024 * 1024;
const MAX_B2B_FILES = 5;

export function validateB2BFiles(files: File[]): string | null {
  const activeFiles = files.filter((f) => f && f.size > 0);
  if (activeFiles.length > MAX_B2B_FILES) {
    return `You may attach up to ${MAX_B2B_FILES} files.`;
  }
  for (const file of activeFiles) {
    if (!ALLOWED_B2B_MIME_TYPES.has(file.type)) {
      return `Unsupported file type (${file.name}). Allowed: JPG, PNG, WebP, or PDF.`;
    }
    if (file.size > MAX_B2B_FILE_BYTES) {
      return `File "${file.name}" exceeds the 5MB limit.`;
    }
  }
  return null;
}

export function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
}
