---
name: env-setup
description: Use when a project-factory build needs its environments (staging, production…) wired into the app, driven by the stack's env block and config.environments.
---

# Environment setup

Reads `stack.env` (`strategy`, `files`, `var`) and `config.environments`. Works for any stack: the
strategy decides the file format, nothing else changes.

## Rules for every strategy
- One variable picks the environment: `stack.env.var` (`APP_ENV` by default, `DOTNET_ENVIRONMENT`
  for .NET). The first entry of `config.environments` is the default. Staging first on purpose: a
  staging build that hits production fails loudly.
- One canonical file per environment at `stack.env.files` (expand `{env}`/`{Env}`), tracked in git,
  holding only public values (API URL, publishable key, feature flags).
- Secrets never go in these files. List each one in `SETUP.md` with where it lives: CI secret,
  hosting env (Vercel…), cloud environment, or `~/.app-release/<slug>/` on Zak's Mac.
- Every file you write gets the copyright header in `stack.copyright_comment` style (JSON files
  can't hold comments: skip it there).

## Per strategy
| strategy | Canonical files | How the build picks one |
|---|---|---|
| `ts-module` | `environment.<env>.ts` exporting one `environment` object | `templates/gen-environment.sh` writes a gitignored `environment.build.ts` from `$VAR`; call it from `prebuild` |
| `dotenv` | `.env.<env>` (public keys only, with the framework's public prefix: `VITE_`, `NEXT_PUBLIC_`, `EXPO_PUBLIC_`, `PUBLIC_`) | the framework's mode flag, or copy to `.env.local` with the same script in dotenv mode |
| `appsettings` | `appsettings.json` + `appsettings.<Env>.json`, copied to output | .NET reads `DOTNET_ENVIRONMENT`; add a `Settings` class bound with `IConfiguration` |
| `xcconfig` | `Config/<Env>.xcconfig` | one build configuration per environment in the Xcode project, values exposed via Info.plist |
| `plist` | `Config/<Env>.plist` | copied by a build phase script |

## Native app IDs
When `config.platform` is `native` or the stack has a `fastlane` block: production uses
`config.mobile.bundle_id`; other environments add `.<env>` and a " <Env>" name suffix. Put it where
the stack keeps app identity (`capacitor.config.ts`, `app.config.ts`, the xcconfig) and in
fastlane's `.env.<env>` files.

## CI check
Fail CI if a generated file (`environment.build.ts`, `.env.local`) is tracked.

## Done when
`stack.build` passes once per environment with `$VAR` set, and each build points at its own backend.
