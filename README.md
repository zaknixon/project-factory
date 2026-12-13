# project-factory

Builds a new project, connected from day one, from one file: `project.yml`.

- `profiles/` — reusable setups ("Reuse Ember"). A project inherits every value in its profile.
- `accounts.example.yml` — the accounts Zak already has. Copy to `accounts.yml`. IDs only, never keys.
- `schema/project.example.yml` — what the setup app writes for each new project.
- `skills/` — Claude Code skills. `build-project` runs the others in order.

The setup app (claude.ai artifact "Project setup") writes `project.yml` and starts a Claude Code
run with this repo attached. That run follows `skills/build-project/SKILL.md`.

## Skills

| Skill | Builds | Runs |
|---|---|---|
| build-project | Reads project.yml, runs the skills below in order, reports | Cloud |
| repo-bootstrap | Repo (GitHub or GitLab), merge settings, labels, husky + commitlint, CLAUDE.md, project.yml | Cloud |
| ci-setup | PR gates, ticket check, Linear on merge | Cloud |
| env-setup | staging / production config, app ID per environment | Cloud |
| supabase-setup | Supabase projects per environment, keys into env, first migration | Cloud (Supabase connector) |
| fastlane-setup | Fastfile, Appfile, match signing, TestFlight + Play internal lanes, release workflow | Cloud writes it; first run on Zak's Mac |
| app-store-provision | Bundle ID, capabilities, App Store Connect record, signing | Zak's Mac (zaknixon/app-provision) |

Still to write: observability-setup (Sentry + PostHog), payments-setup (RevenueCat / Stripe),
ota-setup (Capgo), play-provision, web-deploy (Vercel), save-template.

## Using the skills in Claude Code

Attach this repo to the session (or clone it next to the new project) and copy or symlink
`skills/*` into `.claude/skills/`. Then: "Build the project in project.yml".
