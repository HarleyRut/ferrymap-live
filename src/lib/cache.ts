import { Redis } from '@upstash/redis';
import { CacheConfig } from '@/types/api';
import { CACHE_TTL, ERROR_CODES } from './constants';

class CacheManager {
  private redis: Redis | null = null;
  private memoryCache = new Map<string, { data: any; expires: number }>();

  constructor() {
    // Initialize Redis only if environment variables are available
    if (process.env.REDIS_URL || process.env.REDIS_TOKEN) {
      try {
        this.redis = new Redis({
          url: process.env.REDIS_URL,
          token: process.env.REDIS_TOKEN,
        });
      } catch (error) {
        console.warn('Failed to initialize Redis, falling back to memory cache:', error);
        this.redis = null;
      }
    }
  }

  async set<T>(key: string, data: T, ttl: number = CACHE_TTL.REAL_TIME_DATA): Promise<void> {
    try {
      const serializedData = JSON.stringify({
        data,
        timestamp: Date.now(),
        expires: Date.now() + (ttl * 1000),
      });

      if (this.redis) {
        await this.redis.setex(key, ttl, serializedData);
      } else {
        // Fall back to memory cache
        this.memoryCache.set(key, {
          data: serializedData,
          expires: Date.now() + (ttl * 1000),
        });
        this.cleanupMemoryCache();
      }
    } catch (error) {
      console.error(`Cache set error for key ${key}:`, error);
      // Don't throw - cache failures should be non-blocking
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      let cachedData: string | null = null;

      if (this.redis) {
        cachedData = await this.redis.get(key);
      } else {
        // Check memory cache
        const memoryCached = this.memoryCache.get(key);
        if (memoryCached && memoryCached.expires > Date.now()) {
          cachedData = memoryCached.data;
        } else if (memoryCached) {
          // Expired data
          this.memoryCache.delete(key);
        }
      }

      if (!cachedData) {
        return null;
      }

      const parsed = JSON.parse(cachedData);
      
      // Check if data has expired (double-check for Redis data)
      if (parsed.expires && parsed.expires < Date.now()) {
        await this.delete(key);
        return null;
      }

      return parsed.data;
    } catch (error) {
      console.error(`Cache get error for key ${key}:`, error);
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      if (this.redis) {
        await this.redis.del(key);
      } else {
        this.memoryCache.delete(key);
      }
    } catch (error) {
      console.error(`Cache delete error for key ${key}:`, error);
    }
  }

  async clear(pattern?: string): Promise<void> {
    try {
      if (this.redis && pattern) {
        const keys = await this.redis.keys(pattern);
        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } else if (this.redis) {
        await this.redis.flushall();
      } else {
        if (pattern) {
          // Clear matching keys from memory cache
          const keysToDelete = Array.from(this.memoryCache.keys()).filter(key => 
            key.includes(pattern.replace('*', ''))
          );
          keysToDelete.forEach(key => this.memoryCache.delete(key));
        } else {
          this.memoryCache.clear();
        }
      }
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  async getCacheInfo(): Promise<{ provider: string; connected: boolean; keyCount?: number }> {
    try {
      if (this.redis) {
        // Test Redis connection
        await this.redis.ping();
        // Note: Upstash Redis doesn't support the INFO command
        // We'll get key count differently or skip it for Upstash
        let keyCount = 0;
        try {
          const keys = await this.redis.keys('*');
          keyCount = keys.length;
        } catch {
          // Fallback: skip key counting for Upstash
          keyCount = 0;
        }

        return {
          provider: 'Redis',
          connected: true,
          keyCount,
        };
      } else {
        return {
          provider: 'Memory',
          connected: true,
          keyCount: this.memoryCache.size,
        };
      }
    } catch (error) {
      return {
        provider: this.redis ? 'Redis' : 'Memory',
        connected: false,
      };
    }
  }

  private cleanupMemoryCache(): void {
    const now = Date.now();
    for (const [key, value] of this.memoryCache.entries()) {
      if (value.expires < now) {
        this.memoryCache.delete(key);
      }
    }
  }

  // Helper methods for specific cache operations
  async setFerryPositions(data: any[], ttl: number = CACHE_TTL.REAL_TIME_DATA): Promise<void> {
    await this.set('ferry:positions:latest', data, ttl);
  }

  async getFerryPositions(): Promise<any[] | null> {
    return await this.get('ferry:positions:latest');
  }

  async setTerminals(data: any[], ttl: number = CACHE_TTL.TERMINALS): Promise<void> {
    await this.set('ferry:terminals:all', data, ttl);
  }

  async getTerminals(): Promise<any[] | null> {
    return await this.get('ferry:terminals:all');
  }

  async setServiceAlerts(data: any[], ttl: number = CACHE_TTL.SERVICE_ALERTS): Promise<void> {
    await this.set('ferry:alerts:active', data, ttl);
  }

  async getServiceAlerts(): Promise<any[] | null> {
    return await this.get('ferry:alerts:active');
  }

  async setTripUpdates(data: any[], ttl: number = CACHE_TTL.REAL_TIME_DATA): Promise<void> {
    await this.set('ferry:trips:updates', data, ttl);
  }

  async getTripUpdates(): Promise<any[] | null> {
    return await this.get('ferry:trips:updates');
  }
}

export const cacheManager = new CacheManager();