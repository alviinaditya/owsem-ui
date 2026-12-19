---
"owsem-ui": minor
---

`paginationRange` returns two distinct markers, `"ellipsis-start"` and `"ellipsis-end"`, in place of the one `"ellipsis"` it returned twice, so `key={item}` works on every item. Narrow a page from a marker with `typeof item === "number"`.
