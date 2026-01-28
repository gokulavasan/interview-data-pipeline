import { TokenInfo, CacheResult } from "./types";

const cache = new Map<string, { value: TokenInfo; expiresAt: number }>();

/**
 * Retrieves a token from cache.
 * Returns null if not found or expired.
 */
export async function getTokenFromCache(
  connectionId: string,
): Promise<CacheResult<TokenInfo>> {
  const entry = cache.get(connectionId);

  if (!entry) {
    return { hit: false, value: null };
  }

  if (Date.now() > entry.expiresAt) {
    cache.delete(connectionId);
    return { hit: false, value: null };
  }

  return { hit: true, value: entry.value };
}

/**
 * Stores a token in cache with TTL.
 */
export async function setTokenInCache(
  connectionId: string,
  token: TokenInfo,
  ttlSeconds: number,
): Promise<void> {
  cache.set(connectionId, {
    value: token,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

/**
 * Removes a token from cache.
 */
export async function invalidateToken(connectionId: string): Promise<void> {
  cache.delete(connectionId);
}

/**
 * Clears all cached tokens.
 */
export async function clearTokenCache(): Promise<void> {
  cache.clear();
}
