---
name: fastlane-setup
description: Use when a project-factory build's stack has release fastlane (iOS/Android apps) — wires fastlane to build, sign and deploy to TestFlight and Play internal, driven by the stack's fastlane block.
---

# fastlane setup

Run only when `stack.release` is `fastlane`. iOS lanes when `ios`, `ios-widget` or `watchos-app` is
in `config.targets` (widgets and the watch app are embedded in the iOS archive: no lanes of their own),
mac lanes (`mac build` / `mac beta`, `app_platform: 'osx'`, scheme `fastlane.mac_scheme`) when
`macos-app` or `macos-widget` is, Android lanes when `android` is. Web, CLI and non-Apple desktop
targets never get here. match needs a profile for every bundle ID: the app plus each extension
suffix from `stacks/swiftui.yml extensions` (`.widget`, `.watchkitapp`, `.mac`, `.mac.widget`).

## Inputs from the stack's `fastlane` block
| Key | Becomes | Example (ionic-angular) |
|---|---|---|
| `prebuild` | `APP_PREBUILD` — run before the native build, `{platform}` = ios/android | `npm run build && npx cap sync {platform}` |
| `ios_workspace` or `ios_project` | `APP_IOS_WORKSPACE` / `APP_IOS_PROJECT` | `ios/App/App.xcworkspace` |
| `ios_scheme` | `APP_IOS_SCHEME` | `App` |
| `android_dir` | `APP_ANDROID_DIR` | `android` |

These go in `fastlane/.env.default`. The Fastfile itself never changes between stacks.

## Files (templates in `templates/`)
- `Gemfile`, `fastlane/Appfile`, `fastlane/Fastfile`, `fastlane/.env.default` (stack values above),
  `fastlane/.env.<env>` per environment (`APP_ENV`, `APP_BUNDLE_ID`, `APP_NAME` from env-setup's
  app IDs). Replace `__SLUG__`, `__NAME__`, `__BUNDLE_ID__`, `__APPLE_TEAM__` and the `__APP_*__`
  values.
- `bin/release <env> [ios|android]` runs the beta lanes.
- `.github/workflows/mobile-release.yml`: manual dispatch on macOS. Off for private repos by default
  (macOS minutes cost about 10x). Local releases from Zak's Mac are the default.

## Lanes (`bundle exec fastlane <ios|android> <lane> --env <env>`)
- `build` / `beta`: signing (match readonly / upload keystore) → `APP_PREBUILD` → gym or gradle →
  TestFlight internal / Play internal (draft).
- `metadata`: store text and screenshots. Never submits for review or promotes a track.

## Signing and secrets
**Default: reuse Zak's team-wide Apple keys; never wait on new ones.** Apple team `7C89MV6K4H`.
- App Store Connect API key: `~/.app-release/asc_api_key.json` if it exists, otherwise
  `~/.ember-release/asc_api_key.json` (Ember's key; it is team-wide, so it works for every app).
  Point `APP_ASC_KEY_JSON` in `fastlane/.env.default` at the one found. Never copy the key into the repo.
- Signing: Xcode automatic signing with that API key (`-allowProvisioningUpdates` plus the
  `-authenticationKey*` flags, as Ember's Fastfile does) and the "Apple Distribution: Zak Nixon
  (7C89MV6K4H)" certificate already in the login Keychain. No match repo and no `MATCH_PASSWORD`:
  Zak has none, so match stays off unless `accounts.yml` names a `match_git_url`.
- CI only builds and tests on the simulator, so it needs no signing secrets. Releases run from
  Zak's Mac (`bin/release`). Only `mobile-release.yml`, when turned on, needs the `ASC_*` secrets.
Other keys live outside the repo in `~/.app-release/` on Zak's Mac: `asc_api_key.json`,
`play-service-account.json`, `<slug>/upload.keystore` + `android-signing.properties`; match needs
`MATCH_PASSWORD` and `apple.match_git_url` from accounts. CI secrets: `ASC_KEY_ID`, `ASC_ISSUER_ID`,
`ASC_KEY_P8`, `MATCH_PASSWORD`, `MATCH_GIT_BASIC_AUTHORIZATION`, `PLAY_JSON_KEY`,
`ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PROPERTIES`.

## Order
1. App store provisioning (Zak's Mac) creates bundle IDs, the App Store record and match certs.
2. Play Console: the app needs one manual upload before the API can upload (a Zak step).
3. `bin/release staging` ships the first TestFlight and Play internal builds.

## Done when
Files committed, SETUP.md lists every secret and first-run command, and `bin/release staging` puts
a build in TestFlight and Play internal testing.
