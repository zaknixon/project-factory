---
name: env-setup
description: Use when a project-factory build needs staging and production environments wired — env files, the generated build config, app IDs per environment — from config.environments.
---

# Environment setup

One variable picks the environment: `APP_ENV` (`staging` by default, or `production`). Staging is
the default on purpose: a staging build that fails against production data fails loudly.

1. Canonical config per environment, tracked in git and never written by a build:
   - Angular: `src/environments/environment.staging.ts` and `environment.production.ts`
   - Vite/Next: `.env.staging` and `.env.production`, holding only public values (URL, anon key)
2. Generated build config, gitignored: copy `templates/gen-environment.sh` to `scripts/`. It writes
   `environment.build.ts` (or `.env.local`) from the canonical file for `APP_ENV`. Wire it into the
   `prebuild` scripts.
3. Native: app ID per environment from `config.mobile.bundle_id`. Staging adds `.staging` and the
   name gets a " Staging" suffix. Set it in `capacitor.config.ts` and in fastlane's `.env.staging`
   and `.env.production`.
4. Secrets (service keys, API tokens) never go in these files. List each one in `SETUP.md` with where
   it belongs: CI secret, Vercel env, or `~/.app-release/<slug>/` on Zak's Mac.
5. Add a CI check that fails if the generated file is tracked.

## Done when
`APP_ENV=staging npm run build` and `APP_ENV=production npm run build` both pass, and each build
points at its own backend.
