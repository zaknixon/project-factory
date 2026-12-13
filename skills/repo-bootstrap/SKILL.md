---
name: repo-bootstrap
description: Use when a project-factory build needs its code repo created and configured (GitHub or GitLab) from config.repo — repo, default branch, merge settings, labels, commit hooks, CLAUDE.md and project.yml.
---

# Repo bootstrap

Read `config.repo`: `host`, `owner`, `name`, `visibility`, `scaffold_from`, `default_branch`, `merge`,
`labels`, `commit_style`, `hooks`.

## 1. Create the repo
- **GitHub**:
  `gh api orgs/<owner>/repos -f name=<name> -F private=<true|false>` for an organization, or
  `gh api user/repos ...` when the owner is Zak's own account.
  If the integration can't create repos (HTTP 403 "Resource not accessible by integration"), stop
  this step. Ask Zak to create the empty repo at https://github.com/new and give the Claude GitHub
  app access to it, then carry on from step 2 once it exists.
- **GitLab**: `curl --header "PRIVATE-TOKEN: $GITLAB_TOKEN" -X POST https://gitlab.com/api/v4/projects`
  with `name`, `path`, `namespace_id` (look it up from `GET /groups?search=<owner>`) and `visibility`.
  If `GITLAB_TOKEN` is missing, stop this step and say so.

## 2. Scaffold
- With `scaffold_from` set: shallow-clone it and copy everything except `.git`, `node_modules`, build
  output, `src/app/features/*` and other product-specific code. Keep `core/`, `shared/`, `layout/`,
  config, scripts, `.claude/standards`, and CI. Rename the app name, IDs and package name to the new
  slug. Delete secrets and store metadata. Use the source repo's `PRODUCT.md`/`DESIGN.md` as the
  shape only: rewrite them as stubs for the new idea.
- Without it: generate the stack from `config.stack` with its official CLI (for example
  `npm create vite@latest`, `npx create-next-app`, `npm init @capacitor/app`).

## 3. Settings (one default each)
- Default branch: `config.repo.default_branch`. Create it and set it as the default.
- Merge: `gh api -X PATCH repos/<owner>/<name> -F allow_squash_merge=... -F allow_merge_commit=...
  -F allow_rebase_merge=... -F delete_branch_on_merge=... -F allow_auto_merge=...`
- Labels: GitHub's defaults plus `templates/labels.json`.
  `gh api repos/<o>/<n>/labels -f name=... -f color=...`. Ignore "already_exists".
- Branch protection: GitHub private repos on the free plan can't use it, so skip it on 403. GitLab:
  protect the default branch with `POST /projects/:id/protected_branches` (maintainers merge, nobody
  pushes).

## 4. Files
- husky + commitlint: `npm i -D husky @commitlint/cli @commitlint/config-conventional`,
  `npx husky init`, then copy `templates/husky/*` and `templates/commitlint.config.js`.
  Pre-push runs `npm run ci:local` when that script exists.
- `CLAUDE.md` from `templates/CLAUDE.md`, with the placeholders filled in.
- `project.yml` at the repo root, exactly as given.
- The copyright header line `Copyright (c) 2026 Zak. All rights reserved.` goes at the top of every
  generated source file.

## Done when
The repo exists, its default branch holds the scaffold, `npm ci && npm run build` passes (or the
stack's equivalent), and the report has the repo URL.
