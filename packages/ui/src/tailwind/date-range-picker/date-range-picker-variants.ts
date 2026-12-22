// Generated from components/date-range-picker by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of date-range-picker-variants.ts: the same exports, with the styles as
// utility classes. Needs tokens.css, and Date Picker's.

/** The classes of the parts it adds to Date Picker's. */
export const dateRangePickerSlots: Record<"panel" | "presets" | "preset", string> = {
  panel: "flex gap-[12px] max-[768px]:flex-col",
  // On a phone, three to a row above the month and no wider than it.
  presets:
    "flex flex-none flex-col gap-[2px] max-[768px]:grid max-[768px]:grid-cols-3 max-[768px]:w-0 max-[768px]:min-w-full max-[768px]:gap-[4px]",
  preset:
    "justify-start max-[768px]:justify-center max-[768px]:px-[4px] max-[768px]:text-center max-[768px]:whitespace-normal",
};
