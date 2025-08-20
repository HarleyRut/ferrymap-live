'use client';

import { ServiceAlert } from '@/types/ferry';
import { cn } from '@/lib/utils';
import { AlertTriangle, Info, AlertCircle, X } from 'lucide-react';

interface ServiceAlertsProps {
  alerts: ServiceAlert[];
  dismissAlert?: (alertId: string) => void;
  className?: string;
}

export default function ServiceAlerts({ alerts, dismissAlert, className }: ServiceAlertsProps) {
  if (alerts.length === 0) {
    return null;
  }

  const getSeverityIcon = (severity: ServiceAlert['severity']) => {
    switch (severity) {
      case 'SEVERE':
        return <AlertTriangle className="w-4 h-4" />;
      case 'WARNING':
        return <AlertCircle className="w-4 h-4" />;
      case 'INFO':
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: ServiceAlert['severity']) => {
    switch (severity) {
      case 'SEVERE':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'WARNING':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'INFO':
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getEffectText = (effect: ServiceAlert['effect']) => {
    switch (effect) {
      case 'NO_SERVICE':
        return 'No Service';
      case 'REDUCED_SERVICE':
        return 'Reduced Service';
      case 'SIGNIFICANT_DELAYS':
        return 'Delays';
      case 'DETOUR':
        return 'Detour';
      case 'MODIFIED_SERVICE':
        return 'Service Changes';
      default:
        return 'Service Alert';
    }
  };

  return (
    <div className={cn('space-y-2', className)} data-testid="service-alerts">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={cn(
            'p-3 rounded-lg border',
            getSeverityColor(alert.severity)
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 flex-1">
              <div className="mt-0.5">
                {getSeverityIcon(alert.severity)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-sm">{alert.title}</h4>
                  <span className="text-xs bg-white bg-opacity-50 px-2 py-1 rounded">
                    {getEffectText(alert.effect)}
                  </span>
                </div>
                
                {alert.description && (
                  <p className="text-sm opacity-90 mb-2">{alert.description}</p>
                )}
                
                {alert.affectedRoutes.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    <span className="text-xs opacity-75">Affects:</span>
                    {alert.affectedRoutes.map((routeId, index) => (
                      <span
                        key={routeId}
                        className="text-xs bg-white bg-opacity-50 px-1.5 py-0.5 rounded"
                      >
                        {routeId}
                      </span>
                    ))}
                  </div>
                )}

                {alert.activePeriods.length > 0 && (
                  <div className="text-xs opacity-75">
                    {alert.activePeriods.map((period, index) => {
                      const startDate = new Date(period.start * 1000);
                      const endDate = period.end ? new Date(period.end * 1000) : null;
                      
                      return (
                        <div key={index}>
                          Active from {startDate.toLocaleDateString()} {startDate.toLocaleTimeString()}
                          {endDate && (
                            <> until {endDate.toLocaleDateString()} {endDate.toLocaleTimeString()}</>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {alert.url && (
                  <a
                    href={alert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs underline opacity-75 hover:opacity-100"
                  >
                    More information
                  </a>
                )}
              </div>
            </div>
            
            {dismissAlert && (
              <button
                onClick={() => dismissAlert(alert.id)}
                className="p-1 hover:bg-white hover:bg-opacity-50 rounded"
                aria-label="Dismiss alert"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}