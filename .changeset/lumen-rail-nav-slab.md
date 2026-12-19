---
"owsem-ui": patch
---

Lumen Rail Nav: the current row is always visible. A soft wash, the slab, sits behind it and moves
with the light on the same spring (its base stays at `--ow-glow: 0`, and the server's HTML shows it
before the script runs). A new landing flare now replaces the running one, so a stale finish no
longer cuts it off, and stepping quickly through links flares only the row the light lands on.
Under reduced motion the light and the slab fade out and in together.
