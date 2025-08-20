export const API_ENDPOINTS = {
  TRANSLINK_VEHICLE_POSITIONS: `${process.env.TRANSLINK_API_URL}/api/realtime/SEQ/VehiclePositions`,
  TRANSLINK_TRIP_UPDATES: `${process.env.TRANSLINK_API_URL}/api/realtime/SEQ/TripUpdates`,
  TRANSLINK_SERVICE_ALERTS: `${process.env.TRANSLINK_API_URL}/api/realtime/SEQ/ServiceAlerts`,
  BRISBANE_TERMINALS: `${process.env.BRISBANE_OPENDATA_API_URL}/api/records/1.0/search/?dataset=ferry-terminals`,
} as const;

export const MAP_CONFIG = {
  DEFAULT_CENTER: [-27.4705, 153.0260] as [number, number],
  DEFAULT_ZOOM: 12,
  MIN_ZOOM: 10,
  MAX_ZOOM: 18,
  TILE_LAYER: {
    URL: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    ATTRIBUTION: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
} as const;

export const CACHE_KEYS = {
  FERRY_POSITIONS: 'ferry:positions',
  FERRY_STATIC_DATA: 'ferry:static',
  TERMINALS: 'ferry:terminals',
  ROUTES: 'ferry:routes',
  SERVICE_ALERTS: 'ferry:alerts',
} as const;

export const CACHE_TTL = {
  REAL_TIME_DATA: 30, // 30 seconds
  STATIC_DATA: 86400, // 24 hours
  TERMINALS: 604800, // 7 days
  SERVICE_ALERTS: 300, // 5 minutes
} as const;

export const UPDATE_INTERVALS = {
  FERRY_POSITIONS: 30000, // 30 seconds
  TRIP_UPDATES: 60000, // 1 minute
  SERVICE_ALERTS: 300000, // 5 minutes
  HEALTH_CHECK: 30000, // 30 seconds
} as const;

export const FERRY_COLORS = {
  CITYCAT: '#0066CC',
  CITYCAT_SELECTED: '#004499',
  KITTYCAT: '#FF6600',
  CITYFERRY: '#009933',
  ROUTE_DEFAULT: '#666666',
} as const;

export const STATUS_COLORS = {
  IN_TRANSIT: '#00AA00',
  STOPPED_AT_STATION: '#FF6600',
  INCOMING_AT_STATION: '#FFAA00',
  UNKNOWN: '#999999',
} as const;

export const API_TIMEOUTS = {
  GTFS_REALTIME: 10000, // 10 seconds
  OPEN_DATA: 15000, // 15 seconds
  HEALTH_CHECK: 5000, // 5 seconds
} as const;

export const ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  PARSE_ERROR: 'PARSE_ERROR',
  API_ERROR: 'API_ERROR',
  CACHE_ERROR: 'CACHE_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;

export const FERRY_TYPES = {
  CITYCAT: 'CityCat',
  KITTYCAT: 'KittyCat',
  CITYFERRY: 'CityFerry',
} as const;

export const BRISBANE_BOUNDS = {
  NORTH: -27.3,
  SOUTH: -27.6,
  EAST: 153.2,
  WEST: 152.9,
} as const;