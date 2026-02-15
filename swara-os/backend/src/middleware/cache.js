
import { LRUCache } from 'lru-cache';

// Simple in-memory cache
// For a scaled production app, replace this with Redis
const cache = new LRUCache({
  max: 500, // Maximum number of items
  ttl: 1000 * 60 * 60, // 1 hour TTL
});

export const clearCache = () => {
    cache.clear();
};

export const cacheMiddleware = (req, res, next) => {
  if (req.method !== 'GET') {
    return next();
  }

  const key = req.originalUrl || req.url;
  const cachedResponse = cache.get(key);

  if (cachedResponse) {
    // console.log(`Cache hit for ${key}`);
    return res.json(cachedResponse);
  }

  // Intercept response to cache it
  const originalSend = res.json;
  res.json = (body) => {
    cache.set(key, body);
    // console.log(`Cached ${key}`);
    originalSend.call(res, body);
  };

  next();
};
