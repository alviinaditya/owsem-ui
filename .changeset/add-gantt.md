---
"owsem-ui": minor
---

Add Gantt, an Owsem component for timelines of work, exported from `owsem-ui/owsem`. Rows stay at
the start while the days scroll beside them, with a bar for each item, milestones, and connectors
for what waits on what. Columns are days or weeks, groups fold, and Today scrolls to today's line.
With `onItemChange`, bars move and resize by pointer, touch, and keys, snapping to whole days.

The calendar's day math moved to Core, so Gantt does not bring Calendar with it.
