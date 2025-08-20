'use client';

import { useEffect, useRef } from 'react';
import { MapContainer as LeafletMapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import { Map as LeafletMap } from 'leaflet';
import { MAP_CONFIG } from '@/lib/constants';
import { FerryPosition, Terminal } from '@/types/ferry';
import { MapViewState } from '@/types/map';
import FerryMarker from './FerryMarker';
import TerminalMarker from './TerminalMarker';
import 'leaflet/dist/leaflet.css';

interface MapContainerProps {
  ferries: FerryPosition[];
  terminals: Terminal[];
  selectedFerry?: string | null;
  onFerrySelect?: (ferryId: string) => void;
  onTerminalSelect?: (terminalId: string) => void;
  viewState?: MapViewState;
  onViewStateChange?: (viewState: MapViewState) => void;
  className?: string;
}

export default function MapContainer({
  ferries,
  terminals,
  selectedFerry,
  onFerrySelect,
  onTerminalSelect,
  viewState,
  onViewStateChange,
  className = "w-full h-full",
}: MapContainerProps) {
  const mapRef = useRef<LeafletMap>(null);

  // Fix Leaflet default markers
  useEffect(() => {
    const setupLeafletIcons = async () => {
      const L = await import('leaflet');
      
      // Fix default marker icons
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: '/leaflet/marker-icon-2x.png',
        iconUrl: '/leaflet/marker-icon.png',
        shadowUrl: '/leaflet/marker-shadow.png',
      });
    };

    setupLeafletIcons();
  }, []);

  // Map events component
  function MapEvents() {
    const map = useMapEvents({
      moveend: () => {
        if (onViewStateChange) {
          const center = map.getCenter();
          const zoom = map.getZoom();
          const bounds = map.getBounds();
          
          onViewStateChange({
            center: [center.lat, center.lng],
            zoom,
            bounds: {
              north: bounds.getNorth(),
              south: bounds.getSouth(),
              east: bounds.getEast(),
              west: bounds.getWest(),
            },
          });
        }
      },
      zoomend: () => {
        if (onViewStateChange) {
          const center = map.getCenter();
          const zoom = map.getZoom();
          const bounds = map.getBounds();
          
          onViewStateChange({
            center: [center.lat, center.lng],
            zoom,
            bounds: {
              north: bounds.getNorth(),
              south: bounds.getSouth(),
              east: bounds.getEast(),
              west: bounds.getWest(),
            },
          });
        }
      },
    });
    return null;
  }

  return (
    <div className={className} data-testid="map-container">
      <LeafletMapContainer
        ref={mapRef}
        center={viewState?.center || MAP_CONFIG.DEFAULT_CENTER}
        zoom={viewState?.zoom || MAP_CONFIG.DEFAULT_ZOOM}
        minZoom={MAP_CONFIG.MIN_ZOOM}
        maxZoom={MAP_CONFIG.MAX_ZOOM}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
        attributionControl={true}
      >
        <MapEvents />
        
        <TileLayer
          url={MAP_CONFIG.TILE_LAYER.URL}
          attribution={MAP_CONFIG.TILE_LAYER.ATTRIBUTION}
          maxZoom={MAP_CONFIG.MAX_ZOOM}
        />
        
        {/* Render ferry markers */}
        {ferries.map((ferry) => (
          <FerryMarker
            key={ferry.id}
            ferry={ferry}
            isSelected={selectedFerry === ferry.id}
            onClick={() => onFerrySelect?.(ferry.id)}
          />
        ))}
        
        {/* Render terminal markers */}
        {terminals.map((terminal) => (
          <TerminalMarker
            key={terminal.id}
            terminal={terminal}
            onClick={() => onTerminalSelect?.(terminal.id)}
          />
        ))}
      </LeafletMapContainer>
    </div>
  );
}