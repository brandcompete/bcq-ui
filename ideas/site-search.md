# Idea: site-wide search with `<bc-command-palette>`

Status: **done** (2026-12-07). One `<bc-command-palette>` in `src/App.vue` is the site's search on every page
(⌘K / Ctrl+K, or the magnifier icon in the header after the GitHub icon, its title showing the shortcut). How it is
built: see "Site search" in `CLAUDE.md`.

## What it searches

- Every rendered page by title, keywords (`meta.keywords` of `public/data/pages/**.json`) and category, grouped by
  category, then a "Links" group (GitHub, npm) last.
- Actions (toggle the theme, copy the page URL, scroll to the top) were tried and dropped: not needed.

## Decided: no full-text search index (2026-12-07)

A build-time index of the page contents (markdown text, headings, props from the `documentation` tables), loaded on
the first opening, with results jumping to a section, was considered and **dropped**:

- The site is small (about 90 pages, each named after its component) and people search for components, which titles
  and keywords already find.
- An index means a build script, an extra file to load, ranking text matches against title matches and anchors to
  jump to, all kept in sync with the docs, for a search used now and then.

Instead: **when a search misses, add the word to that page's `keywords`** (e.g. "modal" on the dialog box page); the
palette searches them. If finding props across components ("which component has `teleport-to`?") is ever wanted, the
small version is a build step that adds the prop names from the docs tables to each page's keywords: no index, no
extra loading, no new ranking.

## Open questions

- Recent pages first when the query is empty (localStorage, like the theme)?
- More links (the changelog, the library bundler)?
- Items' `description`: the category, or the first sentence of the page's markdown?
