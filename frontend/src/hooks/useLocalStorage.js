"use client";

import { useCallback, useSyncExternalStore } from "react";

export function useLocalStorage(key, initialValue) {
  const subscribe = useCallback(
    (onStoreChange) => {
      const handler = (event) => {
        if (!event.key || event.key === key) {
          onStoreChange();
        }
      };
      window.addEventListener("storage", handler);
      window.addEventListener(`local-storage:${key}`, handler);
      return () => {
        window.removeEventListener("storage", handler);
        window.removeEventListener(`local-storage:${key}`, handler);
      };
    },
    [key]
  );

  const getSnapshot = useCallback(() => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }, [key]);

  const rawValue = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => null
  );

  let value = initialValue;
  if (rawValue !== null) {
    try {
      value = JSON.parse(rawValue);
    } catch {
      value = initialValue;
    }
  }

  const setValue = useCallback(
    (valueOrUpdater) => {
      try {
        const currentRaw = window.localStorage.getItem(key);
        const current = currentRaw ? JSON.parse(currentRaw) : initialValue;
        const nextValue =
          typeof valueOrUpdater === "function"
            ? valueOrUpdater(current)
            : valueOrUpdater;
        window.localStorage.setItem(key, JSON.stringify(nextValue));
        window.dispatchEvent(new Event(`local-storage:${key}`));
      } catch {
        // Ignore storage errors
      }
    },
    [key, initialValue]
  );

  return [value, setValue];
}
