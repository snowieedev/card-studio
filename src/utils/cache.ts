interface CacheEntry<T> {
  value: T;
  timestamp: number;
}

/**
 * In-memory TTL Cache for storing GitHub API responses
 * and avoiding duplicate requests.
 */
export class GithubCache {
  private cache = new Map<string, CacheEntry<any>>();
  private readonly defaultTTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Sets a value in the cache with a specified TTL
   */
  set<T>(key: string, value: T, ttlMs: number = this.defaultTTL): void {
    this.cache.set(key, {
      value,
      timestamp: Date.now() + ttlMs,
    });
  }

  /**
   * Retrieves a value from the cache if it exists and hasn't expired
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.timestamp) {
      this.cache.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Clears the entire cache
   */
  clear(): void {
    this.cache.clear();
  }
}

// Global instance to be used across the application
export const globalCache = new GithubCache();
