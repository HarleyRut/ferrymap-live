export interface APIResponse<T> {
  data: T;
  success: boolean;
  error?: string;
  timestamp: number;
  metadata?: {
    lastUpdated: number;
    source: string;
    cacheHit: boolean;
  };
}

export interface CacheConfig {
  ttl: number;
  key: string;
  tags?: string[];
}

export interface GTFSRealtimeConfig {
  vehiclePositionsUrl: string;
  tripUpdatesUrl: string;
  serviceAlertsUrl: string;
  timeout: number;
  retryAttempts: number;
}

export interface BrisbaneOpenDataConfig {
  baseUrl: string;
  terminalsDataset: string;
  timeout: number;
  apiKey?: string;
}

export interface APIError {
  code: string;
  message: string;
  details?: any;
  timestamp: number;
  retryable: boolean;
}