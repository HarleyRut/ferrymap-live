import * as gtfs from 'gtfs-realtime-bindings';
import { FerryPosition, ServiceAlert, TripUpdate, StopTimeUpdate } from '@/types/ferry';
import { ERROR_CODES } from '../constants';

export class GTFSRealtimeParser {
  
  parseVehiclePositions(buffer: ArrayBuffer): FerryPosition[] {
    try {
      const feed = gtfs.transit_realtime.FeedMessage.decode(new Uint8Array(buffer));
      const ferryPositions: FerryPosition[] = [];
      
      // Debug: Log all route IDs to understand the data
      const allRouteIds = new Set<string>();
      
      for (const entity of feed.entity) {
        if (entity.vehicle && entity.vehicle.trip?.routeId) {
          allRouteIds.add(entity.vehicle.trip.routeId);
        }
        
        if (entity.vehicle && this.isFerryVehicle(entity.vehicle)) {
          const ferryPosition = this.transformVehiclePosition(entity);
          if (ferryPosition) {
            ferryPositions.push(ferryPosition);
          }
        }
      }
      
      // Log route IDs for debugging (more comprehensive)
      const routeIdArray = Array.from(allRouteIds).sort();
      console.log('All route IDs from GTFS-RT feed:', routeIdArray.slice(0, 50));
      console.log('Total routes in feed:', allRouteIds.size);
      console.log('Ferry positions found:', ferryPositions.length);
      
      // Also log any vehicles that might be ferries for debugging
      if (ferryPositions.length === 0) {
        console.log('No ferries found. Checking for potential ferry vehicles...');
        for (const entity of feed.entity) {
          if (entity.vehicle && entity.vehicle.trip?.routeId) {
            const routeId = entity.vehicle.trip.routeId;
            const vehicleId = entity.vehicle.vehicle?.id || '';
            
            // Log any route that might be a ferry
            if (routeId.includes('25') || vehicleId.toLowerCase().includes('ferry') || vehicleId.toLowerCase().includes('cat')) {
              console.log('Potential ferry vehicle:', { routeId, vehicleId });
            }
          }
        }
      }

      return ferryPositions;
    } catch (error) {
      console.error('Error parsing vehicle positions:', error);
      throw new Error(`${ERROR_CODES.PARSE_ERROR}: Failed to parse vehicle positions`);
    }
  }

  parseTripUpdates(buffer: ArrayBuffer): TripUpdate[] {
    try {
      const feed = gtfs.transit_realtime.FeedMessage.decode(new Uint8Array(buffer));
      const tripUpdates: TripUpdate[] = [];

      for (const entity of feed.entity) {
        if (entity.tripUpdate && this.isFerryTrip(entity.tripUpdate)) {
          const tripUpdate = this.transformTripUpdate(entity);
          if (tripUpdate) {
            tripUpdates.push(tripUpdate);
          }
        }
      }

      return tripUpdates;
    } catch (error) {
      console.error('Error parsing trip updates:', error);
      throw new Error(`${ERROR_CODES.PARSE_ERROR}: Failed to parse trip updates`);
    }
  }

  parseServiceAlerts(buffer: ArrayBuffer): ServiceAlert[] {
    try {
      const feed = gtfs.transit_realtime.FeedMessage.decode(new Uint8Array(buffer));
      const serviceAlerts: ServiceAlert[] = [];

      for (const entity of feed.entity) {
        if (entity.alert && this.isFerryAlert(entity.alert)) {
          const serviceAlert = this.transformServiceAlert(entity);
          if (serviceAlert) {
            serviceAlerts.push(serviceAlert);
          }
        }
      }

      return serviceAlerts;
    } catch (error) {
      console.error('Error parsing service alerts:', error);
      throw new Error(`${ERROR_CODES.PARSE_ERROR}: Failed to parse service alerts`);
    }
  }

  private isFerryVehicle(vehicle: any): boolean {
    // Check if the vehicle is a ferry based on route ID or vehicle ID patterns
    const routeId = vehicle.trip?.routeId || '';
    const vehicleId = vehicle.vehicle?.id || '';
    
    // Known Brisbane ferry route IDs from GTFS-RT data analysis
    // Routes in the 250s series appear to be ferries based on the feed
    const ferryRoutePattern250s = /^25[0-9]-\d+$/; // Matches 250-4261, 252-4261, etc.
    const isKnownFerryRoute = ferryRoutePattern250s.test(routeId);
    
    // Brisbane ferry routes are specifically F1, F21, etc.
    const ferryRoutePattern = /^F\d+$/; // Matches F1, F21, F2, etc.
    const isValidFerryRoute = ferryRoutePattern.test(routeId);
    
    // Also check for explicit ferry/citycat mentions
    const containsFerryKeywords = routeId.toLowerCase().includes('ferry') || 
                                  routeId.toLowerCase().includes('citycat') ||
                                  vehicleId.toLowerCase().includes('ferry') ||
                                  vehicleId.toLowerCase().includes('cat');
    
    // Check vehicle ID patterns (ferries might have specific naming)
    const ferryVehiclePattern = /ferry|cat|boat|vessel/i;
    const hasFerryVehicleId = ferryVehiclePattern.test(vehicleId);
    
    // Additional check: exclude obvious bus routes (numbers with dashes, GCR patterns)
    // But DON'T exclude ferry routes in the 250s series
    const isBusRoute = (/^\d+-\d+$/.test(routeId) && !ferryRoutePattern250s.test(routeId)) || 
                       /^GCR\d+/.test(routeId) || 
                       /^\d{3,}$/.test(routeId);
    
    // Debug logging for ferry detection
    if (isKnownFerryRoute || isValidFerryRoute || containsFerryKeywords || hasFerryVehicleId) {
      console.log('Ferry vehicle detected:', { routeId, vehicleId, isKnownFerryRoute, isValidFerryRoute, containsFerryKeywords, hasFerryVehicleId, isBusRoute });
    }
    
    return (isKnownFerryRoute || isValidFerryRoute || containsFerryKeywords || hasFerryVehicleId) && !isBusRoute;
  }

  private isFerryTrip(tripUpdate: any): boolean {
    const routeId = tripUpdate.trip?.routeId || '';
    return this.isFerryVehicle({ trip: tripUpdate.trip });
  }

  private isFerryAlert(alert: any): boolean {
    // Check if alert affects ferry services
    if (!alert.informedEntity || alert.informedEntity.length === 0) {
      return false;
    }

    return alert.informedEntity.some((entity: any) => {
      const routeId = entity.routeId || '';
      return routeId.toLowerCase().includes('ferry') || 
             routeId.toLowerCase().includes('citycat') ||
             routeId.startsWith('F');
    });
  }

  private transformVehiclePosition(entity: any): FerryPosition | null {
    const vehicle = entity.vehicle;
    if (!vehicle || !vehicle.position) {
      return null;
    }

    const trip = vehicle.trip;
    const position = vehicle.position;
    
    return {
      id: entity.id || `ferry_${Date.now()}`,
      vehicleId: vehicle.vehicle?.id || 'unknown',
      routeId: trip?.routeId || 'unknown',
      tripId: trip?.tripId || 'unknown',
      latitude: position.latitude || 0,
      longitude: position.longitude || 0,
      bearing: position.bearing,
      speed: position.speed,
      timestamp: vehicle.timestamp || Date.now() / 1000,
      status: this.mapVehicleStatus(vehicle.currentStatus),
      occupancyStatus: this.mapOccupancyStatus(vehicle.occupancyStatus),
    };
  }

  private transformTripUpdate(entity: any): TripUpdate | null {
    const tripUpdate = entity.tripUpdate;
    if (!tripUpdate || !tripUpdate.trip) {
      return null;
    }

    const stopTimeUpdates: StopTimeUpdate[] = (tripUpdate.stopTimeUpdate || []).map((stu: any) => ({
      stopId: stu.stopId || '',
      stopSequence: stu.stopSequence || 0,
      arrival: stu.arrival ? {
        time: stu.arrival.time || 0,
        delay: stu.arrival.delay,
        uncertainty: stu.arrival.uncertainty,
      } : undefined,
      departure: stu.departure ? {
        time: stu.departure.time || 0,
        delay: stu.departure.delay,
        uncertainty: stu.departure.uncertainty,
      } : undefined,
      scheduleRelationship: this.mapScheduleRelationship(stu.scheduleRelationship),
    }));

    return {
      tripId: tripUpdate.trip.tripId || 'unknown',
      routeId: tripUpdate.trip.routeId || 'unknown',
      vehicleId: tripUpdate.vehicle?.id,
      timestamp: tripUpdate.timestamp || Date.now() / 1000,
      delay: tripUpdate.delay,
      stopTimeUpdates,
    };
  }

  private transformServiceAlert(entity: any): ServiceAlert | null {
    const alert = entity.alert;
    if (!alert) {
      return null;
    }

    const activePeriods = (alert.activePeriod || []).map((period: any) => ({
      start: period.start || 0,
      end: period.end,
    }));

    const affectedRoutes = (alert.informedEntity || [])
      .map((entity: any) => entity.routeId)
      .filter((routeId: string) => routeId);

    return {
      id: entity.id || `alert_${Date.now()}`,
      title: this.extractTranslatedText(alert.headerText) || 'Service Alert',
      description: this.extractTranslatedText(alert.descriptionText) || '',
      severity: this.mapSeverityLevel(alert.severityLevel),
      effect: this.mapEffect(alert.effect),
      cause: this.mapCause(alert.cause),
      activePeriods,
      affectedRoutes,
      url: this.extractTranslatedText(alert.url),
    };
  }

  private mapVehicleStatus(status: any): 'IN_TRANSIT' | 'STOPPED_AT_STATION' | 'INCOMING_AT_STATION' {
    switch (status) {
      case gtfs.transit_realtime.VehiclePosition.VehicleStopStatus.STOPPED_AT:
        return 'STOPPED_AT_STATION';
      case gtfs.transit_realtime.VehiclePosition.VehicleStopStatus.IN_TRANSIT_TO:
        return 'IN_TRANSIT';
      case gtfs.transit_realtime.VehiclePosition.VehicleStopStatus.INCOMING_AT:
        return 'INCOMING_AT_STATION';
      default:
        return 'IN_TRANSIT';
    }
  }

  private mapOccupancyStatus(status: any): FerryPosition['occupancyStatus'] {
    switch (status) {
      case gtfs.transit_realtime.VehiclePosition.OccupancyStatus.EMPTY:
        return 'EMPTY';
      case gtfs.transit_realtime.VehiclePosition.OccupancyStatus.MANY_SEATS_AVAILABLE:
        return 'MANY_SEATS_AVAILABLE';
      case gtfs.transit_realtime.VehiclePosition.OccupancyStatus.FEW_SEATS_AVAILABLE:
        return 'FEW_SEATS_AVAILABLE';
      case gtfs.transit_realtime.VehiclePosition.OccupancyStatus.STANDING_ROOM_ONLY:
        return 'STANDING_ROOM_ONLY';
      case gtfs.transit_realtime.VehiclePosition.OccupancyStatus.CRUSHED_STANDING_ROOM_ONLY:
        return 'CRUSHED_STANDING_ROOM_ONLY';
      case gtfs.transit_realtime.VehiclePosition.OccupancyStatus.FULL:
        return 'FULL';
      case gtfs.transit_realtime.VehiclePosition.OccupancyStatus.NOT_ACCEPTING_PASSENGERS:
        return 'NOT_ACCEPTING_PASSENGERS';
      default:
        return undefined;
    }
  }

  private mapScheduleRelationship(relationship: any): StopTimeUpdate['scheduleRelationship'] {
    switch (relationship) {
      case gtfs.transit_realtime.TripUpdate.StopTimeUpdate.ScheduleRelationship.SCHEDULED:
        return 'SCHEDULED';
      case gtfs.transit_realtime.TripUpdate.StopTimeUpdate.ScheduleRelationship.SKIPPED:
        return 'SKIPPED';
      case gtfs.transit_realtime.TripUpdate.StopTimeUpdate.ScheduleRelationship.NO_DATA:
        return 'NO_DATA';
      case gtfs.transit_realtime.TripUpdate.StopTimeUpdate.ScheduleRelationship.UNSCHEDULED:
        return 'UNSCHEDULED';
      default:
        return 'SCHEDULED';
    }
  }

  private mapSeverityLevel(level: any): ServiceAlert['severity'] {
    switch (level) {
      case gtfs.transit_realtime.Alert.SeverityLevel.INFO:
        return 'INFO';
      case gtfs.transit_realtime.Alert.SeverityLevel.WARNING:
        return 'WARNING';
      case gtfs.transit_realtime.Alert.SeverityLevel.SEVERE:
        return 'SEVERE';
      default:
        return 'INFO';
    }
  }

  private mapEffect(effect: any): ServiceAlert['effect'] {
    switch (effect) {
      case gtfs.transit_realtime.Alert.Effect.NO_SERVICE:
        return 'NO_SERVICE';
      case gtfs.transit_realtime.Alert.Effect.REDUCED_SERVICE:
        return 'REDUCED_SERVICE';
      case gtfs.transit_realtime.Alert.Effect.SIGNIFICANT_DELAYS:
        return 'SIGNIFICANT_DELAYS';
      case gtfs.transit_realtime.Alert.Effect.DETOUR:
        return 'DETOUR';
      case gtfs.transit_realtime.Alert.Effect.ADDITIONAL_SERVICE:
        return 'ADDITIONAL_SERVICE';
      case gtfs.transit_realtime.Alert.Effect.MODIFIED_SERVICE:
        return 'MODIFIED_SERVICE';
      case gtfs.transit_realtime.Alert.Effect.OTHER_EFFECT:
        return 'OTHER_EFFECT';
      case gtfs.transit_realtime.Alert.Effect.UNKNOWN_EFFECT:
        return 'UNKNOWN_EFFECT';
      case gtfs.transit_realtime.Alert.Effect.STOP_MOVED:
        return 'STOP_MOVED';
      default:
        return 'UNKNOWN_EFFECT';
    }
  }

  private mapCause(cause: any): ServiceAlert['cause'] {
    switch (cause) {
      case gtfs.transit_realtime.Alert.Cause.UNKNOWN_CAUSE:
        return 'UNKNOWN_CAUSE';
      case gtfs.transit_realtime.Alert.Cause.OTHER_CAUSE:
        return 'OTHER_CAUSE';
      case gtfs.transit_realtime.Alert.Cause.TECHNICAL_PROBLEM:
        return 'TECHNICAL_PROBLEM';
      case gtfs.transit_realtime.Alert.Cause.STRIKE:
        return 'STRIKE';
      case gtfs.transit_realtime.Alert.Cause.DEMONSTRATION:
        return 'DEMONSTRATION';
      case gtfs.transit_realtime.Alert.Cause.ACCIDENT:
        return 'ACCIDENT';
      case gtfs.transit_realtime.Alert.Cause.HOLIDAY:
        return 'HOLIDAY';
      case gtfs.transit_realtime.Alert.Cause.WEATHER:
        return 'WEATHER';
      case gtfs.transit_realtime.Alert.Cause.MAINTENANCE:
        return 'MAINTENANCE';
      case gtfs.transit_realtime.Alert.Cause.CONSTRUCTION:
        return 'CONSTRUCTION';
      case gtfs.transit_realtime.Alert.Cause.POLICE_ACTIVITY:
        return 'POLICE_ACTIVITY';
      case gtfs.transit_realtime.Alert.Cause.MEDICAL_EMERGENCY:
        return 'MEDICAL_EMERGENCY';
      default:
        return 'UNKNOWN_CAUSE';
    }
  }

  private extractTranslatedText(translatedText: any): string | undefined {
    if (!translatedText || !translatedText.translation || translatedText.translation.length === 0) {
      return undefined;
    }

    // Try to find English translation first
    const englishTranslation = translatedText.translation.find((t: any) => 
      t.language === 'en' || t.language === 'en-AU'
    );

    if (englishTranslation) {
      return englishTranslation.text;
    }

    // Fall back to first available translation
    return translatedText.translation[0]?.text;
  }
}

export const gtfsParser = new GTFSRealtimeParser();