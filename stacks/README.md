# Stacks

A stack file is the data the generic skills need to work on one kind of project. Skills never
hard-code a framework: they read these keys.

| Key | Used by | Meaning |
|---|---|---|
| `targets` | build-project, setup app | Deployment targets this stack builds itself. Others in `config.targets` need another part (Apple widget/watch/Mac targets: a SwiftUI part) |
| `extensions` | repo-bootstrap, fastlane-setup, store-provision | swiftui only: one Xcode target per Apple target, its bundle suffix, host app and App Group |
| `scaffold` | repo-bootstrap | Shell commands that create an empty project in `.` (run when no `scaffold_from`) |
| `toolchain` | ci-setup | Runtime to install in CI: `node`, `dotnet`, `xcode`, `rust`, `python`… with a version |
| `install` / `build` / `test` / `lint` | ci-setup, hooks | Commands, run from the repo root |
| `runner` | ci-setup | CI machine: `ubuntu-latest`, `windows-latest`, `macos-15` |
| `gitignore` | repo-bootstrap | github/gitignore template name(s) |
| `hooks` | repo-bootstrap | `husky` (Node), `pre-commit` (Python), `lefthook` (anything else) |
| `tools` | build-project | Mac-wide dev tools the build installs if missing (`brew install`, `npm i -g`, `pipx install`). Listed ones install without asking; anything else asks Zak first in the hub |
| `env.strategy` | env-setup | `ts-module`, `dotenv`, `appsettings`, `xcconfig`, `plist` |
| `env.files` | env-setup | Canonical file per environment, with `{env}` |
| `db_client` | supabase-setup | How the app talks to Supabase: `supabase-js`, `supabase-csharp`, `supabase-swift`, `none` |
| `release` | build-project | `fastlane` (iOS/Android), `msix`, `dmg`, `vercel`, `docker`, `none` |
| `copyright_comment` | repo-bootstrap | Comment style for the header line |
| `typecheck` | ci-setup, hooks | Type check command, or empty when `lint` already covers it |
| `notes` | repo-bootstrap | Fixes the last real build of this stack needed. Apply each after scaffolding; add new ones when a build teaches you something |

Add a stack by copying the closest file. The setup app's stack dropdown should match these ids.
