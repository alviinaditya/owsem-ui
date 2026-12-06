---
"owsem-ui": minor
---

Add Progress Steps, an Owsem component exported from `owsem-ui/owsem`: the steps of a long-running
job as an ordered list, top to bottom or side by side (`orientation`), each `ProgressSteps.Item`
`pending`, `active` (`aria-current="step"`), `done`, `failed`, or `skipped`, with a `Marker` whose
glyph cross-fades on a change of status (the active arc turns, and stops under reduced motion), a
`Label` that tells screen readers the status in the words of `statusLabels` (English by default),
an optional `Description` and `Status`, and a hairline in `--ow-line` between the steps. Both
flavors, CSS and Tailwind.
