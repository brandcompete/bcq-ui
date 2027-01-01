# `<bc-scrollspy>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-scrollspy>` (ui): a `<nav>` with a flat list of links (`entries`: nested `items` flattened, or the headings `collect()` found), indented through `--bc-scrollspy-depth`. Headings without an id get one from their text, written on the element. A MutationObserver on the content finds the headings again (only without `items`); `refresh()` sets `found` only on a change, as the component can be inside the observed content and its own rendering would loop.

`measure()` runs once per animation frame on scroll, resizes and size changes of the content: the current section is the last one whose top is above the line (top of the view + `offset` + `TOLERANCE`), at the end of the scroll range always the last one, which may be too short to get to the top. Hidden sections don't count.

A clicked section (`target`) is the current one until the visitor scrolls: a smooth scroll passes other sections, and a section near the end never reaches the line. `settle()` knows the click's own scroll is over after `SETTLED` ms without a scroll event; the next scroll event (or any wheel or touch before it) releases the target.

`scrollTo()` scrolls the container itself (not `scrollIntoView`, which would also scroll the page around a scroll box). Setting `active` from outside scrolls too. A click moves the focus to the section, with a `tabindex` that goes away on blur.
