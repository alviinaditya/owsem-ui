// Generated from core/use-exit.ts by scripts/build-tailwind.ts; do not edit.
import { type RefObject, useRef, useState } from "react";
import { useBeforePaint } from "./use-before-paint";

/**
 * Keeps a part mounted after `shown` ends, while the animation that leaving starts on `ref`'s
 * element runs. With none, such as with reduced motion, it goes before the next paint.
 */
export function useExit<T extends Element>(
  shown: boolean,
): { mounted: boolean; leaving: boolean; ref: RefObject<T | null> } {
  const ref = useRef<T>(null);
  const [kept, setKept] = useState(shown);
  if (shown && !kept) setKept(true);
  const leaving = kept && !shown;

  useBeforePaint(() => {
    if (!leaving) return;
    const running = ref.current?.getAnimations() ?? [];
    if (running.length === 0) {
      setKept(false);
      return;
    }
    // Shown again, the part stays, whatever the cancelled fade reports.
    let live = true;
    Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
      if (live) setKept(false);
    });
    return () => {
      live = false;
    };
  }, [leaving]);

  return { mounted: shown || kept, leaving, ref };
}
