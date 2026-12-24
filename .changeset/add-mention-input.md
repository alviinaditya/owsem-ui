---
"owsem-ui": minor
---

Add Mention Input, from `owsem-ui/owsem`: a comment box where `@` (or any trigger you name) opens a
list at the caret, and each pick is a mention that reads as a chip and is deleted whole. The value
is a plain string with `@[Label](id)` markup; `parseMentions` reads it and `MentionInput.Text` shows
it. Both flavors, CSS and Tailwind.
