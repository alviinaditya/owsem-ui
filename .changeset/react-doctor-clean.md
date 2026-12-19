---
"owsem-ui": patch
---

Components copied into an app now pass React Doctor with no findings. Refs that hold the latest
props are written after render instead of during it, effects that watch the DOM return their own
cleanup, context values are memoized, and Icon Morph, Copy Button, Color Picker, and Tag Input are
split into smaller hooks and parts. Hot reload keeps component state when a component file changes:
the `createHandle`, `createItems`, and `createToastManager` helpers, the Menu and Combobox
contexts, and the Color Picker labels moved to small files of their own, with no change to the
public imports. Code Block's height now eases with a CSS transition, as the other height glides do.
Search Input no longer waits a tick after a form reset, and leaves the clear button as it is when
the reset is cancelled.
