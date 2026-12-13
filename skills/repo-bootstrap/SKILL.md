---
name: repo-bootstrap
description: Use when a project-factory build needs its code repo created and set up from config — create the repo on the configured host, scaffold it with the stack's commands (or copy a profile's scaffold repo), apply merge settings, labels, hooks, ignore file and CLAUDE.md.
---

# Repo bootstrap

Uses: `repo.*`, `scaffold_from`, `stack.scaffold`, `stack.gitignore`, `stack.hooks`,
`stack.copyright_comment`, `copyright`, `name`, `pitch`, `ticket_prefix`.

## 1. Create the repo on `repo.host`
- **github**: `gh api orgs/{owner}/repos -f name={repo.name} -F private={visibility==private}`, or
  `user/repos` when the owner is Zak's account. On HTTP 403 ("not accessible by integration"), ask Zak
  to create the empty repo and give the Claude GitHub app access to it, then continue.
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

## 3. Repo settings (one default each, from config)
- Default branch `repo.default_branch`.
- Merge options from `repo.merge` (GitHub: `PATCH repos/{o}/{n}`; GitLab: `PUT /projects/:id` with
  `merge_method`, `remove_source_branch_after_merge`).
- Labels from `repo.labels`. Ignore "already exists".
- Protect the default branch where the plan allows it. GitHub private repos on the free plan return
  403, so skip and rely on hooks + CI.

## 4. Files
- `.gitignore` from the github/gitignore templates listed in `stack.gitignore`.
- Commit hooks by `stack.hooks`. Each one enforces `repo.commit_style` on commit-msg and runs
  `stack.lint` + `stack.test` on pre-push:
  - `husky`: `npm i -D husky @commitlint/cli @commitlint/config-conventional && npx husky init`,
    then copy `templates/husky/*` and `templates/commitlint.config.js`
  - `lefthook`: copy `templates/lefthook.yml`, filling in the commands
  - `pre-commit`: `.pre-commit-config.yaml` with commitizen and the stack's lint
- `CLAUDE.md` from `templates/CLAUDE.md`, filled in.
- `project.yml` at the root, as given.
- `copyright` at the top of every generated source file, using `stack.copyright_comment`.

## Done when
The repo exists, the default branch builds with `stack.build`, and the report has the URL.
