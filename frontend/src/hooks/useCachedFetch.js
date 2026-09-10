import { useState, useEffect } from "react";
import { useDataCache } from "../context/DataCacheContext";

/**
 * Page-level data fetching against the shared cache.
 * `loading` is true only when there is nothing to show yet — a stale-but-cached
 * value renders immediately while it refreshes underneath.
 *
 * `options` is deliberately not a dependency: callers pass an object literal
 * (e.g. auth headers), which would be a new identity every render and re-fetch
 * forever. Vary the `key` instead when the request itself changes.
 *
 * Pass a falsy `url` to skip fetching entirely — for requests that can't run
 * yet, such as an authenticated one before the token exists.
 */
export function useCachedFetch(key, url, options) {
  const { fetchWithCache } = useDataCache();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    if (!url) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    const { data: cachedData, cached, promise } = fetchWithCache(key, url, options);

    // Reset when the key changes, so a new seller profile never flashes the
    // previous seller's data while it loads.
    setError(null);
    setData(cached ? cachedData : null);
    setLoading(!cached);

    if (promise) {
      promise
        .then((fresh) => {
          if (cancelled) return;
          setData(fresh);
          setLoading(false);
        })
        .catch((err) => {
          if (cancelled) return;
          setError(err);
          setLoading(false);
        });
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, url]);

  return { data, loading, error };
}
