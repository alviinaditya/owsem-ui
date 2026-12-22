---
"owsem-ui": minor
---

Numpad works inside Field and Form, and a form's reset clears it. A Field's label, description, error, `validate`, `disabled`, and `name`, and Form's `errors`, now reach it, and it takes `required`. A reset puts `defaultValue` back and calls `onValueChange` with the reason `"reset"`.
