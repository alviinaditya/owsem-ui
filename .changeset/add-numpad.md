---
"owsem-ui": minor
---

Add Numpad, a Base component exported from `owsem-ui/base`: a keypad for cash amounts, quantities, and PINs on point-of-sale screens. `Numpad.Root` alone draws 1 to 9, Clear, 0, and Backspace; `Numpad.Display` writes the value for a locale, or as dots for a PIN; `Numpad.Keys`, `Key`, `Decimal`, `Clear`, and `Backspace` make any layout. A physical keyboard types too while focus is inside, and `name` submits the value with a form.
