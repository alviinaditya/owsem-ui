---
"owsem-ui": minor
---

Sidebar: folding sub-items and hover actions.

`Sidebar.SubMenu`, `SubMenuTrigger`, and `SubList` fold a branch of items (a Base UI Collapsible);
folded over the current page, the trigger says so and the `Indicator` rests on it. `Item`,
`SubMenuTrigger`, and `GroupLabel` take `actions` (`Sidebar.ItemAction`, which can be a
`Menu.Trigger`) that show on hover and keyboard focus, and always where there is no hover or there
is a touch screen.

The rows' negative margin over the gutter moved from the link (`.ow-sidebar__link`) to its
`li` (`.ow-sidebar__item`), so a row and its actions share one box.

A `GroupLabel` now sits in a `div` (`data-slot="sidebar-group-header"`), bare unless it has
`actions`, and neighboring text children of an `Item` share one truncating `span`.
