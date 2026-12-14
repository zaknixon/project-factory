# project-factory

Builds a new project, connected from day one, from one file: `project.yml`. The skills are generic:
they do the actions (make a repo, wire CI, set up environments, a database, store releases) and read
everything stack-specific from data.

## Layers (later wins)

1. `defaults.yml` — one default for every setting (repo labels, merge rules, CI gates, environments).
2. `stacks/<stack>.yml` — how one kind of project works: scaffold, toolchain, install/build/test/lint
   commands, CI runner, env file format, database client, release method. See `stacks/README.md`.
3. `profiles/<profile>.yml` — a past setup to reuse ("Reuse Ember"): a stack plus accounts, modules
   and optionally `scaffold_from` a real repo.
4. `project.yml` — what the setup app writes for this project.

Example: a C# desktop app with `stack: dotnet-desktop` gets a repo, Gates CI on `windows-latest` with
`dotnet build/test/format`, `appsettings.<Env>.json` environments, Supabase through `supabase-csharp`
if a database is defined, and no fastlane (its release is `msix`).

Stacks today: ionic-angular, expo, swiftui, nextjs, vite-react, astro, tauri, electron,
dotnet-desktop, dotnet-avalonia. A build on an unknown stack writes a new stack file on a branch.

## Skills

| Skill | Does | Reads | Runs when |
|---|---|---|---|
| build-project | Merges the layers, runs the others in order, reports | everything | always |
| repo-bootstrap | Repo on GitHub, GitLab or Bitbucket (one repo with a folder per part, or a repo per part), scaffold, merge rules, labels, hooks, CLAUDE.md | `repo`, `stack.scaffold`, `stack.hooks` | always |
| ci-setup | Gates (install, lint, build, test), ticket check, Linear on merge | `stack.toolchain`, `stack.runner`, commands | always |
| env-setup | One config per environment, picked by one variable | `stack.env`, `environments` | always |
| supabase-setup | Supabase project per environment, client wired, first migration | `data`, `stack.db_client` | a database is defined |
| fastlane-setup | TestFlight + Play internal lanes, signing, release workflow | `stack.fastlane`, `mobile` | `stack.release: fastlane` |
| web-deploy | Vercel project per part, linked to the repo, APP_ENV per environment, previews per PR, production held | `parts`, `domain`, `stack.env` | a part has a `host` |
| vault-setup | Obsidian vault per project (inputs: competitors, news, reports, data, product, ideas; decisions, research, specs, retros, runs), path wired into CLAUDE.md | `vault`, `name`, `goal` | `vault.enabled` (default) |
| video-setup | Takes project + first script from the goal, in Zak's voice | `goal`, `zak_on_camera`, `modules.video` | video on |
| store-provision | Bundle IDs (ASC API), App Store record and Play app (Claude in Chrome), right accounts, asks before creating | `mobile`, `name` | ios / android target |

Notes for the next skills: [docs/skill-notes-beaut.md](docs/skill-notes-beaut.md).

Still to write: observability-setup (Sentry + PostHog), payments-setup (RevenueCat / Stripe),
ota-setup (Capgo), msix-release, save-template.

Planned as its own repo, not a skill here: **project-planner**. It reads a project's vault
(`inputs/`), writes decisions to `decisions/` and turns them into Linear tickets. Start from the
portable pipeline in `LinearAgency/pipeline/`.

## Other files
- `accounts.example.yml` — accounts Zak already has. Copy to `accounts.yml`. IDs only, never keys.
- `schema/project.example.yml` — the shape of `project.yml`.

The setup app (claude.ai artifact "Project setup") writes `project.yml` and starts a Claude Code run
that clones this repo and follows `skills/build-project/SKILL.md`.
