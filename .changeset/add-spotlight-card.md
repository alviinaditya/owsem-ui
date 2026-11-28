---
"owsem-ui": minor
---

Add Spotlight Card, an Owsem component exported from `owsem-ui/owsem`: a soft card that is calm at
rest and catches the pointer's light, a faint glow on its surface and its edge lit near the
pointer. `SpotlightCard.Root` is the card (`render` makes it a link or a button);
`SpotlightCard.Group` is an optional wrapper for a grid, which lights the edges of the cards near
the pointer across the gaps, so the grid is lit from one source.

The light is `--ow-accent` scaled by `--ow-glow`. It is two fixed-size discs moved by `translate`,
so a pointer move repaints nothing; the pointer's place is written at most once per frame, only
while it moves, and nothing runs at rest. On touch a tap shows the light at the finger, then it
fades. Reduced motion keeps the light following the pointer, with fades only; forced colors drop
the light and draw the edge in a system color.
