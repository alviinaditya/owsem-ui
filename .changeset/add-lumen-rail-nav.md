---
"owsem-ui": minor
---

Add Lumen Rail Nav, a sidebar navigation in two levels (groups with a label, and the links in them),
exported from `owsem-ui/owsem`. A hairline rail runs through every stop and bends between the group
labels and their links, and a point of light marks the current link (`current` on
`LumenRailNav.Link`). When another link becomes current, by a click, a router, state, or a key, the light
rides the rail to it on a spring: a lit tail stretches with its speed, the stops it passes glint, a few
fine sparks drift off, and a soft flare crosses the new row as it lands. Then nothing runs.

The light is `--ow-accent` times `--ow-glow`; at `--ow-glow: 0` the point and its travel remain, with no
glow, tail, sparks, or flare. With reduced motion the light fades out and in instead of travelling; in
forced colors there is no light and the current link is underlined. Rows hover with Glide, and arrow
keys move along the links. Its rail geometry comes from Tree Rail Nav, which now exports a few helpers.
