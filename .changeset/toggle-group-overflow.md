---
"owsem-ui": minor
---

Toggle Group items that do not fit scroll inside the group, as Tabs' do: the edges fade where more
hide, with a chevron button there (`scrollButtons={false}` keeps the fade alone), the pressed item
is brought into view, and a vertical wheel scrolls a horizontal group until it reaches an end. Items
no longer shrink to cut their labels, except with `equal`. The items now sit in a
`.ow-toggle-group__track` inside the group: a rule like `.mine > .ow-toggle-group__item` needs a
descendant selector.
