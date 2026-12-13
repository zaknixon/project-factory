---
name: fastlane-setup
description: Use when a project-factory build is a mobile app (platform native) and needs fastlane hooked up to build, sign and deploy — iOS to TestFlight, Android to the Play internal track — locally and from CI.
---

# fastlane setup

For `config.platform: native` only. iOS lanes when `ios` is in `config.targets`, Android lanes when
`android` is.

## What it builds
- `Gemfile` (fastlane), `fastlane/Appfile`, `fastlane/Fastfile`, and `fastlane/.env.staging` and
  `.env.production` with `APP_ENV`, `APP_BUNDLE_ID` and `APP_NAME`. Templates are in `templates/`.
  Replace `__SLUG__`, `__NAME__`, `__BUNDLE_ID__` and `__APPLE_TEAM__`.
- Lanes, run as `bundle exec fastlane <ios|android> <lane> --env staging|production`:
  - `ios build` / `ios beta`: match signing (readonly) → web build → `cap sync` → gym → TestFlight
    upload (internal testers only)
  - `android build` / `android beta`: web build → `cap sync` → gradle bundle → Play internal track
    (draft)
  - `ios metadata` / `android metadata`: push store text and screenshots. Never submits for review.
- `bin/release` runs both platforms for an environment.
- `.github/workflows/mobile-release.yml`: manual dispatch (environment + platforms) on a macOS runner.
  It's off by default for private repos, because macOS minutes cost about 10x Linux. Local releases
  from Zak's Mac are the default.

## Signing and secrets (shared across apps)
Keys live outside every repo, in `~/.app-release/` on Zak's Mac:
- `asc_api_key.json` — App Store Connect API key (`key_id`, `issuer_id`, `key_filepath`). The same
  key Ember and app-provision use.
- `play-service-account.json` — Google Play service account with release rights.
- `match` stores certificates in the git repo from accounts (`apple.match_git_url`) and needs
  `MATCH_PASSWORD` in the environment.
- Android upload keystore: `~/.app-release/__SLUG__/upload.keystore` plus
  `android-signing.properties`. Create it once with `keytool` (the command goes in SETUP.md).
For the CI workflow, the same values become repo secrets: `ASC_KEY_ID`, `ASC_ISSUER_ID`,
`ASC_KEY_P8`, `MATCH_PASSWORD`, `MATCH_GIT_BASIC_AUTHORIZATION`, `PLAY_JSON_KEY`,
`ANDROID_KEYSTORE_B64` and `ANDROID_KEYSTORE_PROPERTIES`.

## Order with the other steps
1. app-store-provision (Zak's Mac) creates the bundle IDs, the App Store record and the match certs.
2. Play Console: the app must exist and have one manual upload before the API can upload. Report this
   as a Zak step.
3. Then `bin/release staging` ships the first TestFlight and Play internal builds.

## Done when
The files are committed, SETUP.md lists every secret and the first-run commands, and (on Zak's Mac)
`bin/release staging` puts a build in TestFlight and in Play internal testing.
