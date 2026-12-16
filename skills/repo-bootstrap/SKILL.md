---
name: repo-bootstrap
description: Use when a project-factory build needs its code repo created and set up from config — create the repo on the configured host, scaffold it with the stack's commands (or copy a profile's scaffold repo), apply merge settings, labels, hooks, ignore file and CLAUDE.md.
---

# Repo bootstrap

Uses: `repo.*`, `scaffold_from`, `stack.scaffold`, `stack.gitignore`, `stack.hooks`,
`stack.copyright_comment`, `copyright`, `name`, `goal`, `ticket_prefix`.


If `repo.existing` is true the repo is already there (Zak picked it on the setup page): clone it, branch, and add only
what is missing. Never create, rename or change the visibility of an existing repo. `repo.host` may be gitlab or
bitbucket: use glab, or the Bitbucket API, the same way.

## 1. Create the repo on `repo.host`
- **github**: `gh api orgs/{owner}/repos -f name={repo.name} -F private={visibility==private}`, or
  `user/repos` when the owner is Zak's account. On HTTP 403 ("not accessible by integration"), ask Zak
  to create the empty repo and give the Claude GitHub app access to it, then continue.
- **The repo already exists but is empty** (the setup app usually creates it first). It has no
  branch to open a PR against, and the API reports `master` as its default. Push a one-file base
  commit (README) to `repo.default_branch` with `HUSKY=0`, then set `default_branch` with
  `gh api -X PATCH repos/{o}/{n} -f default_branch=...`. Protect the branch (§3), put the setup on
  `chore/initial-setup` and open the PR.
- **gitlab**: `POST https://gitlab.com/api/v4/projects` with header `PRIVATE-TOKEN: $GITLAB_TOKEN`,
  `name`, `path`, `namespace_id` (from `GET /groups?search={owner}`) and `visibility`. If there's no
  token, stop and report it.
- **bitbucket**: `POST https://api.bitbucket.org/2.0/repositories/{owner}/{repo.name}` with
  `$BITBUCKET_TOKEN`.

## 2. Scaffold
- With `scaffold_from` set: shallow-clone that repo and copy its shell: build config, app shell,
  shared code, scripts, CI and `.claude/`. Leave out product features, store metadata, secrets and
  git history. Rename IDs, package names and display names to the new project.
- Otherwise, run each command in `stack.scaffold` in the empty repo, in order.
- Then confirm `stack.install` and `stack.build` pass before going on.
- Read `stack.notes` and apply each one. They are fixes the last build of this stack needed.
- **Monorepo of Node parts:** a root `package.json` with `workspaces: ["apps/*"]`. Name each part
  `@{slug}/<folder>`, and give the root `build`, `test`, `lint` and `typecheck` scripts that run
  `npm run <x> --workspaces --if-present`. Write one root `.nvmrc` with the highest
  `toolchain.node` across the parts. Run `npm install` at the root once, after every part is
  scaffolded, so a single `package-lock.json` lands at the root.

## 3. Repo settings (one default each, from config)
- Default branch `repo.default_branch`.
- Merge options from `repo.merge` (GitHub: `PATCH repos/{o}/{n}`; GitLab: `PUT /projects/:id` with
  `merge_method`, `remove_source_branch_after_merge`).
- Labels from `repo.labels`. Ignore "already exists".
- Protect the default branch where the plan allows it. GitHub private repos on the free plan return
  403, so skip and rely on hooks + CI.

## 4. Files
- `.gitignore` from the github/gitignore templates listed in `stack.gitignore`. Append
  `!.env.staging` and `!.env.production`: they hold public values and must be tracked. Some
  scaffolds (Astro) write their own `.gitignore` that ignores `.env.production`. Remove that line.
- Commit hooks by `stack.hooks` (the tool; `project.yml: hooks` overrides it, a profile never does). `repo.hooks` lists which hooks run. Each one enforces `repo.commit_style` on commit-msg and runs
  `stack.lint` + `stack.test` on pre-push:
  - `husky`: at the repo root, install husky and commitlint first:
    `npm i -D husky @commitlint/cli @commitlint/config-conventional && npx husky init`. Then copy
    `templates/husky/*`, filling `__LINT__`, `__TYPECHECK__` and `__TEST__` (drop a line whose command
    is empty), and copy `templates/commitlint.config.js`. The pre-push hook needs installed
    packages, so push the first commit with `HUSKY=0`.
  - `lefthook`: copy `templates/lefthook.yml` to the repo root, filling in the commands. Activate it with
    `lefthook install` (`brew install lefthook` if missing); when the run can't (headless hub builds may
    not write `.git/hooks`), the hub runs `lefthook install` after the build.
  - `pre-commit`: `.pre-commit-config.yaml` with commitizen and the stack's lint
- `CLAUDE.md` from `templates/CLAUDE.md`, filled in. `__LAYOUT__` is a `## Layout` table of part,
  folder, stack and package (empty for a single app). `__EXTRA_COMMANDS__` covers run commands, adding a
  dependency, and anything the stack notes say a reader needs, such as a Node minimum.
  `__VAULT_PATH__` is the expanded `vault.path`; drop the `## Decisions` section when
  `vault.enabled` is false.
- `project.yml` at the root, as given.
- `copyright` at the top of every generated source file, using `stack.copyright_comment`.

## Done when
The repo exists, the default branch builds with `stack.build`, and the report has the URL.
