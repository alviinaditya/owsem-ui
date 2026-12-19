// Generated from core/use-locked.ts by scripts/build-tailwind.ts; do not edit.
import { useState } from "react";
import { useBeforePaint } from "./use-before-paint";

/**
 * Whether the input is disabled or read-only, read from the element: a disabled Field disables it
 * through Base UI without the prop, so a button beside it follows the element either way.
 */
export function useLocked(
  input: { current: HTMLInputElement | null },
  disabled: boolean | undefined,
  readOnly: boolean | undefined,
): { disabled: boolean; readOnly: boolean } {
  const [locked, setLocked] = useState({ disabled: !!disabled, readOnly: !!readOnly });
  useBeforePaint(() => {
    const el = input.current;
    if (!el) return;
    const read = () =>
      setLocked((was) =>
        was.disabled === el.disabled && was.readOnly === el.readOnly
          ? was
          : { disabled: el.disabled, readOnly: el.readOnly },
      );
    read();
    const watch = new MutationObserver(read);
    watch.observe(el, { attributes: true, attributeFilter: ["disabled", "readonly"] });
    return () => watch.disconnect();
  }, [input]);
  return locked;
}
