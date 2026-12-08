export const CHUNK_RELOAD_GUARD_KEY = 'jas_chunk_reload';

const CHUNK_ERROR_PATTERN =
  /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk .* failed|ChunkLoadError|Unable to preload CSS/i;

export interface RetryOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
}

const TRANSIENT_ERROR_CODES = new Set([
  'unavailable',
  'deadline-exceeded',
  'resource-exhausted',
  'aborted',
  'internal',
  'unknown',
  'network-request-failed'
]);

function isTransientError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: unknown; status?: unknown; message?: unknown };
  const code = typeof err.code === 'string' ? err.code.toLowerCase() : '';
  if (TRANSIENT_ERROR_CODES.has(code)) return true;
  if (typeof err.status === 'number' && (err.status === 429 || err.status >= 500)) return true;
  const message = typeof err.message === 'string' ? err.message.toLowerCase() : '';
  return (
    message.includes('network') ||
    message.includes('timeout') ||
    message.includes('unavailable') ||
    message.includes('too many requests') ||
    message.includes('failed to fetch')
  );
}

/**
 * Retries transient async operations (e.g. Firestore / network writes during
 * traffic spikes) with bounded exponential backoff + jitter.
 */
export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const maxAttempts = Math.max(1, options.maxAttempts ?? 3);
  const baseDelayMs = Math.max(1, options.baseDelayMs ?? 150);
  const maxDelayMs = Math.max(baseDelayMs, options.maxDelayMs ?? 2500);

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt >= maxAttempts || !isTransientError(error)) {
        throw error;
      }
      const exponential = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
      const jitter = Math.floor(Math.random() * Math.max(1, Math.floor(exponential * 0.25)));
      await new Promise((resolve) => setTimeout(resolve, exponential + jitter));
    }
  }
  throw lastError;
}

const submitCooldownTimestamps = new Map<string, number>();

export function markSubmitCompleted(key: string): void {
  submitCooldownTimestamps.set(key, Date.now());
}

export function getSubmitCooldownRemaining(key: string, cooldownMs = 5000): number {
  const last = submitCooldownTimestamps.get(key);
  if (last === undefined) return 0;
  const elapsed = Date.now() - last;
  return elapsed >= cooldownMs ? 0 : cooldownMs - elapsed;
}

export function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === 'string'
        ? error
        : typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message?: unknown }).message ?? '')
          : '';
  return CHUNK_ERROR_PATTERN.test(message);
}

/**
 * After a deployment or server update, an already-open tab can hold references
 * to deleted or renamed lazy modules. Reload once per tab session so the user
 * automatically receives the updated module graph instead of a broken view.
 */
export function recoverFromChunkError(error: unknown): boolean {
  if (typeof window === 'undefined' || !isChunkLoadError(error)) {
    return false;
  }
  try {
    if (window.sessionStorage.getItem(CHUNK_RELOAD_GUARD_KEY) === '1') {
      return false;
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_GUARD_KEY, '1');
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export function clearChunkReloadGuard(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(CHUNK_RELOAD_GUARD_KEY);
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
}
