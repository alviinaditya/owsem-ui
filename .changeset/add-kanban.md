---
"owsem-ui": minor
---

Add Kanban, a board of columns of cards, exported from `owsem-ui/owsem`. A card pulled by pointer or
touch stretches from its place like taffy until it tears, bends with its speed while carried, shows
where it will go with one gap and a faded copy, and lands with a plop. Columns collapse to strips
that open under a held card, have a menu that pours out of its button (with your own entries, such
as sorting), and can be dragged by their header with `onColumnMove`. Everything also works from the
keyboard, with each step announced, and reduced motion keeps the moves without the liquid. It has no
drag or motion library behind it, and nothing runs at rest. With `onAddCard`, each column also draws
a "+" in its header and an "Add card" button under its cards; a card that arrives drops in.
