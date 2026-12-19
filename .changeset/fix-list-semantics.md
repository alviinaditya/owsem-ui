---
"owsem-ui": patch
---

Progress Steps, Breadcrumb, and Pagination: their lists use `list-style-type: ""` instead of
`list-style: none`, so Safari and VoiceOver keep the list role.
