import { useState, useEffect } from 'react';
import { useFetchWithRetry } from './useFetchWithRetry';
import { mergeCheckIns } from '../lib/mergeCheckIns';
import type { CheckInStats, CheckInEvent } from '../types';

type ConnectionStatus = 'connected' | 'reconnecting' | 'offline';

const WS_URL = 'ws://localhost:3001';
const MAX_CHECKINS = 20;
const MAX_BACKOFF_MS = 10_000;
const OFFLINE_THRESHOLD = 3;

export function useLiveDashboard() {
  const {
    data: restStats,
    loading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useFetchWithRetry<CheckInStats>('/api/stats');

  const [liveStats, setLiveStats] = useState<CheckInStats | null>(null);
  const [checkIns, setCheckIns] = useState<CheckInEvent[]>([]);
  const [checkInsError, setCheckInsError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('reconnecting');

  // Hydrate check-ins from REST once
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/check-ins?limit=20', { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Server error (${res.status})`);
        return res.json();
      })
      .then((data: { checkIns: CheckInEvent[] }) => {
        setCheckIns((prev) => mergeCheckIns(prev, data.checkIns, MAX_CHECKINS));
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setCheckInsError("Couldn't load recent check-ins.");
      });
    return () => controller.abort();
  }, []);

  // WebSocket with reconnect
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let failures = 0;
    let unmounted = false;

    function connect() {
      if (unmounted) return;
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        if (unmounted) return;
        failures = 0;
        setConnectionStatus('connected');
      };

      ws.onmessage = (event) => {
        if (unmounted) return;
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'stats-update') {
            setLiveStats(msg.data);
          } else if (msg.type === 'check-in') {
            setCheckIns((prev) => mergeCheckIns(prev, msg.data, MAX_CHECKINS));
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (unmounted) return;
        scheduleReconnect();
      };

      ws.onerror = () => {
        // onclose fires after onerror; let it handle reconnect
      };
    }

    function scheduleReconnect() {
      failures++;
      setConnectionStatus(failures >= OFFLINE_THRESHOLD ? 'offline' : 'reconnecting');
      const delay = Math.min(1000 * 2 ** (failures - 1), MAX_BACKOFF_MS);
      reconnectTimer = setTimeout(connect, delay);
    }

    connect();

    return () => {
      unmounted = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) {
        ws.onclose = null;
        ws.onerror = null;
        ws.close();
      }
    };
  }, []);

  const stats = liveStats ?? restStats;

  return {
    stats,
    statsLoading,
    statsError,
    refetchStats,
    checkIns,
    checkInsError,
    connectionStatus,
  };
}
