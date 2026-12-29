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
}

const DEFAULT_TIMEOUT_MS = 8000;
const DEFAULT_MAX_RETRIES = 1;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.get<string>(url, {
        timeout: timeoutMs,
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
          throw new UpstreamError('Upstream anti-bot challenge detected', 429, false);
        }
        return body;
      }

      if (status === 404) {
        throw new UpstreamError(`Resource not found upstream (${url})`, 404, false);
      }

      if (status === 429) {
        const retryAfterHeader = response.headers['retry-after'];
        const retryAfterSec = retryAfterHeader ? Number(retryAfterHeader) : NaN;
        if (attempt < maxRetries && Number.isFinite(retryAfterSec) && retryAfterSec <= 2) {
          await sleep(retryAfterSec * 1000 + 150);
          continue;
        }
        throw new UpstreamError('Upstream rate limit exceeded (HTTP 429)', 429, false);
      }

      if (status >= 500 && status < 600) {
        lastError = new UpstreamError(`Upstream server error (HTTP ${status})`, 502, true);
        if (attempt < maxRetries) {
          await sleep(250 + Math.floor(Math.random() * 250));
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
        continue;
      }

      const axiosErr = error as AxiosError;
      const code = axiosErr.code ?? '';
      const isTimeout = code === 'ECONNABORTED' || code === 'ETIMEDOUT';
      lastError = new UpstreamError(
        isTimeout
          ? `Upstream request timed out after ${timeoutMs}ms`
          : `Upstream network error: ${axiosErr.message}`,
        isTimeout ? 504 : 502,
        true,
      );

      if (attempt < maxRetries) {
        await sleep(200 + Math.floor(Math.random() * 250));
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
