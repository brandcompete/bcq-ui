# Idea: community files (CONTRIBUTING, code of conduct, security, GitHub templates)

Review of 2026-12-16; nothing changed yet. The files exist and are a good base, but some points are wrong or missing.

## CONTRIBUTING.md

- Wrong branch: "Create a feature branch from the main branch". `main` holds only released versions; contributors
  branch from `dev` and open pull requests against `dev`.
- Add the Node version from `package.json` `engines` (`^20.19.0 || >=22.12.0`).
- Add the checks: `npm run bcq:docs-check` (docs tables match the props/events/slots) and `npm run build:bundle`.
- Changelog entries go in `public/data/components-md/CHANGELOG.md`, never the root `CHANGELOG.md`; one short bullet
  per component.
- Link the docs site's "Developing the Library" page (`public/data/pages-md/getting-started/development.md`) instead of
  repeating its commands.
- Replace "follow the existing code style" with a few concrete rules: Options API only, no TypeScript;
  `v-model:<prop>`, never plain `v-model`; class lists as arrays; local registration of the bc-* components a template
  uses; accessibility basics (`labels`, names for icon-only buttons).
- Bug reports: ask for a StackBlitz link (every docs page has "Open in StackBlitz" with a runnable example).
- Make "the project's Code of Conduct" at the end a link to the file.

## CODE_OF_CONDUCT.md

- Reporting says "through GitHub Issues or by email" without an address, and nobody reports harassment in a public
  issue: it needs a private contact address.
- Attribution "inspired by the Contributor Covenant" has no link or version; its license asks for one when adapted.
  Simpler: adopt Contributor Covenant 2.1 as is, with the contact address filled in.

## Files to add

What GitHub's community profile (Insights → Community Standards) checks for:

1. `SECURITY.md`: private reporting (GitHub's private vulnerability reporting) and supported versions (probably only
   the latest 3.x). Relevant because `<bc-editor>` sanitizes user HTML.
2. `.github/ISSUE_TEMPLATE/`: a bug report form (bcq-ui/Vue/browser versions, StackBlitz link), a feature request
   form, `config.yml` linking to the docs.
3. `.github/pull_request_template.md`: a short checklist (against `dev`, docs check, changelog, checked with
   `npm run dev:bundle`).
4. README: links to CONTRIBUTING, the code of conduct and the license (none at the moment).

Not needed unless there's a use: SUPPORT.md, FUNDING.yml, CODEOWNERS.

## Cleanup

`TODOS.md` in the root is out of date (lists create-becquerel as "under consideration", but it is built); `ideas/`
took over its role, so it can probably go.

## Open questions

1. The private contact address for conduct and security reports.
2. Should contributors commit `lib/` in pull requests? If they do, any two pull requests conflict there; the
   alternative is "don't commit `lib/`, the maintainers rebuild it".
