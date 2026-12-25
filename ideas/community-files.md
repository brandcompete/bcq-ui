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

Done on 2026-12-25 (also shown on the docs site's /about/code-of-conduct): adapted from Contributor Covenant 2.1
with a link and version, private reporting (brandcompete's contact form at https://www.brandcompete.com/contact-us or GitHub's
"Report content", never a public issue), confidentiality, enforcement steps.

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

1. The private contact for security reports (the code of conduct uses brandcompete's contact form).
2. Should contributors commit `lib/` in pull requests? If they do, any two pull requests conflict there; the
   alternative is "don't commit `lib/`, the maintainers rebuild it".
