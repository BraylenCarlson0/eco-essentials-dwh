import { useCallback, useEffect, useState } from 'react';

export function useApi(path) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    fetch(path, { signal: controller.signal })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok) throw new Error(body?.error || `Could not reach the data service (HTTP ${res.status})`);
        setState({ data: body, loading: false, error: null });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        const message = err instanceof TypeError ? 'Could not reach the data service' : err.message;
        setState({ data: null, loading: false, error: message });
      });
    return () => controller.abort();
  }, [path, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
