import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

export function useFetch(endpoint, immediate = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(immediate && endpoint));
  const [error, setError] = useState('');
  const execute = useCallback(async (overrideEndpoint) => {
    const target = overrideEndpoint || endpoint;
    if (!target) return null;
    setLoading(true);
    setError('');
    try {
      const result = await apiFetch(target);
      setData(result);
      return result;
    } catch (requestError) {
      setError(requestError.message);
      return null;
    } finally { setLoading(false); }
  }, [endpoint]);
  useEffect(() => { if (immediate && endpoint) execute(); }, [execute, endpoint, immediate]);
  return { data, setData, loading, error, refetch: execute };
}
