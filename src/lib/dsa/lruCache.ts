/**
 * O(1) Generic LRU Cache backed by JavaScript Map insertion order + TTL eviction.
 */

interface LruEntry<V> {
  value: V;
  expiresAt: number;
}

export class LRUCache<K, V> {
  private readonly store = new Map<K, LruEntry<V>>();
  private readonly maxSize: number;
  private readonly ttlMs: number;

  constructor(maxSize = 50, ttlMs = 5 * 60 * 1000) {
    this.maxSize = Math.max(1, maxSize);
    this.ttlMs = Math.max(1000, ttlMs);
  }

  get(key: K): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }

    // Refresh recency in O(1)
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  set(key: K, value: V, customTtlMs?: number): void {
    const ttl = customTtlMs ?? this.ttlMs;
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxSize) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttl,
    });
  }

  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: K): boolean {
    return this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  get size(): number {
    return this.store.size;
  }
}

/** Shared client LRU cache for geocoding lookups (50 entries, 30 min TTL). */
export const geocodeLruCache = new LRUCache<string, unknown>(50, 30 * 60 * 1000);

/** Shared client LRU cache for Mandi & Suggestions lookups (40 entries, 5 min TTL). */
export const mandiLookupLruCache = new LRUCache<string, unknown>(40, 5 * 60 * 1000);

/** Shared client LRU cache for Agri Copilot chat translation batches (30 entries, 30 min TTL). */
export const chatTranslationLruCache = new LRUCache<string, Record<string, string>>(
  30,
  30 * 60 * 1000
);
