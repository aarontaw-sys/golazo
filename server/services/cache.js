const Redis = require('ioredis');

let redis = null;
let useMemoryFallback = false;
const memoryCache = new Map();

function getRedis() {
  if (redis) return redis;

  try {
    redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) {
          console.warn('[Cache] Redis unavailable, using memory fallback');
          useMemoryFallback = true;
          return null;
        }
        return Math.min(times * 200, 2000);
      },
      lazyConnect: true,
    });

    redis.on('error', (err) => {
      if (!useMemoryFallback) {
        console.warn('[Cache] Redis error, switching to memory fallback:', err.message);
        useMemoryFallback = true;
      }
    });

    redis.on('connect', () => {
      console.log('[Cache] Redis connected');
      useMemoryFallback = false;
    });

    redis.connect().catch(() => {
      useMemoryFallback = true;
      console.warn('[Cache] Redis not available, using memory fallback');
    });

    return redis;
  } catch {
    useMemoryFallback = true;
    return null;
  }
}

async function get(key) {
  if (useMemoryFallback) {
    const item = memoryCache.get(key);
    if (!item) return null;
    if (item.expiry && Date.now() > item.expiry) {
      memoryCache.delete(key);
      return null;
    }
    return item.value;
  }

  try {
    const r = getRedis();
    if (!r) return null;
    const val = await r.get(key);
    return val ? JSON.parse(val) : null;
  } catch {
    return null;
  }
}

async function set(key, value, ttlSeconds = 60) {
  if (useMemoryFallback) {
    memoryCache.set(key, {
      value,
      expiry: Date.now() + ttlSeconds * 1000,
    });
    return;
  }

  try {
    const r = getRedis();
    if (!r) return;
    await r.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    memoryCache.set(key, {
      value,
      expiry: Date.now() + ttlSeconds * 1000,
    });
  }
}

async function del(key) {
  if (useMemoryFallback) {
    memoryCache.delete(key);
    return;
  }
  try {
    const r = getRedis();
    if (r) await r.del(key);
  } catch {}
}

// Clean expired memory cache entries periodically
setInterval(() => {
  if (useMemoryFallback) {
    const now = Date.now();
    for (const [key, item] of memoryCache) {
      if (item.expiry && now > item.expiry) {
        memoryCache.delete(key);
      }
    }
  }
}, 60000);

module.exports = { get, set, del, getRedis };
