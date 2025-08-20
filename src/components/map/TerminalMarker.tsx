'use client';

import { useMemo } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { DivIcon } from 'leaflet';
import { Terminal } from '@/types/ferry';

interface TerminalMarkerProps {
  terminal: Terminal;
  onClick: () => void;
}

export default function TerminalMarker({ terminal, onClick }: TerminalMarkerProps) {
  
  const terminalIcon = useMemo(() => {
    const color = terminal.serviceType === 'CityCat' ? '#0066CC' : 
                  terminal.serviceType === 'CityFerry' ? '#009933' : '#6B7280';
    
    const svgContent = `
      <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="2" width="16" height="16" fill="${color}" stroke="white" stroke-width="2" rx="2"/>
        <circle cx="10" cy="10" r="3" fill="white"/>
      </svg>
    `;

    return new DivIcon({
      html: svgContent,
      className: 'terminal-marker cursor-pointer',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      popupAnchor: [0, -10],
    });
  }, [terminal.serviceType]);

  return (
    <Marker
      position={[terminal.latitude, terminal.longitude]}
      icon={terminalIcon}
      eventHandlers={{
        click: onClick,
      }}
      data-testid="terminal-marker"
    >
      <Popup>
        <div className="space-y-2 min-w-[250px]">
          <div className="font-semibold text-lg">
            {terminal.name}
          </div>
          
          <div className="space-y-1 text-sm">
            <div>
              <span className="font-medium">Address:</span> {terminal.address}
            </div>
            <div>
              <span className="font-medium">Suburb:</span> {terminal.suburb}
            </div>
            <div>
              <span className="font-medium">Service:</span> {terminal.serviceType}
            </div>
            
            <div className="flex gap-4 pt-2">
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${terminal.accessibility ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                <span className="text-xs">Accessible</span>
              </div>
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${terminal.parking ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                <span className="text-xs">Parking</span>
              </div>
            </div>
            
            {terminal.nearbyBusServices.length > 0 && (
              <div className="border-t pt-2">
                <div className="font-medium text-xs mb-1">Nearby Bus Services:</div>
                <div className="flex flex-wrap gap-1">
                  {terminal.nearbyBusServices.slice(0, 5).map((service, index) => (
                    <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      {service}
                    </span>
                  ))}
                  {terminal.nearbyBusServices.length > 5 && (
                    <span className="text-xs text-gray-500">
                      +{terminal.nearbyBusServices.length - 5} more
                    </span>
                  )}
                </div>
              </div>
            )}
            
            {terminal.facilities.length > 0 && (
              <div className="border-t pt-2">
                <div className="font-medium text-xs mb-1">Facilities:</div>
                <div className="text-xs text-gray-600">
                  {terminal.facilities.slice(0, 3).join(', ')}
                  {terminal.facilities.length > 3 && ` +${terminal.facilities.length - 3} more`}
                </div>
              </div>
            )}
          </div>
        </div>
      </Popup>
    </Marker>
  );
}