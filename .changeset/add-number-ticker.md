---
"owsem-ui": minor
---

Add Number Ticker, an Owsem component exported from `owsem-ui/owsem`: a number that rolls to its next
value like an odometer. Give it `value`, and `format` and `locale` as for `Intl.NumberFormat`:
`<NumberTicker value={1284} locale="en-US" />`. Each digit is a column that turns to its new digit, so
the eye sees the change and the text around it does not move; the other parts of the number (a
currency sign, separators, a minus, a percent sign, a compact suffix) crossfade in their place, and a
digit that appears or goes grows or shrinks its slot. A jump turns a digit at most two extra laps.

`mode="count"` runs the number up or down through the values in between, with a frame loop only while
it counts, and `from` starts it at a value on mount. Without `from`, the first value shows as it is,
with no motion. It is text, not a box: it takes the font and color of its context, with tabular
figures, and is a `span` that `render` can swap.

The digits turn by transform on the travel spring and the slots grow on the settle spring, both scaled
by `--ow-motion-scale`; nothing runs at rest. A screen reader reads the final value once, and
`aria-live` can be added. With reduced motion the old digit fades out as the new one fades in. It
ships in both flavors, CSS and Tailwind CSS v4.
