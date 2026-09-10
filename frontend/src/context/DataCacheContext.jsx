import { createContext, useContext, useRef, useCallback, useMemo } from "react";
import axios from "axios";

const DataCacheContext = createContext(null);

const STALE_TIME = 60000;

export function DataCacheProvider({ children }) {
  // key -> { data, timestamp }. A ref, not state: this must survive the
  // unmount/remount cycle that every route change causes.
  const cache = useRef(new Map());
  // key -> in-progress promise, so two components asking for the same key
  // at the same time share one request instead of firing two.
  const inFlight = useRef(new Map());

  const runFetch = useCallback((key, url, options) => {
    const existing = inFlight.current.get(key);
    if (existing) return existing;

    const promise = axios
      .get(url, options)
      .then((res) => {
        cache.current.set(key, { data: res.data, timestamp: Date.now() });
        return res.data;
      })
      .finally(() => {
        inFlight.current.delete(key);
      });

    inFlight.current.set(key, promise);
    return promise;
  }, []);

  /**
   * Returns { data, cached, isFresh, promise }.
   *   cached + fresh -> data, no promise, no network call
   *   cached + stale -> data now, plus a promise that resolves with the refreshed copy
   *   not cached     -> data: null, cached: false, plus the promise to await
   */
  const fetchWithCache = useCallback(
    (key, url, options) => {
      const entry = cache.current.get(key);

      if (!entry) {
        return {
          data: null,
          cached: false,
          isFresh: false,
          promise: runFetch(key, url, options),
        };
      }

      const isFresh = Date.now() - entry.timestamp < STALE_TIME;

      return {
        data: entry.data,
        cached: true,
        isFresh,
        promise: isFresh ? null : runFetch(key, url, options),
      };
    },
    [runFetch]
  );

  const invalidate = useCallback((key) => {
    cache.current.delete(key);
    inFlight.current.delete(key);
  }, []);

  const value = useMemo(
    () => ({ fetchWithCache, invalidate }),
    [fetchWithCache, invalidate]
  );

  return <DataCacheContext.Provider value={value}>{children}</DataCacheContext.Provider>;
}

export function useDataCache() {
  return useContext(DataCacheContext);
}
