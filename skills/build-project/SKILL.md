---
name: build-project
description: Use when asked to build, set up or bootstrap a new project from a project.yml (written by the Project setup app), or when a Claude Code run starts with "Build the new project". Merges defaults, stack, profile and project into one config and runs the generic setup skills with it.
---

# Build a project from project.yml

The skills are generic: they do actions. Everything about the project — language, framework,
commands, file names — comes from data.

## 1. Build the config
Merge these, later files winning, key by key:
1. `defaults.yml` — Zak's defaults for every project
2. `stacks/<stack>.yml` — commands and conventions for the stack (`project.yml: stack`, or the profile's)
3. `profiles/<profile>.yml` — a reusable setup such as Ember (optional)
4. `project.yml` — this project's answers
Zak's accounts come from the prompt or `accounts.yml`. Use them, and never create a new account on a
service Zak already has.

If `stack` is empty, pick the file in `stacks/` that best fits the idea, platform and targets, and
note why in the report. If no stack fits (say, a Go CLI), write a new `stacks/<id>.yml` in this repo
following `stacks/README.md`, and commit it on a branch for Zak to review.

Expand placeholders in every string: `{slug}`, `{Name}` (PascalCase), `{name}`, `{env}`, `{Env}`,
`{platform}`.

## 1a. Parts
`parts:` lists everything the project ships. The first is the main app; others are a marketing
site, docs, blog, admin or a second web app. Each part has its own `stack`, `folder`, `repo`, `host`,
`address` and `database` flag; repo host, database, accounts, Linear and Figma are shared.
- `repo.layout: monorepo` (default when there are parts): one repo, each part in `apps/<folder>`,
  scaffolded from its own stack inside that folder. Add a root README listing the parts, and npm/pnpm
  workspaces when every part is a Node stack.
- `repo.layout: separate`: one repo per part (`parts[].repo`), each bootstrapped on its own.
- `repo.layout: single`: no extra parts; the app lives at the repo root (`folder: .`).
Run repo-bootstrap's scaffold, ci-setup's gates and env-setup once per part, with that part's stack
merged in and commands run from its folder. In a monorepo, CI gets one Gates job per part, filtered
to changes under its folder. supabase-setup runs once; only parts with `database: true` get the
client wired. A part with no `address` is internal: deploy it with preview URLs only.

## 2. Run the steps
| Order | Step | Skill | Runs when |
|---|---|---|---|
| 1 | repo | repo-bootstrap | always |
| 1b | icon | (below) | always |
| 2 | ci | ci-setup | always |
| 3 | envs | env-setup | always |
| 4 | data | supabase-setup | `data.database: supabase` |
| 5 | release | fastlane-setup | `release: fastlane` and an ios or android target |
| 5 | release | none yet: msix, dmg, vercel, docker | do by hand, then note the skill to write |
| 5b | deploy | none yet (web-deploy) | each part with a `host`: create the host project rooted at its folder, attach `address` under `domain`, preview per PR; DNS is a Zak step |
| 6 | observability, payments, ota, video | none yet | the module is on |
| 7 | appstore, play | store-provision | native with ios / android targets (Chrome; asks before creating store apps) |

Follow `project.yml: steps` when it's given: `skip (...)` means skip, `app` means the setup page
already did it, and `mac` means list the commands for Zak. For appstore and play, run store-provision through Claude in
Chrome instead of listing them: Zak is signed in there. A failed step blocks only the steps that
depend on it.

### Icon
If `icon.asset` is set, fetch it with the claude-artifacts connector's `read_asset` (slug
`icon.artifact`, id `icon.asset`), commit the source as `assets/icon.<ext>`, and generate the sizes
the stack needs: Capacitor `npx @capacitor/assets generate`, Expo `app.json` icon, Xcode
AppIcon set, .NET `.ico` (16–256), web favicons + `apple-touch-icon`. If it can't be fetched, or no
icon is set, keep the scaffold's icon (or a plain placeholder with the project's initial) and list
it in the report.

## 3. Ask Zak before
Anything that bills (new Supabase project, paid plan, domain), pushing to the default branch of a
repo that already existed, or touching production data or a live store listing.

## 4. Finish
- Commit straight to the default branch if this run created the repo. Otherwise open a PR
  `chore: initial setup from project-factory`.
- Write `SETUP.md` in the new repo: what was built, links, secrets still needed and where they go,
  and the Mac commands.
- Report back: **Built** (with links), **Waiting on Zak**, **Assumed**, **Skills to write**.
