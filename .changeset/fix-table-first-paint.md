---
"owsem-ui": patch
---

Table: a group label and an expandable panel span any table on the server and before hydration, so
the first paint is no longer one column wide; the browser then settles on the real count. An
explicit `colSpan` still wins, and a table with `table-layout: fixed` should pass it.
