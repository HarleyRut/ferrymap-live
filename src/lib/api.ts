import { FerryPosition, Terminal, ServiceAlert, TripUpdate } from '@/types/ferry';
import { APIResponse, APIError } from '@/types/api';
import { API_ENDPOINTS, API_TIMEOUTS, ERROR_CODES } from './constants';

class APIClient {
  private async fetchWithTimeout(url: string, timeout: number = API_TIMEOUTS.GTFS_REALTIME): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/x-protobuf',
          'User-Agent': 'Brisbane-Ferry-Tracker/1.0.0',
        },
      });
      
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private createAPIError(code: string, message: string, details?: any): APIError {
    return {
      code,
      message,
      details,
      timestamp: Date.now(),
      retryable: code === ERROR_CODES.NETWORK_ERROR || code === ERROR_CODES.TIMEOUT,
    };
  }

  async fetchVehiclePositions(): Promise<APIResponse<FerryPosition[]>> {
    try {
      const response = await this.fetchWithTimeout(API_ENDPOINTS.TRANSLINK_VEHICLE_POSITIONS);
      
      if (!response.ok) {
        throw this.createAPIError(
          ERROR_CODES.API_ERROR,
          `HTTP ${response.status}: ${response.statusText}`,
          { status: response.status, url: API_ENDPOINTS.TRANSLINK_VEHICLE_POSITIONS }
        );
      }

      const buffer = await response.arrayBuffer();
      
      // This will be implemented in the protobuf processing module
      const ferryPositions = await this.parseVehiclePositions(buffer);

      return {
        data: ferryPositions,
        success: true,
        timestamp: Date.now(),
        metadata: {
          lastUpdated: Date.now(),
          source: 'TransLink GTFS-RT',
          cacheHit: false,
        },
      };
    } catch (error) {
      const apiError = error instanceof Error && 'code' in error 
        ? error as unknown as APIError
        : this.createAPIError(ERROR_CODES.UNKNOWN_ERROR, 'Failed to fetch vehicle positions', error);

      return {
        data: [],
        success: false,
        error: apiError.message,
        timestamp: Date.now(),
      };
    }
  }

  async fetchTerminalLocations(): Promise<APIResponse<Terminal[]>> {
    try {
      const response = await this.fetchWithTimeout(
        API_ENDPOINTS.BRISBANE_TERMINALS + '&rows=50',
        API_TIMEOUTS.OPEN_DATA
      );

      if (!response.ok) {
        throw this.createAPIError(
          ERROR_CODES.API_ERROR,
          `HTTP ${response.status}: ${response.statusText}`,
          { status: response.status, url: API_ENDPOINTS.BRISBANE_TERMINALS }
        );
      }

      const data = await response.json();
      const terminals = this.parseBrisbaneOpenData(data);

      return {
        data: terminals,
        success: true,
        timestamp: Date.now(),
        metadata: {
          lastUpdated: Date.now(),
          source: 'Brisbane Open Data',
          cacheHit: false,
        },
      };
    } catch (error) {
      const apiError = error instanceof Error && 'code' in error 
        ? error as unknown as APIError
        : this.createAPIError(ERROR_CODES.UNKNOWN_ERROR, 'Failed to fetch terminal locations', error);

      return {
        data: [],
        success: false,
        error: apiError.message,
        timestamp: Date.now(),
      };
    }
  }

  async fetchTripUpdates(): Promise<APIResponse<TripUpdate[]>> {
    try {
      const response = await this.fetchWithTimeout(API_ENDPOINTS.TRANSLINK_TRIP_UPDATES);
      
      if (!response.ok) {
        throw this.createAPIError(
          ERROR_CODES.API_ERROR,
          `HTTP ${response.status}: ${response.statusText}`,
          { status: response.status, url: API_ENDPOINTS.TRANSLINK_TRIP_UPDATES }
        );
      }

      const buffer = await response.arrayBuffer();
      const tripUpdates = await this.parseTripUpdates(buffer);

      return {
        data: tripUpdates,
        success: true,
        timestamp: Date.now(),
        metadata: {
          lastUpdated: Date.now(),
          source: 'TransLink GTFS-RT',
          cacheHit: false,
        },
      };
    } catch (error) {
      const apiError = error instanceof Error && 'code' in error 
        ? error as unknown as APIError
        : this.createAPIError(ERROR_CODES.UNKNOWN_ERROR, 'Failed to fetch trip updates', error);

      return {
        data: [],
        success: false,
        error: apiError.message,
        timestamp: Date.now(),
      };
    }
  }

  async fetchServiceAlerts(): Promise<APIResponse<ServiceAlert[]>> {
    try {
      const response = await this.fetchWithTimeout(API_ENDPOINTS.TRANSLINK_SERVICE_ALERTS);
      
      if (!response.ok) {
        throw this.createAPIError(
          ERROR_CODES.API_ERROR,
          `HTTP ${response.status}: ${response.statusText}`,
          { status: response.status, url: API_ENDPOINTS.TRANSLINK_SERVICE_ALERTS }
        );
      }

      const buffer = await response.arrayBuffer();
      const serviceAlerts = await this.parseServiceAlerts(buffer);

      return {
        data: serviceAlerts,
        success: true,
        timestamp: Date.now(),
        metadata: {
          lastUpdated: Date.now(),
          source: 'TransLink GTFS-RT',
          cacheHit: false,
        },
      };
    } catch (error) {
      const apiError = error instanceof Error && 'code' in error 
        ? error as unknown as APIError
        : this.createAPIError(ERROR_CODES.UNKNOWN_ERROR, 'Failed to fetch service alerts', error);

      return {
        data: [],
        success: false,
        error: apiError.message,
        timestamp: Date.now(),
      };
    }
  }

  private async parseVehiclePositions(buffer: ArrayBuffer): Promise<FerryPosition[]> {
    const { gtfsParser } = await import('./protobuf/gtfs-parser');
    return gtfsParser.parseVehiclePositions(buffer);
  }

  private async parseTripUpdates(buffer: ArrayBuffer): Promise<TripUpdate[]> {
    const { gtfsParser } = await import('./protobuf/gtfs-parser');
    return gtfsParser.parseTripUpdates(buffer);
  }

  private async parseServiceAlerts(buffer: ArrayBuffer): Promise<ServiceAlert[]> {
    const { gtfsParser } = await import('./protobuf/gtfs-parser');
    return gtfsParser.parseServiceAlerts(buffer);
  }

  private parseBrisbaneOpenData(data: any): Terminal[] {
    if (!data?.records) {
      return [];
    }

    return data.records.map((record: any) => {
      const fields = record.fields || {};
      return {
        id: record.recordid || `terminal_${Date.now()}`,
        name: fields.terminal_name || 'Unknown Terminal',
        latitude: fields.latitude || 0,
        longitude: fields.longitude || 0,
        address: fields.street_address || '',
        suburb: fields.suburb || '',
        accessibility: fields.accessibility === true || fields.accessibility === 'true',
        parking: fields.parking_available === true || fields.parking_available === 'true',
        nearbyBusServices: Array.isArray(fields.nearby_bus_services) 
          ? fields.nearby_bus_services 
          : fields.nearby_bus_services?.split(',') || [],
        serviceType: this.determineServiceType(fields.service_type),
        facilities: Array.isArray(fields.facilities) 
          ? fields.facilities 
          : fields.facilities?.split(',') || [],
      } as Terminal;
    });
  }

  private determineServiceType(serviceType: string): 'CityCat' | 'CityFerry' | 'Both' {
    if (!serviceType) return 'CityCat';
    
    const type = serviceType.toLowerCase();
    if (type.includes('citycat') && type.includes('cityferry')) return 'Both';
    if (type.includes('cityferry')) return 'CityFerry';
    return 'CityCat';
  }
}

export const apiClient = new APIClient();