import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/api';
import { cacheManager } from '@/lib/cache';
import { CACHE_TTL } from '@/lib/constants';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    // Check cache first
    const cachedAlerts = await cacheManager.getServiceAlerts();
    
    if (cachedAlerts) {
      return NextResponse.json({
        success: true,
        data: cachedAlerts,
        metadata: {
          source: 'cache',
          timestamp: Date.now(),
          cacheHit: true,
        },
      });
    }

    // Fetch fresh data from TransLink API
    const response = await apiClient.fetchServiceAlerts();
    
    if (response.success) {
      // Cache the response (even if empty, to avoid repeated API calls)
      await cacheManager.setServiceAlerts(response.data, CACHE_TTL.SERVICE_ALERTS);
    }

    return NextResponse.json(response);
    
  } catch (error) {
    console.error('Service alerts API error:', error);
    
    return NextResponse.json({
      success: false,
      data: [],
      error: 'Failed to fetch service alerts',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}