// Generated from components/pie-chart by scripts/build-tailwind.ts; do not edit.
import { type RefObject, useState } from "react";
import { useBeforePaint } from "../lib/use-before-paint";

export interface PieChartBox {
  width: number;
  height: number;
  rtl: boolean;
}

/**
 * The layout box of the pie's surface, which an ancestor's scale does not change, and its direction. The
 * observer reports only a change of size, so a pie at rest costs nothing.
 */
export function useBox(ref: RefObject<Element | null>): PieChartBox {
  const [box, setBox] = useState<PieChartBox>({ width: 0, height: 0, rtl: false });
  useBeforePaint(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const style = getComputedStyle(el);
      const width = Number.parseFloat(style.width) || 0;
      const height = Number.parseFloat(style.height) || 0;
      const rtl = style.direction === "rtl";
      setBox((now) =>
        now.width === width && now.height === height && now.rtl === rtl
          ? now
          : { width, height, rtl },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return box;
}
