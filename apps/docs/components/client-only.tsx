"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Draws its children in the browser only: for a demo built from the reader's clock, which the
 * server's HTML could not match.
 */
export function ClientOnly({ children }: { children: ReactNode }) {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
    ? children
    : null;
}
