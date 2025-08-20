import { LatLngExpression } from 'leaflet';

export interface MapConfig {
  center: LatLngExpression;
  zoom: number;
  minZoom: number;
  maxZoom: number;
  tileLayer: {
    url: string;
    attribution: string;
  };
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface MarkerClusterConfig {
  maxClusterRadius: number;
  disableClusteringAtZoom: number;
  showCoverageOnHover: boolean;
  zoomToBoundsOnClick: boolean;
}

export interface MapViewState {
  center: LatLngExpression;
  zoom: number;
  bounds?: MapBounds;
}

export interface MapFilters {
  showAllFerries: boolean;
  showTerminals: boolean;
  showRoutes: boolean;
  selectedRoutes: string[];
  ferryStatuses: ('IN_TRANSIT' | 'STOPPED_AT_STATION' | 'INCOMING_AT_STATION')[];
}