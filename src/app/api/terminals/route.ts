import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/api';
import { cacheManager } from '@/lib/cache';
import { CACHE_TTL } from '@/lib/constants';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    // Check cache first
    const cachedTerminals = await cacheManager.getTerminals();
    
    if (cachedTerminals) {
      return NextResponse.json({
        success: true,
        data: cachedTerminals,
        metadata: {
          source: 'cache',
          timestamp: Date.now(),
          cacheHit: true,
        },
      });
    }

    // Fetch fresh data from Brisbane Open Data API
    const response = await apiClient.fetchTerminalLocations();
    
    if (response.success && response.data.length > 0) {
      // Cache the successful response for a longer period
      await cacheManager.setTerminals(response.data, CACHE_TTL.TERMINALS);
    }

    return NextResponse.json(response);
    
  } catch (error) {
    console.error('Terminals API error:', error);
    
    return NextResponse.json({
      success: false,
      data: [],
      error: 'Failed to fetch terminal locations',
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