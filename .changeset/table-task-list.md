---
"owsem-ui": minor
---

Table: collapsible groups with counts, an add row, selected rows, and clickable rows. `Table.Group` takes the place of a `Body` and turns its `Table.GroupLabel` into a button that folds its rows (`open`, `defaultOpen`, `onOpenChange`); the columns never move, and folded rows leave the tab order. `GroupLabel` takes `count`. `Table.AddRow` is a last row with one button across the table. `Table.Row` takes `selected`, `Table.Head` and `Table.Cell` take `fit` for a column as narrow as its checkbox, and `Table.RowAction` makes a whole row clickable while its other controls stay their own targets. Stacked, a header with a `fit` cell, such as select-all, stays as a bar of its fit cells. Both flavors, CSS and Tailwind.
