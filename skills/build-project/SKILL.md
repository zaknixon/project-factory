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
Keys that mean the same thing are owned by one file, whatever the merge order says:
- **Hook tool** (`hooks`: husky, lefthook, pre-commit) comes from the stack, unless `project.yml`
  sets `hooks`. A profile's `repo.hooks` only lists which hooks run (`[commit-msg, pre-push]`); an old
  `husky:commit-msg` entry means `commit-msg`, never "use husky".
- **CI workflow names** are the file names in `skills/ci-setup/templates/github/` (`gates`,
  `ticket-check`, `linear-on-merge`). Read an old `pr-gates` / `pr-ticket-check` as those.
Zak's accounts come from the prompt or `accounts.yml`. Use them, and never create a new account on a
service Zak already has.

`targets` is a list: a project can ship to several places at once (web + ios + android, or ios +
ios-widget + watchos-app). Read `macos` in an old file as `macos-app`. Every step below runs only for
the targets it applies to, never because of `platform` alone.

If `stack` is empty, pick the file in `stacks/` that best fits the idea and targets (web + ios +
android: ionic-angular or expo; Apple only: swiftui; cli: python-cli), and note why in the report.
If `targets` has ios-widget, macos-app, macos-widget or watchos-app and the stack's own `targets`
doesn't list them, add a SwiftUI part (`apps/apple`, stack swiftui) for those targets and say so. If no stack fits (say, a Go CLI), write a new `stacks/<id>.yml` in this repo
following `stacks/README.md`, and commit it on a branch for Zak to review.

Expand placeholders in every string: `{slug}`, `{Name}`, `{Display}`, `{name}`, `{env}`, `{Env}`,
`{platform}`.
- `{Display}` is `name` exactly as written ("LiDAR Body Scan"): store records, app display name.
- `{Name}` is `name` in PascalCase for code and paths: split on spaces, `-` and `_`, capitalize each
  word's first letter and keep the rest as written, then join. "LiDAR Body Scan" → `LiDARBodyScan`,
  "stand planner" → `StandPlanner`. Drop anything but letters and digits; if it starts with a digit,
  prefix `App`. Say the value in the report (**Assumed**).

### Device-only features
Some features can't run on the CI simulator (LiDAR, camera depth, NFC, Bluetooth hardware, real
HealthKit or motion data). Read them from `project.yml: hardware_only` (a list such as
`[lidar]`), or infer them from the goal and add them under **Assumed**. Then:
- Tests that need them carry one tag: Swift Testing `.tags(.hardwareOnly)` (XCTest: a
  `HardwareOnly` test plan, or `try XCTSkipUnless(<capability check>)`). Other stacks: the test
  runner's skip or tag with the same name.
- CI skips that tag (`-skip-testing` / the test plan without it); the hooks run everything.
- The report and SETUP.md list them as **Test on device**: each feature, with the devices from
  `hardware_testing.devices` (for example "LiDAR scanning: test on iPhone 15 Pro Max"). That is a
  test to run, not a setup step waiting on Zak.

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
A part can be **folded into another** instead of getting its own folder and host, for example
`mount: site/blog`, meaning a blog at `/blog` of the marketing site. Build it inside that part
(see the stack's notes) and skip its own repo, CI job and deploy. Zak chose this for Beaut: one
project, and search traffic stays on one domain. When the setup app asks for a blog subdomain,
offer the fold.

## 2. Run the steps
| Order | Step | Skill | Runs when |
|---|---|---|---|
| 1 | repo | repo-bootstrap | always |
| 1a | vault | vault-setup | `vault.enabled` (default on; `mac` in a cloud run) |
| 1b | icon | (below) | always |
| 2 | ci | ci-setup | always |
| 3 | envs | env-setup | always |
| 4 | data | supabase-setup | `data.database: supabase` |
| 5 | release | fastlane-setup | a store target (ios, ios-widget, watchos-app, macos-app, macos-widget, android) and that part's stack has `release: fastlane` |
| 5 | release | none yet: msix, dmg, docker (`vercel` is web-deploy) | do by hand, then note the skill to write |
| 5b | deploy | web-deploy | each part with a `host` (web / api targets only; a cli project has none) |
| 5c | schedule | none yet | cli with `schedule.runs: schedule`: a GitHub Actions cron workflow, or launchd on Zak's Mac when it needs local files |
| 6 | video | video-setup | `zak_on_camera` or `modules.video` |
| 6 | observability, payments, ota | none yet | the module is on |
| 7 | appstore, play | store-provision | appstore: any Apple target (one record per app; widgets and watch apps are bundle IDs inside it, macOS a second platform on the same record). play: android (Chrome; asks before creating store apps) |

Follow `project.yml: steps` when it's given: `skip (...)` means skip, `app` means the setup page
already did it, and `mac` means list the commands for Zak. For appstore and play, run store-provision through Claude in
Chrome instead of listing them: Zak is signed in there. A failed step blocks only the steps that
depend on it.

### Icon
If `icon.asset` is set, fetch it with the claude-artifacts connector's `read_asset` (slug
`icon.artifact`, id `icon.asset`), commit the source as `assets/icon.<ext>`, and generate the sizes
the stack needs: Capacitor `npx @capacitor/assets generate`, Expo `app.json` icon, Xcode
AppIcon set, .NET `.ico` (16–256), web favicons + `apple-touch-icon`. If it can't be fetched, or no
icon is set, never wait for one: make a placeholder `assets/icon.png` (1024px, a solid colour from the
slug, the first letter of each word of `{Display}` in white, centred) with
`magick -size 1024x1024 xc:'<colour>' -gravity center -fill white -pointsize 460 -annotate 0 '<letters>' assets/icon.png`,
generate the sizes from it, and list it in the report as **Placeholder icon** (Zak can drop a real one in later).
- The asset is often a **screenshot** of the setup app (portrait, rounded card corners, UI buttons
  in a corner). Look at it first. Crop the largest square that avoids those, and save it as
  `assets/icon-square.png`. Then make a 1024px master, `assets/icon.png`. If that means upscaling
  (Beaut went from 289px to 1024px), say so in the report. Zak is fine keeping a soft starter icon.
- Use ImageMagick (`magick`), which is on Zak's Mac. PIL isn't installed.
- **Expo:** replace `icon.png`, the Android adaptive foreground, background and monochrome,
  `splash-icon.png` and `favicon.png`. Delete the template's `expo.icon` and starter images.
- **Astro and other web parts:** `favicon.ico` (16/32/48), `apple-touch-icon.png` (180),
  `icon-192.png` and `icon-512.png`.

## 2a. Show progress
Zak watches the build in the `factory-progress` pane (a Claude Code mod that reads
`/Users/vertiv/.claude/factory-progress.json`). Write that file at the start, then again each time a
step changes:
```json
{ "project": "{Name}", "updated": "HH:MM",
  "steps": [ { "id": "repo", "label": "Repo + scaffold", "status": "running" },
             { "id": "play", "label": "Play app", "status": "waiting",
               "action": "Say yes to the Play declarations" } ] }
```
- One entry per step in the table above. Leave out steps that don't run.
- `status` is one of `done`, `running`, `waiting` (needs Zak), `blocked` or `skipped`.
- `label`: 3 words at most. `note`: a few words, such as `staging + prod`.
- `action` (only when waiting): the one thing Zak does, starting with a verb.
- Order: waiting first, then running, then the rest in step order.

At the end, remove everything that's finished from the waiting list, so the pane shows what's left
to do and nothing else.

## 3. Ask Zak before
Anything that bills (new Supabase project, paid plan, domain), pushing to the default branch of a
repo that already existed, or touching production data or a live store listing.

## 4. Finish
- Commit straight to the default branch if this run created the repo. Otherwise open a PR
  `chore: initial setup from project-factory`.
- Write `SETUP.md` in the new repo: what was built, links, secrets still needed and where they go,
  and the Mac commands.
- Report back: **Built** (with links), **Waiting on Zak**, **Assumed**, **Test on device**,
  **Skills to write**.
- Not this run's job, so never list them as waiting on Zak: the Linear project and registration
  with Enso, Master Blaster and the planner (the hub does them after a real build; a dry run shows
  them as its registration preview), and git hook installation when the run can't write `.husky/`
  or `.git/hooks` (the hub installs them).
