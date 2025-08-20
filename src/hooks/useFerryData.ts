'use client';

import { useState, useEffect, useCallback } from 'react';
import { FerryPosition, Terminal, ServiceAlert } from '@/types/ferry';
import { UPDATE_INTERVALS } from '@/lib/constants';

interface FerryDataState {
  ferries: FerryPosition[];
  terminals: Terminal[];
  alerts: ServiceAlert[];
  loading: boolean;
  error: string | null;
  lastUpdate: Date | null;
}

interface UseFerryDataOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export function useFerryData(options: UseFerryDataOptions = {}) {
  const { autoRefresh = true, refreshInterval = UPDATE_INTERVALS.FERRY_POSITIONS } = options;
  
  const [state, setState] = useState<FerryDataState>({
    ferries: [],
    terminals: [],
    alerts: [],
    loading: true,
    error: null,
    lastUpdate: null,
  });

  const fetchFerryPositions = useCallback(async (): Promise<FerryPosition[]> => {
    try {
      const response = await fetch('/api/ferry/positions');
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch ferry positions');
      }
      
      return data.data;
    } catch (error) {
      console.error('Error fetching ferry positions:', error);
      throw error;
    }
  }, []);

  const fetchTerminals = useCallback(async (): Promise<Terminal[]> => {
    try {
      const response = await fetch('/api/terminals');
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch terminals');
      }
      
      return data.data;
    } catch (error) {
      console.error('Error fetching terminals:', error);
      throw error;
    }
  }, []);

  const fetchServiceAlerts = useCallback(async (): Promise<ServiceAlert[]> => {
    try {
      const response = await fetch('/api/ferry/alerts');
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch service alerts');
      }
      
      return data.data;
    } catch (error) {
      console.error('Error fetching service alerts:', error);
      throw error;
    }
  }, []);

  const refreshData = useCallback(async (showLoading = false) => {
    if (showLoading) {
      setState(prev => ({ ...prev, loading: true, error: null }));
    }

    try {
      // Fetch all data in parallel
      const [ferries, terminals, alerts] = await Promise.allSettled([
        fetchFerryPositions(),
        fetchTerminals(),
        fetchServiceAlerts(),
      ]);

      setState(prev => ({
        ...prev,
        ferries: ferries.status === 'fulfilled' ? ferries.value : prev.ferries,
        terminals: terminals.status === 'fulfilled' ? terminals.value : prev.terminals,
        alerts: alerts.status === 'fulfilled' ? alerts.value : prev.alerts,
        loading: false,
        error: null,
        lastUpdate: new Date(),
      }));

      // Log any individual failures
      if (ferries.status === 'rejected') {
        console.error('Failed to fetch ferry positions:', ferries.reason);
      }
      if (terminals.status === 'rejected') {
        console.error('Failed to fetch terminals:', terminals.reason);
      }
      if (alerts.status === 'rejected') {
        console.error('Failed to fetch service alerts:', alerts.reason);
      }

    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      }));
    }
  }, [fetchFerryPositions, fetchTerminals, fetchServiceAlerts]);

  const refreshFerryPositions = useCallback(async () => {
    try {
      const ferries = await fetchFerryPositions();
      setState(prev => ({
        ...prev,
        ferries,
        lastUpdate: new Date(),
        error: null,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to refresh ferry positions',
      }));
    }
  }, [fetchFerryPositions]);

  // Initial data load
  useEffect(() => {
    refreshData(true);
  }, [refreshData]);

  // Auto-refresh ferry positions
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      refreshFerryPositions();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, refreshFerryPositions]);

  // Visibility change handling - refresh when tab becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && autoRefresh) {
        refreshFerryPositions();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [autoRefresh, refreshFerryPositions]);

  return {
    ...state,
    refreshData: () => refreshData(true),
    refreshFerryPositions,
  };
}