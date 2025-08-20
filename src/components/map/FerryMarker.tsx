'use client';

import { useMemo } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { Icon, DivIcon } from 'leaflet';
import { FerryPosition } from '@/types/ferry';
import { FERRY_COLORS, STATUS_COLORS } from '@/lib/constants';
import { formatDistanceToNow } from 'date-fns';

interface FerryMarkerProps {
  ferry: FerryPosition;
  isSelected: boolean;
  onClick: () => void;
}

export default function FerryMarker({ ferry, isSelected, onClick }: FerryMarkerProps) {
  
  const ferryIcon = useMemo(() => {
    const color = isSelected ? FERRY_COLORS.CITYCAT_SELECTED : FERRY_COLORS.CITYCAT;
    const statusColor = STATUS_COLORS[ferry.status] || STATUS_COLORS.UNKNOWN;
    
    // Create a custom SVG icon for the ferry
    const svgContent = `
      <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="${color}" stroke="white" stroke-width="2"/>
        <circle cx="12" cy="12" r="6" fill="${statusColor}" opacity="0.8"/>
        <path d="M8 12h8M12 8v8" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
        ${ferry.bearing ? `<path d="M12 6L14 10H10L12 6" fill="white" transform="rotate(${ferry.bearing} 12 12)"/>` : ''}
      </svg>
    `;

    return new DivIcon({
      html: svgContent,
      className: `ferry-marker ${isSelected ? 'selected' : ''} cursor-pointer`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -12],
    });
  }, [ferry.bearing, ferry.status, isSelected]);

  const getStatusText = (status: FerryPosition['status']) => {
    switch (status) {
      case 'IN_TRANSIT':
        return 'In Transit';
      case 'STOPPED_AT_STATION':
        return 'At Terminal';
      case 'INCOMING_AT_STATION':
        return 'Approaching Terminal';
      default:
        return 'Unknown';
    }
  };

  const getOccupancyText = (occupancy?: FerryPosition['occupancyStatus']) => {
    if (!occupancy) return null;
    
    switch (occupancy) {
      case 'EMPTY':
        return 'Empty';
      case 'MANY_SEATS_AVAILABLE':
        return 'Many seats available';
      case 'FEW_SEATS_AVAILABLE':
        return 'Few seats available';
      case 'STANDING_ROOM_ONLY':
        return 'Standing room only';
      case 'CRUSHED_STANDING_ROOM_ONLY':
        return 'Very crowded';
      case 'FULL':
        return 'Full';
      case 'NOT_ACCEPTING_PASSENGERS':
        return 'Not in service';
      default:
        return null;
    }
  };

  const lastUpdateTime = formatDistanceToNow(new Date(ferry.timestamp * 1000), { 
    addSuffix: true 
  });

  return (
    <Marker
      position={[ferry.latitude, ferry.longitude]}
      icon={ferryIcon}
      eventHandlers={{
        click: onClick,
      }}
      data-testid="ferry-marker"
    >
      <Popup>
        <div className="space-y-2 min-w-[200px]">
          <div className="font-semibold text-lg">
            Ferry {ferry.vehicleId}
          </div>
          
          <div className="space-y-1 text-sm">
            <div>
              <span className="font-medium">Route:</span> {ferry.routeId}
            </div>
            <div>
              <span className="font-medium">Status:</span> {getStatusText(ferry.status)}
            </div>
            {ferry.speed && (
              <div>
                <span className="font-medium">Speed:</span> {Math.round(ferry.speed * 3.6)} km/h
              </div>
            )}
            {ferry.bearing && (
              <div>
                <span className="font-medium">Heading:</span> {Math.round(ferry.bearing)}°
              </div>
            )}
            {ferry.occupancyStatus && (
              <div>
                <span className="font-medium">Occupancy:</span> {getOccupancyText(ferry.occupancyStatus)}
              </div>
            )}
            <div className="text-xs text-gray-500 border-t pt-1">
              Last updated {lastUpdateTime}
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}