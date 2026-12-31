import { useState, useEffect } from "react";

export function useUrlParam(key: string, fallback: string) {
  const [value, setValue] = useState(() => {
    return new URLSearchParams(window.location.search).get(key) ?? fallback;
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (value && value !== fallback) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ""}`;
    window.history.replaceState(null, "", next);
  }, [key, value, fallback]);

  return [value, setValue] as const;
}