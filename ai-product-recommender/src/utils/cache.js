const PREFIX = 'aipr_cache_v1:';

function stableStringify(obj) {
  // Deterministic keys for caching
  if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) return '[' + obj.map(stableStringify).join(',') + ']';
  const keys = Object.keys(obj).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + stableStringify(obj[k])).join(',') + '}';
}

export function makeCacheKey(queryObj) {
  return PREFIX + stableStringify(queryObj);
}

export function getCachedResponse(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.expiresAt !== 'number') return null;
    if (Date.now() > parsed.expiresAt) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed.value;
  } catch {
    return null;
  }
}

export function setCachedResponse(key, value, ttlMs = 1000 * 60 * 60) {
  // default TTL: 1 hour
  const expiresAt = Date.now() + ttlMs;
  const payload = { expiresAt, value };
  localStorage.setItem(key, JSON.stringify(payload));
}

