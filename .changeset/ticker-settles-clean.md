---
"owsem-ui": patch
---

Number Ticker: no digit above or below shows as a roll comes to rest. The soft edge of a digit's
window is now at most the empty space around a digit (`1lh` less `1cap`, halved, less a hair), so
a neighbour has left it as the column arrives. Fonts whose digits sit far off the middle of the
line keep a faint sliver at a line height of 1.
