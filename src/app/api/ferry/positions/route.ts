import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/api';
import { cacheManager } from '@/lib/cache';
import { CACHE_TTL } from '@/lib/constants';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    // Check cache first
    const cachedPositions = await cacheManager.getFerryPositions();
    
    if (cachedPositions) {
      return NextResponse.json({
        success: true,
        data: cachedPositions,
        metadata: {
          source: 'cache',
          timestamp: Date.now(),
          cacheHit: true,
        },
      });
    }

    // Fetch fresh data from TransLink API
    const response = await apiClient.fetchVehiclePositions();
    
    if (response.success && response.data.length > 0) {
      // Cache the successful response
      await cacheManager.setFerryPositions(response.data, CACHE_TTL.REAL_TIME_DATA);
    }

    return NextResponse.json(response);
    
  } catch (error) {
    console.error('Ferry positions API error:', error);
    
    return NextResponse.json({
      success: false,
      data: [],
      error: 'Failed to fetch ferry positions',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}

// Handle preflight requests for CORS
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