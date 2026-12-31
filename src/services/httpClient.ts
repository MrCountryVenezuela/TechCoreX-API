import axios, { AxiosError } from 'axios';
import { buildBrowserHeaders } from '../config/userAgents.js';

export class UpstreamError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 502,
    public readonly retryable: boolean = false,
  ) {
    super(message);
    this.name = 'UpstreamError';
  }
}

export interface FetchHtmlOptions {
  timeoutMs?: number;
  maxRetries?: number;
  referer?: string;
  retryOn429?: boolean;
}

const DEFAULT_TIMEOUT_MS = 6500;
const DEFAULT_MAX_RETRIES = 3;
const BASE_BACKOFF_MS = 850;
const DEFAULT_RATE_LIMIT_COOLDOWN_MS = 45_000;

let rateLimitCooldownUntil = 0;

export function isRateLimited(): boolean {
  return Date.now() < rateLimitCooldownUntil;
}

export function getRateLimitRemainingMs(): number {
  return Math.max(0, rateLimitCooldownUntil - Date.now());
}

export function noteRateLimit(cooldownMs = DEFAULT_RATE_LIMIT_COOLDOWN_MS): void {
  const until = Date.now() + Math.max(5_000, cooldownMs);
  if (until > rateLimitCooldownUntil) {
    rateLimitCooldownUntil = until;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function computeBackoffMs(attempt: number): number {
  // Exponential backoff: 600ms, 1200ms, 2400ms (+ slight jitter)
  const exp = BASE_BACKOFF_MS * 2 ** attempt;
  const jitter = Math.floor(Math.random() * 150);
  return exp + jitter;
}

function isBlockedHtml(html: string): boolean {
  const snippet = html.slice(0, 4000).toLowerCase();
  return (
    snippet.includes('just a moment...') ||
    snippet.includes('cf-browser-verification') ||
    snippet.includes('too many requests') ||
    snippet.includes('captcha-delivery') ||
    snippet.includes('turnstile')
  );
}

export async function fetchHtml(url: string, options: FetchHtmlOptions = {}): Promise<string> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  const retryOn429 = options.retryOn429 ?? true;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.get<string>(url, {
        timeout: timeoutMs,
        signal: AbortSignal.timeout(timeoutMs),
        maxRedirects: 5,
        responseType: 'text',
        decompress: true,
        headers: buildBrowserHeaders(options.referer),
        validateStatus: () => true,
      });

      const status = response.status;
      const body = typeof response.data === 'string' ? response.data : String(response.data ?? '');

      if (status >= 200 && status < 300) {
        if (isBlockedHtml(body)) {
          noteRateLimit();
          lastError = new UpstreamError('Upstream anti-bot challenge detected', 429, retryOn429);
          if (retryOn429 && attempt < maxRetries) {
            await sleep(computeBackoffMs(attempt));
            continue;
          }
          throw lastError;
        }
        return body;
      }

      if (status === 404) {
        throw new UpstreamError(`Resource not found upstream (${url})`, 404, false);
      }

      if (status === 429) {
        const retryAfterHeader = response.headers['retry-after'];
        const retryAfterSec = retryAfterHeader ? Number(retryAfterHeader) : NaN;
        const cooldownMs =
          Number.isFinite(retryAfterSec) && retryAfterSec > 0
            ? Math.min(120_000, retryAfterSec * 1000 + 2_000)
            : DEFAULT_RATE_LIMIT_COOLDOWN_MS;
        noteRateLimit(cooldownMs);
        lastError = new UpstreamError('Upstream rate limit exceeded (HTTP 429)', 429, retryOn429);
        if (retryOn429 && attempt < maxRetries) {
          const waitMs =
            Number.isFinite(retryAfterSec) && retryAfterSec > 0 && retryAfterSec <= 5
              ? retryAfterSec * 1000 + 150
              : computeBackoffMs(attempt);
          await sleep(waitMs);
          continue;
        }
        throw lastError;
      }

      if (status >= 500 && status < 600) {
        lastError = new UpstreamError(`Upstream server error (HTTP ${status})`, 502, true);
        if (attempt < maxRetries) {
          await sleep(computeBackoffMs(attempt));
          continue;
        }
        throw lastError;
      }

      throw new UpstreamError(`Unexpected upstream status (HTTP ${status})`, 502, false);
    } catch (error) {
      if (error instanceof UpstreamError) {
        if (!error.retryable || attempt >= maxRetries) {
          throw error;
        }
        lastError = error;
        await sleep(computeBackoffMs(attempt));
        continue;
      }

      const axiosErr = error as AxiosError;
      const code = axiosErr.code ?? '';
      const isTimeout =
        code === 'ECONNABORTED' ||
        code === 'ETIMEDOUT' ||
        code === 'ERR_CANCELED' ||
        axiosErr.name === 'TimeoutError' ||
        axiosErr.name === 'AbortError';
      lastError = new UpstreamError(
        isTimeout
          ? `Upstream request timed out after ${timeoutMs}ms`
          : `Upstream network error: ${axiosErr.message}`,
        isTimeout ? 504 : 502,
        true,
      );

      if (attempt < maxRetries) {
        await sleep(computeBackoffMs(attempt));
        continue;
      }
      throw lastError;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new UpstreamError('Failed to fetch upstream HTML', 502, false);
}

/**
 * Executes async tasks with bounded concurrency and an optional wall-clock deadline.
 * Returns null for tasks skipped because the deadline elapsed.
 */
export async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  deadlineMs: number,
  worker: (item: T, remainingMs: number) => Promise<R>,
): Promise<Array<R | null>> {
  const results: Array<R | null> = new Array(items.length).fill(null);
  const startedAt = Date.now();
  let nextIndex = 0;

  const runner = async (): Promise<void> => {
    while (true) {
      const idx = nextIndex++;
      if (idx >= items.length) return;
      const remainingMs = deadlineMs - (Date.now() - startedAt);
      if (remainingMs <= 350) return;

      try {
        results[idx] = await worker(items[idx], remainingMs);
      } catch {
        results[idx] = null;
      }
    }
  };

  const poolSize = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(Array.from({ length: poolSize }, () => runner()));
  return results;
}
