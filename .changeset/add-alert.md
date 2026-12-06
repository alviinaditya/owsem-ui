---
"owsem-ui": minor
---

Add Alert, from `owsem-ui/base`: an inline message on a flat tint of its `tone` (`neutral`,
`accent`, `good`, `warning`, `critical`) with no edge, in `sm` or `md`, built from `Alert.Icon` (the
tone's Lucide icon, each of its own shape), `Alert.Title`, `Alert.Description`, and `Alert.Actions`;
it is `role="alert"` when critical and `role="status"` otherwise, and a `role` of yours wins. Both
flavors, CSS and Tailwind.
