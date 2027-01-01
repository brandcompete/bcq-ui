# Idea: community files (CONTRIBUTING, code of conduct, security, GitHub templates)

Done: `CODE_OF_CONDUCT.md` (2026-12-25); `CONTRIBUTING.md` corrected, `SECURITY.md`, the issue forms and pull request
template in `.github/`, and the README's links to them (2026-12-31). `TODOS.md` was removed, `ideas/` took over its role.

`SECURITY.md` is also a page of the docs site, `/about/security` (2027-01-01).

GitHub reads the issue forms and the pull request template from the default branch, so they work once `dev` is
released to `main`.

Not needed unless there's a use: SUPPORT.md, FUNDING.yml, CODEOWNERS.

Decided on 2026-12-31: GitHub's private vulnerability reporting stays off; security reports come through brandcompete's
contact form (`SECURITY.md` mentions GitHub's "Report a vulnerability" only "if GitHub shows it").

Decided on 2026-12-31: contributors don't commit `lib/` in pull requests (any two would conflict there); the maintainers
rebuild and commit it on `dev` after merging.
