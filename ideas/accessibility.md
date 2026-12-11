# Idea: accessibility and mobile follow-ups

Status: **open** (notes from 2026-12-11, after 3.13.2). 3.13.2 brought keyboard support and screen reader semantics
to the library (see the Accessibility section of CLAUDE.md) and a skip link, a keyboard theme toggle and focus on the
page heading after navigating to the docs site. An axe-core run over all docs pages (WCAG 2.1 AA + best practices)
left the items below; none of them blocks anyone, so they wait for a later version. Roughly ordered by value.

## 1. `<bc-split-btn>` on phones

Postponed from 3.13.2, where `<bc-dropdown>` and `<bc-color-picker>` got both:

- On screens narrower than 576px its items should open as a centered dialog: pass `dialog-below` to its
  `<bc-popover>` (`DIALOG_BELOW = 576`, as in the dropdown and color picker).
- Scrolling the page from a split button must not open it: toggle on `pointerdown` for a mouse only, and for touch/pen
  on the following `click` (which a scroll never fires), as `<bc-dropdown>`'s `onHeaderPointerDown()` /
  `onHeaderClick()` with `touchPressOpen` do.

## 2. Docs site

- **Code blocks can't be scrolled with the keyboard** (163 on 86 pages): the wide `<pre>` blocks of
  `src/components/syntax-highlight` scroll sideways but take no focus. Give the `<pre>` `tabindex="0"` (and a name,
  e.g. the code card's title) only when it overflows, or let it wrap.
- **The site toolbar** (`src/components/toolbar`) uses `<bc-table-layout-cell>`s without a row (about 130 axe hits on
  65 pages): pass `role="none"` to its table layout, or add the row.
- **Demo pages missing names**: the Slider demo's sliders (no labels), the Project configurator's command line field,
  the Badge page's avatar links and icon links (named by the icon glyph), the Layout page's slot buttons (name doesn't
  contain their visible text), two pagers on the Pager page both named "Pagination" (give each its own `labels`), the
  Bottom navigation demo's two `<nav>`s with the same name. They matter mostly because people copy demo code.

## 3. Contrast

- **Light theme**: links and inline code use `#5f8bef` on white/light grey (3.26 and 2.91, 4.5 needed), the sidebar's
  category labels `#808080` at 11px and the many `opacity-50` texts fall short too (about 400 failures on 10 sampled
  pages). Fixing it means a darker link/code color for the light theme, i.e. a brand color decision.
- **`<bc-terminal>` comments**: `#71717a` on `#18181b` is 3.66; a lighter `--terminal-*` comment color.
- **Demo boxes**: white text on red-500, pink-500, deep-orange-500 and the `opacity-50` labels on colored boxes (Grid,
  Aspect Ratio, Layout pages).

## 4. Library gaps

- `colors.css` has a global `[class*="outline"]:not(...) { outline: none !important }` rule that removes the outline
  of any element with "outline" in a class name (`outline-none`, `mdi-*-outline`), which is why focus rings are drawn
  with `box-shadow`. Narrowing it would let components use plain `outline` focus rings again.
- `<bc-breadcrumbs>`: the current (last) crumb isn't marked with `aria-current="page"`.
- `<bc-text-field>`: the password reveal icon is mouse-only; make it a named toggle button (`aria-pressed`).
- `<bc-progressbar>`'s clickable icons and clickable `<bc-meter-group-item>`s aren't keyboard-reachable buttons.
- `<bc-radio-group>` has no name of its own: a `label` prop (or documenting `aria-label`) for its `radiogroup`.
- Layout tables still read as tables wherever a component or page uses `<bc-table-layout>` for layout without
  `role="none"`; worth a sweep, or a `layout` prop that sets it.
- `vue-virtual-scroller`'s resize-observer `div[tabindex]` sits inside `<bc-data-table>`'s row group (third-party,
  harmless: `tabindex="-1"`).
