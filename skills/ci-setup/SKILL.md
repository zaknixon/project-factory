---
name: ci-setup
description: Use when a project-factory build needs CI for any stack — a gates job built from the stack's install/build/test/lint commands and toolchain, the Linear ticket check and the Linear-on-merge sync — on GitHub Actions, GitLab CI or Bitbucket Pipelines.
---

# CI setup

Uses: `repo.host`, `stack.toolchain`, `stack.runner`, `stack.install|build|test|lint`,
`ci.workflows`, `ci.gates_on`, `ticket_prefix`.

Ticket prefix: `ticket_prefix`, otherwise the Linear team key, otherwise the first three letters of
the slug in capitals.

## GitHub Actions
1. `gates`: fill in `templates/github/gates.yml`. Replace `__RUNNER__`, `__INSTALL__`, `__BUILD__`,
   `__TEST__`, `__LINT__`, `__TYPECHECK__` (from `stack.typecheck`; drop the step if it's empty),
   and `__DEFAULT_BRANCH__`, and put one setup step per `stack.toolchain` entry in
   `__TOOLCHAIN__`:
   | toolchain | step |
   |---|---|
   | node | `actions/setup-node@v4` with `node-version-file: .nvmrc`, `cache: npm` |
   | dotnet | `actions/setup-dotnet@v4` with `dotnet-version` |
   | xcode | `maxim-lobanov/setup-xcode@v1` with `xcode-version` |
   | rust | `dtolnay/rust-toolchain@stable` |
   | python | `actions/setup-python@v5` with `python-version`, `cache: pip` |
   | java | `actions/setup-java@v4` with `distribution: temurin` |
   Unknown toolchain: look up the official setup action.
   **Monorepo:** use `templates/github/gates-monorepo.yml` instead. It has a `changes` job
   (`dorny/paths-filter`) and one matrix job per part, so a part's checks run only when its folder
   or a shared root file changes. Fill `__PART_IDS__` (`app, site`), `__PART_OUTPUTS__` (one
   `<id>: ${{ steps.filter.outputs.<id> }}` line per part), `__PART_FILTERS__` (one
   `<id>: [*shared, 'apps/<folder>/**']` block per part) and `__slug__`.
2. `ticket-check` and `linear-on-merge`: copy `templates/github/` as they are, replacing
   `__TICKET_PREFIX__`, `__ticket_prefix__` and `__DONE_STATE_ID__` (the team's `completed` state,
   from Linear's `list_issue_statuses`). Create the `no-ticket` label.
3. `linear-on-merge` needs the `LINEAR_API_KEY` secret. Zak uses **one key for every repo**. It's in
   `/Users/vertiv/Desktop/EmberCore/EmberWebsite/.env.local`. Set it yourself without printing it:
   `grep '^LINEAR_API_KEY=' <that file> | cut -d= -f2- | tr -d '"' | gh secret set LINEAR_API_KEY -R {owner}/{repo}`.
   If a merge already ran before the secret existed, re-run that failed run (`gh run rerun <id>`).

## GitLab CI
`.gitlab-ci.yml` with the same three jobs. Image per toolchain (`node:22`,
`mcr.microsoft.com/dotnet/sdk:9.0`, `rust:latest`, `python:3.12`). A macOS or Windows runner needs
GitLab SaaS runners for that OS, so note it if the plan lacks them. `ticket-check` reads
`$CI_MERGE_REQUEST_TITLE`, `$CI_MERGE_REQUEST_DESCRIPTION` and `$CI_COMMIT_REF_NAME`.
`linear-on-merge` runs on the default branch and calls Linear's GraphQL API with the
`LINEAR_API_KEY` variable.

## Bitbucket Pipelines
`bitbucket-pipelines.yml` with `pull-requests` and `branches` sections running the same gates.

## Done when
The CI files are committed, the first push shows gates passing, and missing secrets are listed.
