// Generated from components/calendar by scripts/build-tailwind.ts; do not edit.
import type { BaseUIChangeEventDetails } from "@base-ui/react/types";

/** Base UI's change details, for the calendar's and the pickers' own values. */
export const changeDetails = <Reason extends string>(
  reason: Reason,
  event: Event,
): BaseUIChangeEventDetails<Reason> => {
  let canceled = false;
  let allowed = false;
  return {
    reason,
    event,
    cancel() {
      canceled = true;
    },
    allowPropagation() {
      allowed = true;
    },
    get isCanceled() {
      return canceled;
    },
    get isPropagationAllowed() {
      return allowed;
    },
    trigger: (event.currentTarget ?? event.target ?? undefined) as Element | undefined,
  } as BaseUIChangeEventDetails<Reason>;
};
