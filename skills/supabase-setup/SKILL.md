---
name: supabase-setup
description: Use when a project-factory build needs its Supabase database — reuse or create a project per environment, put URLs and keys into the env config, set up migrations and auth — from config.data.
---

# Supabase setup

Skip this step when `config.data.database` is `none`.

## 1. A project per environment
For each name in `config.data.envs`:
- If `config.data.use[env]` names an existing project, find it with the Supabase connector's
  `list_projects` and use it.
- Otherwise create `<slug>-<env>` with `create_project`, in Zak's Supabase organization (from
  accounts; ask once if there are several). Region `us-east-1` unless the profile says otherwise.
  **This can bill.** The tool returns a cost. Show it to Zak and wait for his OK before confirming.
- Wait until the status is `ACTIVE_HEALTHY` (poll `get_project` every few seconds).

## 2. Wire it in
- `get_project_url` and `get_publishable_keys` give the values for each environment's canonical
  config (env-setup). Public values only: never the service-role key.
- With `config.data.mode: local`, also add `supabase/config.toml` (`npx supabase init`) and an
  `npm run db:start` script. Local defaults: API at http://127.0.0.1:54321, Studio at
  http://127.0.0.1:54323.

## 3. Schema and auth
- `supabase/migrations/` holds the migrations. Add a first migration with a `profiles` table keyed
  to `auth.users`, row level security on, and a policy so users read and write only their own row.
- Apply it to staging with `apply_migration`. Apply to production only when Zak says so.
- Auth: email and password on by default. Social providers are left for later and listed in SETUP.md.
- Run `get_advisors` (security) and fix anything critical.
- Generate types with `generate_typescript_types` into `src/types/database.ts`.

## Done when
Each environment's build connects to its own project, the migration is applied to staging, and the
report has the dashboard links.
