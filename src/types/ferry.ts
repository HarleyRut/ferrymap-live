export interface FerryPosition {
  id: string;
  vehicleId: string;
  routeId: string;
  tripId: string;
  latitude: number;
  longitude: number;
  bearing?: number;
  speed?: number;
  timestamp: number;
  status: 'IN_TRANSIT' | 'STOPPED_AT_STATION' | 'INCOMING_AT_STATION';
  occupancyStatus?: 'EMPTY' | 'MANY_SEATS_AVAILABLE' | 'FEW_SEATS_AVAILABLE' | 'STANDING_ROOM_ONLY' | 'CRUSHED_STANDING_ROOM_ONLY' | 'FULL' | 'NOT_ACCEPTING_PASSENGERS';
}

export interface Terminal {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  suburb: string;
  accessibility: boolean;
  parking: boolean;
  nearbyBusServices: string[];
  serviceType: 'CityCat' | 'CityFerry' | 'Both';
  facilities: string[];
}

export interface Route {
  id: string;
  shortName: string;
  longName: string;
  color: string;
  textColor: string;
  type: 'ferry';
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  stops: string[];
}

export interface ServiceAlert {
  id: string;
  title: string;
  description: string;
  severity: 'INFO' | 'WARNING' | 'SEVERE';
  effect: 'NO_SERVICE' | 'REDUCED_SERVICE' | 'SIGNIFICANT_DELAYS' | 'DETOUR' | 'ADDITIONAL_SERVICE' | 'MODIFIED_SERVICE' | 'OTHER_EFFECT' | 'UNKNOWN_EFFECT' | 'STOP_MOVED';
  cause: 'UNKNOWN_CAUSE' | 'OTHER_CAUSE' | 'TECHNICAL_PROBLEM' | 'STRIKE' | 'DEMONSTRATION' | 'ACCIDENT' | 'HOLIDAY' | 'WEATHER' | 'MAINTENANCE' | 'CONSTRUCTION' | 'POLICE_ACTIVITY' | 'MEDICAL_EMERGENCY';
  activePeriods: {
    start: number;
    end?: number;
  }[];
  affectedRoutes: string[];
  url?: string;
}

export interface TripUpdate {
  tripId: string;
  routeId: string;
  vehicleId?: string;
  timestamp: number;
  delay?: number;
  stopTimeUpdates: StopTimeUpdate[];
}

export interface StopTimeUpdate {
  stopId: string;
  stopSequence: number;
  arrival?: {
    time: number;
    delay?: number;
    uncertainty?: number;
  };
  departure?: {
    time: number;
    delay?: number;
    uncertainty?: number;
  };
  scheduleRelationship: 'SCHEDULED' | 'SKIPPED' | 'NO_DATA' | 'UNSCHEDULED';
}

export interface FerryFleet {
  totalVessels: number;
  activeFerries: FerryPosition[];
  lastUpdated: number;
  dataFreshness: number;
}