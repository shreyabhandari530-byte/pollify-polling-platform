import { useEffect, useRef } from 'react';

/**
 * Run a callback on a fixed interval without recreating the timer when the callback changes.
 */
export function usePollingInterval(callback, delayMs, enabled = true) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled || !delayMs) return undefined;
    const timer = setInterval(() => {
      savedCallback.current();
    }, delayMs);
    return () => clearInterval(timer);
  }, [delayMs, enabled]);
}
