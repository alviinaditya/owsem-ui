---
"owsem-ui": minor
---

Add Breadcrumb, from `owsem-ui/base`: a `nav` (named "Breadcrumb", renamed with `aria-label`) with an ordered list of muted links, chevrons that turn around in right-to-left writing, and the current page in the text color with `aria-current="page"`. Long labels end in an ellipsis at 12rem, `Breadcrumb.Link` takes a router link through `render`, and `Breadcrumb.Ellipsis` can be a Menu's trigger for folded crumbs. Both flavors, CSS and Tailwind.
