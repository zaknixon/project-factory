---
name: supabase-setup
description: Use when a project-factory build defines a Supabase database — reuse or create a project per environment, wire the client the stack uses, migrations and auth — from config.data and stack.db_client.
---

# Supabase setup

Skip when `config.data.database` is `none` or `stack.db_client` is `none`. Other databases get their
own skill; until then, do it by hand and note it in the report.

## 1. A project per environment
For each name in `config.data.envs`:
- If `config.data.use[env]` names an existing project, find it with the Supabase connector's
  `list_projects` and use it.
- Otherwise create `<slug>-<env>` with `create_project` in Zak's organization (from accounts; ask
  once if there are several). Region from `config.data.region`, default `us-east-1`.
  **This can bill.** Show Zak the cost the tool returns and wait for his OK.
- Wait for `ACTIVE_HEALTHY` (`get_project`).

## 2. Wire the client (`stack.db_client`)
| db_client | Package | Where the values go |
|---|---|---|
| `supabase-js` | `@supabase/supabase-js` | one `supabase` client module reading URL + publishable key from the env config |
| `supabase-csharp` | NuGet `Supabase` | `Supabase:Url` / `Supabase:Key` in `appsettings.<Env>.json`, a client registered at startup |
| `supabase-swift` | SPM `supabase-swift` | `SUPABASE_URL` / `SUPABASE_KEY` in the xcconfig, read from Info.plist |
| `supabase-dart` | pub `supabase_flutter` | `--dart-define` per environment |

Values come from `get_project_url` and `get_publishable_keys`. Public values only: never the
service-role key.

With `config.data.mode: local`, also run `npx supabase init` (adds `supabase/config.toml`) and note
the start command in SETUP.md. Local API http://127.0.0.1:54321, Studio http://127.0.0.1:54323.

## 3. Schema and auth
- `supabase/migrations/` at the repo root, whatever the stack. First migration: a `profiles` table
  keyed to `auth.users`, RLS on, users read and write only their own row.
- Apply to staging with `apply_migration`. Production only when Zak says so.
- Auth: email and password on. Social providers go in SETUP.md for later.
- `get_advisors` (security): fix anything critical.
- Types: `generate_typescript_types` for `supabase-js` stacks (into the stack's source folder,
  `types/database.ts`). Other clients: skip and note it.

## Done when
Each environment's build connects to its own project, the migration is on staging, and the report
has the dashboard links.
