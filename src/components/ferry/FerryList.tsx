'use client';

import { FerryPosition } from '@/types/ferry';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Anchor, Clock, Users, Navigation } from 'lucide-react';

interface FerryListProps {
  ferries: FerryPosition[];
  selectedFerry?: string | null;
  onFerrySelect?: (ferryId: string) => void;
  className?: string;
}

export default function FerryList({
  ferries,
  selectedFerry,
  onFerrySelect,
  className,
}: FerryListProps) {
  const getStatusIcon = (status: FerryPosition['status']) => {
    switch (status) {
      case 'STOPPED_AT_STATION':
        return <Anchor className="w-4 h-4" />;
      case 'INCOMING_AT_STATION':
        return <Clock className="w-4 h-4" />;
      case 'IN_TRANSIT':
      default:
        return <Navigation className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: FerryPosition['status']) => {
    switch (status) {
      case 'IN_TRANSIT':
        return 'In Transit';
      case 'STOPPED_AT_STATION':
        return 'At Terminal';
      case 'INCOMING_AT_STATION':
        return 'Arriving';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = (status: FerryPosition['status']) => {
    switch (status) {
      case 'IN_TRANSIT':
        return 'text-green-600 bg-green-50';
      case 'STOPPED_AT_STATION':
        return 'text-orange-600 bg-orange-50';
      case 'INCOMING_AT_STATION':
        return 'text-yellow-600 bg-yellow-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getOccupancyIcon = (occupancy?: FerryPosition['occupancyStatus']) => {
    if (!occupancy) return null;
    
    switch (occupancy) {
      case 'EMPTY':
      case 'MANY_SEATS_AVAILABLE':
        return <Users className="w-3 h-3 text-green-600" />;
      case 'FEW_SEATS_AVAILABLE':
      case 'STANDING_ROOM_ONLY':
        return <Users className="w-3 h-3 text-yellow-600" />;
      case 'CRUSHED_STANDING_ROOM_ONLY':
      case 'FULL':
        return <Users className="w-3 h-3 text-red-600" />;
      case 'NOT_ACCEPTING_PASSENGERS':
        return <Users className="w-3 h-3 text-gray-600" />;
      default:
        return null;
    }
  };

  if (ferries.length === 0) {
    return (
      <div className={cn('p-4 text-center text-gray-500', className)}>
        No ferries currently active
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)} data-testid="ferry-list">
      <h3 className="font-semibold text-lg mb-3">
        Active Ferries ({ferries.length})
      </h3>
      
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {ferries.map((ferry) => (
          <div
            key={ferry.id}
            className={cn(
              'p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md',
              selectedFerry === ferry.id
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300'
            )}
            onClick={() => onFerrySelect?.(ferry.id)}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-base">
                    Ferry {ferry.vehicleId}
                  </h4>
                  <span className="text-sm text-gray-500">
                    {ferry.routeId}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn(
                    'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                    getStatusColor(ferry.status)
                  )}>
                    {getStatusIcon(ferry.status)}
                    {getStatusText(ferry.status)}
                  </div>
                  
                  {ferry.occupancyStatus && (
                    <div className="flex items-center gap-1">
                      {getOccupancyIcon(ferry.occupancyStatus)}
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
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
                </div>
                
                <div className="text-xs text-gray-500 mt-2">
                  Updated {formatDistanceToNow(new Date(ferry.timestamp * 1000), { addSuffix: true })}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}