# `<bc-secret>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-secret>` (ui) shows a value masked until it is revealed. While it is hidden the real value is never in the DOM, not even for screen readers: only the characters `maskValue()` (`mask.js`) leaves readable, none when they would be more than half of the value. The mask has a fixed length (`mask-length`), so it doesn't tell the value's.

`value` is a text, or a function (may return a Promise) called on every reveal and copy. Its result is kept in `loaded` only while shown; `request` invalidates answers that arrive after `hide()`. With a function nothing is known to leave readable, so the app gives the hidden text with `masked`. Another text value hides it again (virtual table rows reuse the component for the next record); another function doesn't, because one written in the template is new on every render, so such rows need a `:key`.

Events never carry the value, so logging them is safe. The copy button is `<bc-copy-btn>` with `resolveValue` as its `text`. The toggle's name changes (`Show …`, `Hide …`), so it has no `aria-pressed`.
