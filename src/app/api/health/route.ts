import { NextRequest, NextResponse } from 'next/server';
import { cacheManager } from '@/lib/cache';
import { API_ENDPOINTS, API_TIMEOUTS } from '@/lib/constants';

export const runtime = 'edge';

interface HealthCheck {
  name: string;
  status: 'healthy' | 'unhealthy' | 'degraded';
  responseTime?: number;
  error?: string;
}

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const checks: HealthCheck[] = [];
  
  try {
    // Check cache connectivity
    const cacheCheck = await checkCache();
    checks.push(cacheCheck);

    // Check TransLink API connectivity
    const translinkCheck = await checkTransLinkAPI();
    checks.push(translinkCheck);

    // Check Brisbane Open Data API connectivity
    const openDataCheck = await checkBrisbaneOpenData();
    checks.push(openDataCheck);

    // Determine overall health
    const healthyCount = checks.filter(check => check.status === 'healthy').length;
    const degradedCount = checks.filter(check => check.status === 'degraded').length;
    const unhealthyCount = checks.filter(check => check.status === 'unhealthy').length;

    let overallStatus: 'healthy' | 'degraded' | 'unhealthy';
    if (unhealthyCount > 0) {
      overallStatus = 'unhealthy';
    } else if (degradedCount > 0) {
      overallStatus = 'degraded';
    } else {
      overallStatus = 'healthy';
    }

    const responseTime = Date.now() - startTime;

    return NextResponse.json({
      status: overallStatus,
      timestamp: new Date().toISOString(),
      responseTime,
      checks,
      uptime: null, // Edge runtime doesn't support process.uptime
      version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
    }, {
      status: overallStatus === 'healthy' ? 200 : overallStatus === 'degraded' ? 200 : 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });

  } catch (error) {
    console.error('Health check error:', error);
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      responseTime: Date.now() - startTime,
      error: 'Health check failed',
      checks,
      uptime: null, // Edge runtime doesn't support process.uptime
      version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
    }, { 
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });
  }
}

async function checkCache(): Promise<HealthCheck> {
  const startTime = Date.now();
  
  try {
    const cacheInfo = await cacheManager.getCacheInfo();
    const responseTime = Date.now() - startTime;
    
    if (cacheInfo.connected) {
      return {
        name: 'cache',
        status: 'healthy',
        responseTime,
      };
    } else {
      return {
        name: 'cache',
        status: 'degraded',
        responseTime,
        error: 'Cache not connected, using fallback',
      };
    }
  } catch (error) {
    return {
      name: 'cache',
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function checkTransLinkAPI(): Promise<HealthCheck> {
  const startTime = Date.now();
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUTS.HEALTH_CHECK);

    const response = await fetch(API_ENDPOINTS.TRANSLINK_VEHICLE_POSITIONS, {
      method: 'HEAD',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Brisbane-Ferry-Tracker-HealthCheck/1.0.0',
      },
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    if (response.ok) {
      return {
        name: 'translink_api',
        status: 'healthy',
        responseTime,
      };
    } else {
      return {
        name: 'translink_api',
        status: response.status < 500 ? 'degraded' : 'unhealthy',
        responseTime,
        error: `HTTP ${response.status}`,
      };
    }
  } catch (error) {
    return {
      name: 'translink_api',
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function checkBrisbaneOpenData(): Promise<HealthCheck> {
  const startTime = Date.now();
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUTS.HEALTH_CHECK);

    const response = await fetch(API_ENDPOINTS.BRISBANE_TERMINALS + '&rows=1', {
      method: 'HEAD',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Brisbane-Ferry-Tracker-HealthCheck/1.0.0',
      },
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    if (response.ok) {
      return {
        name: 'brisbane_opendata',
        status: 'healthy',
        responseTime,
      };
    } else {
      return {
        name: 'brisbane_opendata',
        status: response.status < 500 ? 'degraded' : 'unhealthy',
        responseTime,
        error: `HTTP ${response.status}`,
      };
    }
  } catch (error) {
    return {
      name: 'brisbane_opendata',
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}