// Generated from core/ticker.ts by scripts/build-tailwind.ts; do not edit.
// One timer for the page: it sleeps until the first subscriber's text is due to change, not on a
// fixed tick, sleeps too while the document is hidden, and is gone with the last subscriber.

/** Given the time, updates what it draws and returns when that next changes (Infinity: never). */
export type Tick = (now: number) => number;

/** The longest delay a timer takes. */
const LONGEST = 2_147_483_647;

const due = new Map<Tick, number>();
let timer: ReturnType<typeof setTimeout> | undefined;

function sleep(): void {
  clearTimeout(timer);
  timer = undefined;
  if (due.size === 0 || document.hidden) return;
  const next = Math.min(...due.values());
  if (next === Number.POSITIVE_INFINITY) return;
  timer = setTimeout(wake, Math.min(LONGEST, Math.max(0, next - Date.now())));
}

function wake(): void {
  const now = Date.now();
  for (const [tick, at] of due) if (at <= now) due.set(tick, tick(now));
  sleep();
}

function onVisibility(): void {
  if (!document.hidden) wake();
  else sleep();
}

/** Calls `tick` now, then whenever it asks. Returns what unsubscribes it. */
export function subscribeTick(tick: Tick): () => void {
  if (due.size === 0) document.addEventListener("visibilitychange", onVisibility);
  due.set(tick, tick(Date.now()));
  sleep();
  return () => {
    due.delete(tick);
    if (due.size === 0) document.removeEventListener("visibilitychange", onVisibility);
    sleep();
  };
}
