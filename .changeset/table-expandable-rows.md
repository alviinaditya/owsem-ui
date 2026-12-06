---
"owsem-ui": minor
---

Table has rows that open and groups of rows. `Table.Expandable` is a row group built on Collapsible; `Table.ExpandableTrigger` wraps the row's title, and its hit area covers the row, so a click anywhere on it opens `Table.ExpandablePanel` (one cell across every column, whose height moves as a Collapsible's panel), with a chevron at the row's end. Closed, the rows keep a plain row's pitch, and an open panel never widens the columns. `Table.GroupLabel` names a group: the first row of its `Body`, a `th scope="rowgroup"` across every column on a band of the tint. The docs add a table with a pager and rows per page in its footer. Both flavors, CSS and Tailwind.
