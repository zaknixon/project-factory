---
name: ci-setup
description: Use when a project-factory build needs CI — PR gates, the Linear ticket check and the Linear-on-merge sync — on GitHub Actions or GitLab CI, from config.ci.
---

# CI setup

Ticket prefix: `config.ticket_prefix`, otherwise the Linear team key of the project's Linear team,
otherwise the slug's first three letters in capitals.

## GitHub Actions
1. Copy `templates/workflows/*.yml` to `.github/workflows/`. Replace `__TICKET_PREFIX__` (capitals)
   and `__ticket_prefix__` (lower case).
2. Write `pr-gates.yml` for the stack: one job, one `npm ci`, then the repo's `ci:gates` script and
   unit tests, on push and pull_request to the default branch and `release/**`. Add `ci:local` to
   package.json so the pre-push hook runs the same gates.
3. Secrets: `linear-on-merge` needs `LINEAR_API_KEY`. Set it with
   `gh secret set LINEAR_API_KEY -R <owner>/<name>` when the key is in the environment. Otherwise
   list it under "Waiting on Zak".

## GitLab CI
Write `.gitlab-ci.yml` with the same three jobs:
- `gates` on merge requests and the default branch
- `ticket-check` that fails without `<PREFIX>-<n>` in the MR title, description or branch, or the
  `no-ticket` label
- `linear-on-merge` on the default branch that finds ticket IDs in the merged MR and moves them to
  Done through Linear's GraphQL API using the `LINEAR_API_KEY` CI variable

## Done when
The workflows are committed, a test PR or MR shows the checks running, and missing secrets are listed.
