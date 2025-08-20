'use client';

import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface StatusIndicatorProps {
  connectionStatus: 'connected' | 'disconnected' | 'reconnecting';
  lastUpdate?: Date | null;
  className?: string;
}

export default function StatusIndicator({
  connectionStatus,
  lastUpdate,
  className,
}: StatusIndicatorProps) {
  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'bg-green-500';
      case 'disconnected':
        return 'bg-red-500';
      case 'reconnecting':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Connected';
      case 'disconnected':
        return 'Disconnected';
      case 'reconnecting':
        return 'Reconnecting...';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className={cn('flex items-center gap-2 text-sm', className)}>
      <div className="flex items-center gap-1">
        <div
          className={cn(
            'w-2 h-2 rounded-full',
            getStatusColor(),
            connectionStatus === 'reconnecting' && 'animate-pulse'
          )}
        />
        <span className="text-gray-700">{getStatusText()}</span>
      </div>
      
      {lastUpdate && connectionStatus === 'connected' && (
        <span className="text-gray-500 text-xs">
          • Updated {formatDistanceToNow(lastUpdate, { addSuffix: true })}
        </span>
      )}
    </div>
  );
}