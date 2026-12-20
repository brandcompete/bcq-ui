# `<bc-tooltip>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-tooltip>` is one instance in the app (`src/App.vue`), shown with `$emitter.emit('bc-tooltip:show', {target, content, ...prop overrides})` and hidden with `bc-tooltip:hide` (also on window scroll). It is a `<bc-popover trigger="manual">` anchored to `target`, whose panel is invisible (`border-width="0"`, `elevation="none"`, transparent background and `overflow: visible` on `.bc-tooltip-panel`, beating `.bc-card`'s theme background): the colored box inside is the tooltip. Its callout (`::after`, a rotated square clipped to a triangle) follows the popover's actual side (`.bc-popover-<side>`, so flipping works) and points at the target's center via the popover's `--bc-popover-anchor-x/-y` variables (clamped clear of the corners).
