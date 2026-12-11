"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readSession } from "./session";
import { subscribe } from "./store";
import type { DemoSession } from "./types";

/**
 * Loads data through the async store and reloads whenever local marketplace
 * data changes in this tab or another tab. `data` is undefined until the first
 * load so server and client render the same markup.
 */
export function useMarketplaceData<T>(loader: () => Promise<T>, deps: ReadonlyArray<unknown> = []): { data: T | undefined; reload: () => void } {
  const [data, setData] = useState<T>();
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = useCallback(() => {
    let active = true;
    loaderRef.current().then((value) => {
      if (active) setData(value);
    }).catch((error: unknown) => {
      console.warn("[Bokföringsmatchen demo] could not load marketplace data", error);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const cancel = reload();
    const unsubscribe = subscribe(() => { reload(); });
    return () => { cancel(); unsubscribe(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload, ...deps]);

  return { data, reload: () => { reload(); } };
}

/** The demo session, or undefined before hydration. */
export function useDemoSession(): DemoSession | undefined {
  const [session, setSession] = useState<DemoSession>();
  useEffect(() => {
    setSession(readSession());
    return subscribe(() => setSession(readSession()));
  }, []);
  return session;
}
