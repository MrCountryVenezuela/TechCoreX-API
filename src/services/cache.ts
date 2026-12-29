import NodeCache from 'node-cache';

export const TTL_LIST_SECONDS = 6 * 60 * 60; // 6 hours (/brands, /brands/:slug, /latest)
export const TTL_SEARCH_SECONDS = 60 * 60; // 1 hour (/search)
export const TTL_DEVICE_SECONDS = 24 * 60 * 60; // 24 hours (/devices/:slug)
export const TTL_MAKERS_SECONDS = 24 * 60 * 60; // 24 hours (makers.php3 directory)

const MAX_STALE_ENTRIES = 1000;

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

    // Keep bounded stale copy for resilient fallback if upstream rate-limits later.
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

  /**
   * Resolves a cache key using node-cache + single-flight request coalescing +
   * stale fallback on upstream errors.
   */
  async getOrLoad<T>(
    key: string,
    ttlSeconds: number,
    loader: () => Promise<T>,
    options?: { shouldCache?: (value: T) => boolean },
  ): Promise<CacheResult<T>> {
    const cached = this.get<T>(key);
    if (cached) {
      return {
        value: cached.value,
        cacheStatus: 'HIT',
        storedAtMs: cached.storedAtMs,
      };
    }

    const existingPromise = this.inFlight.get(key) as Promise<StoredEntry<T>> | undefined;
    if (existingPromise) {
      const entry = await existingPromise;
      return {
        value: entry.value,
        cacheStatus: 'HIT',
        storedAtMs: entry.storedAtMs,
      };
    }

    const loadPromise = (async (): Promise<StoredEntry<T>> => {
      const value = await loader();
      const shouldCache = options?.shouldCache ? options.shouldCache(value) : true;
      if (shouldCache) {
        return this.set(key, value, ttlSeconds);
      }
      return { value, storedAtMs: Date.now() };
    })();

    this.inFlight.set(key, loadPromise);

    try {
      const entry = await loadPromise;
      return {
        value: entry.value,
        cacheStatus: 'MISS',
        storedAtMs: entry.storedAtMs,
      };
    } catch (error) {
      const stale = this.getStale<T>(key);
      if (stale) {
        return {
          value: stale.value,
          cacheStatus: 'STALE',
          storedAtMs: stale.storedAtMs,
        };
      }
      throw error;
    } finally {
      this.inFlight.delete(key);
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
      hits: raw.hits,
      misses: raw.misses,
    };
  }
}

export const cacheService = new CacheService();
