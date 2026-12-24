// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
import { type ReactElement, type ReactNode, useRef, useState } from "react";
import { useBeforePaint } from "../lib/use-before-paint";
import { ganttSlots } from "./gantt-variants";

// Room a bar's content needs on each side of it.
const PAD = 8;

/**
 * What a bar says. Wider than the bar, it goes just after it instead; `width` is the bar's in
 * layout px, 0 before it is measured.
 */
export function GanttBarContent({
  width,
  onOutside,
  children,
}: {
  width: number;
  onOutside: (outside: boolean) => void;
  children: ReactNode;
}): ReactElement {
  const ref = useRef<HTMLSpanElement>(null);
  const [needs, setNeeds] = useState(0);
  useBeforePaint(() => {
    const el = ref.current;
    if (!el) return;
    setNeeds(el.offsetWidth);
    const observer = new ResizeObserver(() => setNeeds(el.offsetWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const outside = width > 0 && needs + 2 * PAD > width;
  useBeforePaint(() => onOutside(outside), [outside]);
  return (
    <span ref={ref} data-slot="gantt-bar-content" className={ganttSlots.barContent}>
      {children}
    </span>
  );
}
