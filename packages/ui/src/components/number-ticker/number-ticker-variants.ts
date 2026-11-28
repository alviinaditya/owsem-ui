// No "use client": the classes of Number Ticker can be used from Server Components.

/** The classes of the parts. */
export const numberTickerSlots = {
  root: "ow-number-ticker",
  text: "ow-number-ticker__text",
  run: "ow-number-ticker__run",
  digit: "ow-number-ticker__digit",
  sizer: "ow-number-ticker__sizer",
  window: "ow-number-ticker__window",
  strip: "ow-number-ticker__strip",
  entry: "ow-number-ticker__entry",
  symbol: "ow-number-ticker__symbol",
  symbolText: "ow-number-ticker__symbol-text",
  symbolOld: "ow-number-ticker__symbol-old",
} as const;
