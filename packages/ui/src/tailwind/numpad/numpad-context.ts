// Generated from components/numpad by scripts/build-tailwind.ts; do not edit.
"use client";

import { type Context, createContext, useContext } from "react";
import type { NumpadLabels } from "./numpad";
import type { NumpadAction } from "./numpad-value";
import type { NumpadSize } from "./numpad-variants";

export interface NumpadContextValue {
  value: string;
  size: NumpadSize;
  locale: string;
  maxLength: number | undefined;
  allowLeadingZeros: boolean;
  disabled: boolean;
  readOnly: boolean;
  labels: NumpadLabels | undefined;
  /** Changes the value as a press of an on-screen key does. */
  press: (action: NumpadAction, event: Event, trigger: HTMLElement | undefined) => void;
}

export const NumpadContext: Context<NumpadContextValue | null> =
  createContext<NumpadContextValue | null>(null);

export function useNumpadContext(): NumpadContextValue {
  const context = useContext(NumpadContext);
  if (!context) throw new Error("OwsemUI: Numpad parts must be placed within <Numpad.Root>.");
  return context;
}

export interface NumpadKeysContextValue {
  /** The id of the key that is the keypad's tab stop; null before the keys are read. */
  stop: string | null;
  setStop: (id: string) => void;
}

export const NumpadKeysContext: Context<NumpadKeysContextValue | null> =
  createContext<NumpadKeysContextValue | null>(null);
