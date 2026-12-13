import { useCallback, useReducer, useState } from "react";
import { useFocusEffect } from "expo-router";

type Load<T> = (path: string, signal: AbortSignal) => Promise<T>;

/** Keep successful data across blur. Restart interrupted and failed requests on focus. */
export function useTmdbQuery<T>(path: string | null, load: Load<T>, delay = 0) {
  const [result, setResult] = useState<{ key: string; data: T } | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [attempt, retry] = useReducer((n: number) => n + 1, 0);
  const key = `${attempt}:${path}`;
  const loaded = result !== null && result.key === key;

  useFocusEffect(useCallback(() => {
    if (loaded) return;
    setResult(null);
    setFailedKey(null);
    if (!path) return;
    const controller = new AbortController();
    const { signal } = controller;
    const run = () => {
      load(path, signal).then(
        (data) => { if (!signal.aborted) setResult({ key, data }); },
        () => { if (!signal.aborted) setFailedKey(key); },
      );
    };
    const timer = delay ? setTimeout(run, delay) : undefined;
    if (!delay) run();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, load, loaded, delay, key]));

  const error = failedKey === key;
  return { data: loaded ? result.data : null, error, loading: !!path && !loaded && !error, retry };
}
