export interface CacheConfig {
  host: string;
  port: number;
  ttlSeconds: number;
}

export interface TokenInfo {
  accessToken: string;
  expiresAt: Date;
  scopes: string[];
}

export interface CacheResult<T> {
  hit: boolean;
  value: T | null;
}
