# `<bc-fieldset>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

A native `<fieldset>` with a native `<legend>` as its first child: the legend names the group for screen readers (only the first legend child does, so nothing may come before it), and the fieldset's `disabled` disables every form control inside, except those in the first legend, which keeps the collapse toggle usable. The description and the error message are added with `aria-describedby`; the error element is always rendered with `aria-live="polite"`, so a message that appears later is announced.

The legend is floated (`float: left; width: 100%`), which takes it out of the fieldset's special legend rendering (the notch in the top border) and lays it out like any header; the elements after it clear the float. The `actions` slot can't be inside the legend (its buttons would become part of the group's name), so it is absolutely placed at the header's end, and the legend keeps its width free through `--bc-fieldset-actions-width`, measured with a `ResizeObserver` (re-attached in `updated()` when the slot appears or goes), which also reads the fieldset's padding at the top and end (`--bc-fieldset-actions-top/-right`), so the actions stay in line with the legend when utility classes change the padding.

The margin and padding are set with `fieldset:where(.bc-fieldset)`: as heavy as `normalize.css`'s `fieldset { margin: 0; padding: 0 }` reset, which comes earlier in the CSS, and lighter than utility classes, so `mt-4`, `px-3` and the like on a fieldset work. A plain class selector would override the utilities, a `:where()` alone would lose to the reset.

`collapsible` turns the legend's content into a `<button aria-expanded aria-controls>`; the body animates `grid-template-rows` from `1fr` to `0fr` (with `overflow: hidden` only while closed, so the fields' focus rings aren't clipped when open) and is `inert` while closed, so Tab skips the hidden fields, which still belong to the form and are submitted. `v-model:expanded` has an own copy (`currentExpanded`).

Looks (`variant`, the library's names): `outline` (a border), `soft` (a background tinted with the accent through `color-mix`), `ghost` (no box; a line on the body's top edge, i.e. under the whole header, also when closed). The accent comes from the color's solid variant for both themes (`--bc-fieldset-accent-light/-dark`, picked by the theme rule) and is `danger` while there is an `error`; `focus-accent` shows it on the border, an inset bar or the ghost line while a field inside has the focus (`:focus-within`). The neutral border is `--fieldset-border-light/-dark` in `variables.css`.

The component is optional: no other component or existing demo depends on it.
