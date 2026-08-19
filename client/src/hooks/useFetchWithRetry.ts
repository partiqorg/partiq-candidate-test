import { useState, useEffect, useCallback, useRef } from 'react';

interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useFetchWithRetry<T>(
  url: string,
  options?: { maxRetries?: number }
): UseFetchResult<T> {
  const maxRetries = options?.maxRetries ?? 3;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (controller.signal.aborted) return;

      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          if (attempt < maxRetries) {
            await new Promise((r) => setTimeout(r, 300 * 2 ** attempt));
            continue;
          }
          throw new Error(`Server error (${res.status})`);
        }
        const json = await res.json();
        if (!controller.signal.aborted) {
          setData(json);
          setLoading(false);
        }
        return;
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (attempt === maxRetries) {
          if (!controller.signal.aborted) {
            setError(err instanceof Error ? err.message : 'Unknown error');
            setLoading(false);
          }
        } else {
          await new Promise((r) => setTimeout(r, 300 * 2 ** attempt));
        }
      }
    }
  }, [url, maxRetries]);

  useEffect(() => {
    fetchData();
    return () => abortRef.current?.abort();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
