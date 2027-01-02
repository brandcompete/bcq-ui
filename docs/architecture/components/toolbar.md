# `<bc-toolbar>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-toolbar>` (ui) is a flex row (`-content`) with `<bc-toolbar-icon>`, `-title`, `-actions`, `-divider` and `-spacer`. The parts inject the toolbar (`bcToolbar`, `mixins/toolbar-part.js`) for its padding and color, so they work inside wrappers. The title has no `flex-basis` and a huge `flex-grow`: it takes what the actions leave, and they wrap only when there is no room at all (a huge `flex-shrink` instead also shrank the actions by a fraction of a pixel, which made them wrap). Without a sub-title its slot has no wrapper, because `v-text` on the component replaces its content. It is cut with `overflow-x: clip`, not `hidden`, which would cut the focus rings in it too.

**Items that don't fit** (`<bc-toolbar-actions :items>`): `measure()` shows all items and reads their widths, `fit()` counts how many fit, both before the browser paints; resizing only calls `fit()`. A title is counted with its text's width, up to `TITLE_SHARE` of the row. `measure()` runs on `widthKey`, not on `items`, which is a new array on every render when it is written in a template. On the server all items are rendered. The menu is a `<bc-popover>` with plain `menuitem` buttons.

**Roles**: the actions are a `group`, or a `toolbar` with `arrow-keys` (the role promises these keys). The slots' controls are the app's, so `syncTabStop()` sets their `tabindex` in the page (marked with `data-toolbar-control`) and a `MutationObserver` follows changes; fields and composite widgets (`FIELDS`, `OWN_KEYS`) keep their own Tab stop.

**Selection** (`selected` above 0): the content is replaced (`v-if`) and the row keeps at least its former height. The count is read out by a `status` element that is there from the start when `selected` is set. Clearing moves the focus to the first control of the content that comes back.

**Sticky**: `stuck` compares the toolbar's position with the nearest scrolling box on scroll; `elevate-on-scroll` uses it for the shadow.
