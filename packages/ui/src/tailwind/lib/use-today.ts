// Generated from core/use-today.ts by scripts/build-tailwind.ts; do not edit.
import { useSyncExternalStore } from "react";
import { dayKey, startOfDay } from "./dates";

const never = () => () => {};
const readToday = () => dayKey(new Date());

/** Today is the browser's: `null` while the server renders and React hydrates its markup, so a
 * page built or served on another day never disagrees with it. */
export function useToday(): Date | null {
  const key = useSyncExternalStore(never, readToday, () => 0);
  return key ? startOfDay(new Date()) : null;
}
