import NodeCache from 'node-cache';

export const TTL_LIST_SECONDS = 6 * 60 * 60; // 6 hours in-memory (/brands, /brands/:slug, /latest)
export const TTL_CDN_LIST_SECONDS = 30 * 60; // 30 minutes Vercel Edge CDN (s-maxage=1800)
export const TTL_SEARCH_SECONDS = 60 * 60; // 1 hour (/search)
export const TTL_DEVICE_SECONDS = 24 * 60 * 60; // 24 hours (/devices/:slug)
export const TTL_EXACT_DATE_SECONDS = 7 * 24 * 60 * 60; // 7 days (604800s) exact GSMArena release dates
export const TTL_MAKERS_SECONDS = 24 * 60 * 60; // 24 hours (makers.php3 directory)

const MAX_STALE_ENTRIES = 2500;

export interface CacheResult<T> {
  value: T;
  cacheStatus: 'HIT' | 'MISS' | 'STALE';
  storedAtMs: number;
}

interface StoredEntry<T> {
  value: T;
  storedAtMs: number;
}

class CacheService {
  private readonly cache = new NodeCache({
    stdTTL: TTL_LIST_SECONDS,
    checkperiod: 600,
    useClones: false,
  });

  private readonly staleStore = new Map<string, StoredEntry<unknown>>();
  private readonly inFlight = new Map<string, Promise<unknown>>();

  get<T>(key: string): StoredEntry<T> | undefined {
    return this.cache.get<StoredEntry<T>>(key);
  }

  set<T>(key: string, value: T, ttlSeconds: number): StoredEntry<T> {
    const entry: StoredEntry<T> = { value, storedAtMs: Date.now() };
    this.cache.set(key, entry, ttlSeconds);

    // Keep bounded stale copy for SWR + resilient fallback if upstream rate-limits later.
    if (this.staleStore.has(key)) {
      this.staleStore.delete(key);
    }
    this.staleStore.set(key, entry);
    if (this.staleStore.size > MAX_STALE_ENTRIES) {
      const oldestKey = this.staleStore.keys().next().value;
      if (oldestKey !== undefined) {
        this.staleStore.delete(oldestKey);
      }
    }
    return entry;
  }

  getStale<T>(key: string): StoredEntry<T> | undefined {
    return this.staleStore.get(key) as StoredEntry<T> | undefined;
  }

  delete(key: string): void {
    this.cache.del(key);
    this.staleStore.delete(key);
  }

  deleteByPrefix(prefix: string): number {
    let removed = 0;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.del(key);
        removed++;
      }
    }
    for (const key of [...this.staleStore.keys()]) {
      if (key.startsWith(prefix)) {
        this.staleStore.delete(key);
        removed++;
      }
    }
    return removed;
  }

  private triggerRefresh<T>(
    key: string,
    ttlSeconds: number,
    loader: () => Promise<T>,
    options?: { shouldCache?: (value: T) => boolean; isValid?: (value: T) => boolean },
  ): Promise<StoredEntry<T>> {
    const existingPromise = this.inFlight.get(key) as Promise<StoredEntry<T>> | undefined;
    if (existingPromise) {
      return existingPromise;
    }

    const loadPromise = (async (): Promise<StoredEntry<T>> => {
      try {
        const value = await loader();
        const shouldCache = options?.shouldCache ? options.shouldCache(value) : true;
        const isValid = options?.isValid ? options.isValid(value) : true;
        if (shouldCache && isValid) {
          return this.set(key, value, ttlSeconds);
        }
        return { value, storedAtMs: Date.now() };
      } finally {
        this.inFlight.delete(key);
      }
    })();

    this.inFlight.set(key, loadPromise);

    return loadPromise;
  }

  /**
   * Resolves a cache key using node-cache + single-flight request coalescing +
   * stale-while-revalidate (serves stale immediately and refreshes in background).
   * Automatically purges corrupt or empty entries when `isValid` returns false.
   */
  async getOrLoad<T>(
    key: string,
    ttlSeconds: number,
    loader: () => Promise<T>,
    options?: {
      shouldCache?: (value: T) => boolean;
      isValid?: (value: T) => boolean;
      swr?: boolean;
    },
  ): Promise<CacheResult<T>> {
    const isValid = options?.isValid;

    const cached = this.get<T>(key);
    if (cached) {
      if (!isValid || isValid(cached.value)) {
        return {
          value: cached.value,
          cacheStatus: 'HIT',
          storedAtMs: cached.storedAtMs,
        };
      }
      // Purge corrupt/empty cached entry so it is never served again.
      this.cache.del(key);
    }

    // Stale-while-revalidate: serve last known valid value instantly and revalidate in background.
    const stale = this.getStale<T>(key);
    if (stale && isValid && !isValid(stale.value)) {
      this.staleStore.delete(key);
    } else if (stale && options?.swr !== false) {
      void this.triggerRefresh(key, ttlSeconds, loader, options).catch(() => {
        // Keep valid stale copy silently if background revalidation fails.
      });
      return {
        value: stale.value,
        cacheStatus: 'STALE',
        storedAtMs: stale.storedAtMs,
      };
    }

    try {
      const entry = await this.triggerRefresh(key, ttlSeconds, loader, options);
      return {
        value: entry.value,
        cacheStatus: 'MISS',
        storedAtMs: entry.storedAtMs,
      };
    } catch (error) {
      const fallbackStale = this.getStale<T>(key);
      if (fallbackStale && (!isValid || isValid(fallbackStale.value))) {
        return {
          value: fallbackStale.value,
          cacheStatus: 'STALE',
          storedAtMs: fallbackStale.storedAtMs,
        };
      }
      throw error;
    }
  }

  valuesWithPrefix<T>(prefix: string): T[] {
    const out: T[] = [];
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        const entry = this.cache.get<StoredEntry<T>>(key);
        if (entry) out.push(entry.value);
      }
    }
    return out;
  }

  stats() {
    const raw = this.cache.getStats();
    return {
      keys: this.cache.keys().length,
      staleKeys: this.staleStore.size,
      inFlight: this.inFlight.size,
      hits: raw.hits,
      misses: raw.misses,
    };
  }
}

export const cacheService = new CacheService();
