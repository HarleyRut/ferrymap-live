'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useFerryData } from '@/hooks/useFerryData';
import { FerryPosition } from '@/types/ferry';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import StatusIndicator from '@/components/ui/StatusIndicator';
import FerryList from '@/components/ferry/FerryList';
import ServiceAlerts from '@/components/ferry/ServiceAlerts';
import { RefreshCw } from 'lucide-react';

// Dynamically import map to avoid SSR issues
const MapContainer = dynamic(() => import('@/components/map/MapContainer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <LoadingSpinner size="lg" />
    </div>
  ),
});

export default function Home() {
  const [selectedFerry, setSelectedFerry] = useState<string | null>(null);
  const { ferries, terminals, alerts, loading, error, lastUpdate, refreshData } = useFerryData();

  const handleFerrySelect = (ferryId: string) => {
    setSelectedFerry(ferryId === selectedFerry ? null : ferryId);
  };

  if (loading && ferries.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-600">Loading Brisbane ferry data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Brisbane CityCat Live Tracker
            </h1>
            <p className="text-sm text-gray-600">
              Real-time ferry positions and schedules
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <StatusIndicator
              connectionStatus={error ? 'disconnected' : 'connected'}
              lastUpdate={lastUpdate}
            />
            
            <button
              onClick={() => refreshData()}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-red-700">
                Error loading ferry data: {error}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Service Alerts */}
      {alerts.length > 0 && (
        <div className="bg-gray-50 px-4 py-2 border-b">
          <ServiceAlerts alerts={alerts} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            ferries={ferries}
            terminals={terminals}
            selectedFerry={selectedFerry}
            onFerrySelect={handleFerrySelect}
            className="w-full h-full"
          />
        </div>

        {/* Sidebar */}
        <div className="w-80 bg-white border-l border-gray-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b">
            <h2 className="font-semibold text-lg">Live Ferry Information</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <FerryList
              ferries={ferries}
              selectedFerry={selectedFerry}
              onFerrySelect={handleFerrySelect}
            />

            {ferries.length === 0 && !loading && (
              <div className="text-center text-gray-500 py-8">
                <p>No active ferries found</p>
                <p className="text-sm mt-1">
                  Try refreshing or check back later
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Ferry Panel */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 transform translate-y-full transition-transform">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Ferry Information</h3>
            <button className="text-gray-400">
              Close
            </button>
          </div>
          
          <FerryList
            ferries={ferries}
            selectedFerry={selectedFerry}
            onFerrySelect={handleFerrySelect}
            className="max-h-60"
          />
        </div>
      </div>
    </div>
  );
}
