# Idea: site-wide search with `<bc-command-palette>`

Status: **idea** (2026-12-07), to come back to.

The docs site has no search beyond the sidebar filter. `<bc-command-palette>` (done 2026-12-07) could be the site's
search, with ⌘K / Ctrl+K working on every page, not only on its demo page.

## What exists

- The demo page (`src/pages/ui/command-palette.vue`) already does it for itself: the items are every rendered route
  (route metadata only: `path`, `meta.pageTitle` via `removeForVue()`, `meta.keywords`, `icon`, `category` grouped by
  `getLang[category]`; never `component`, which is a lazy loader), plus three actions (toggle the theme via the
  `theme:toggle` event, copy the page URL, scroll to the top); `select` calls `$router.push()`.
- The sidebar filter (`src/components/site-navigation/index.vue`) matches `meta.pageTitle` only.

## Plan

- Move the palette into `src/App.vue` (one instance for the whole site), with a search button in the header that
  shows the shortcut keys (`shortcutKeys()`), e.g. a magnifier icon plus `⌘ K`, collapsing to the icon on mobile.
- Build the items in a computed (or a small helper shared with the demo page, so both list the same things).
- The demo page then needs `:shortcut="null"` on its own palette (two palettes on one shortcut would both toggle),
  or keeps the shortcut and the site palette steps aside there.

## Suggested scope (discussed 2026-12-07, postponed)

1. **Phase 1:** the plan above: titles, keywords and categories of all pages plus the actions (theme, copy URL, scroll
   to top, GitHub, npm, changelog), the header button, the shared item list, the demo palette without the shortcut. Work
   on a `dev/site-search` branch.
2. **Phase 2, only if phase 1 isn't enough:** full-text search over the page contents with a build-time index (see
   below).

## Open questions

- Search the page contents too (headings or text from `public/data/pages-md`, props from the `documentation` tables),
  not only titles and keywords? That needs an index built at build time (e.g. by a `bcq-cli` script, like `llms.txt`),
  loaded on the first opening. Results could then jump to an anchor (`page-anchors`).
- Recent pages first when the query is empty (localStorage, like the theme)?
- More actions: open the GitHub repository, npm, the changelog, the library bundler; switch the sidebar.
- Items' `description`: the category, or the first sentence of the page's markdown?
