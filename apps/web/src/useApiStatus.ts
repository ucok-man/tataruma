import { useEffect, useState } from "react";

export type ApiStatus = "checking" | "ready" | "not_ready" | "unreachable";

const REFRESH_MS = 5000;
const TIMEOUT_MS = 5000;

export function useApiStatus(): ApiStatus {
  const [status, setStatus] = useState<ApiStatus>("checking");

  useEffect(() => {
    const unmounted = new AbortController();
    let timer: number | undefined;

    async function refresh() {
      const next = await fetchStatus(unmounted.signal);
      if (unmounted.signal.aborted) return;
      setStatus(next);
      timer = window.setTimeout(() => void refresh(), REFRESH_MS);
    }

    void refresh();
    return () => {
      unmounted.abort();
      window.clearTimeout(timer);
    };
  }, []);

  return status;
}

async function fetchStatus(signal: AbortSignal): Promise<ApiStatus> {
  try {
    const response = await fetch("/health/ready", {
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
    if (response.ok) return "ready";
    // 502 dan 504 datang dari web server, artinya API sendiri tidak menjawab.
    return response.status === 503 ? "not_ready" : "unreachable";
  } catch {
    return "unreachable";
  }
}
