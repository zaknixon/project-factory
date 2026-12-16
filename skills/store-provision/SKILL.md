---
name: store-provision
description: Use when a project-factory build has ios or android targets and needs its App Store and Google Play setup — bundle IDs through the App Store Connect API, then the App Store Connect "New App" record and the Play Console "Create app" form through Claude in Chrome, under the right developer accounts. Replaces the "mac" appstore / play steps.
---

# Store provision (App Store + Google Play)

Uses: `name`, `mobile.bundle_id`, `environments`, `targets`, accounts.
Walked through end to end for Beaut on 2026-12-13. Every form was filled and checked, then cancelled
at Zak's request.

## Rules
- **Accounts. Never use Drop Technologies or Hone Consulting** (Zak, 2026-12-13):
  - Apple: team **Zak Nixon, 7C89MV6K4H** (Individual). App Store Connect provider shows
    "Zak Nixon | 274387301". The Apple team switcher also lists Hone Consulting LLC; don't pick it.
  - Google Play: Chrome account **zak@graylight.io** (it is `/u/2/` in Zak's Chrome), developer
    account **Graylight, LLC** (ID 6384842182292277961; it also holds Ember Hunt). `/u/0/`
    (znixon@gmail.com) has no developer account and lands on a signup page: never sign up.
- **Ask before creating any store app.** A new app is permanent on both stores (Play can't delete one;
  an App Store record can only be removed, never renamed to a used name). Zak may want the run checked
  only, without creating anything. Fill every field, screenshot, then ask: create, or cancel.
- The two Play declarations are legal acceptances. Tick them only after Zak says yes in chat.
- One app per environment: `{Display}` → `{bundle_id}` and `{Display} Staging` → `{bundle_id}.staging`.
- Extra Apple targets add bundle IDs, not apps: for each of ios-widget, watchos-app, macos-app and
  macos-widget in `targets`, register `{bundle_id}{suffix}` and `{bundle_id}.staging{suffix}` (suffixes
  in `stacks/swiftui.yml extensions`) with the App Groups capability on the app and widgets
  (`group.{bundle_id}`). A macOS app goes on the same App Store record as a second platform (+ macOS
  in App Store Connect), not a new record. Pass the extra pairs to the script below.

- Records made already: when `project.yml: mobile.app_store` lists them (name, bundle_id, app_id, sku per
  environment), skip section 2 for those, use those names, and list them in SETUP.md with their App
  Store Connect links (`https://appstoreconnect.apple.com/apps/<app_id>`).

## 1. Bundle IDs (no password)
```bash
node skills/store-provision/scripts/asc-bundle-ids.mjs \
  {bundle_id} "{Display}" {bundle_id}.staging "{Display} Staging"
```
This uses the App Store Connect API key in `/Users/vertiv/Projects/appstore-provision/.env`, so it
never touches an Apple ID. It is safe to re-run: existing IDs print `exists`. It also lists app
records, so it doubles as the "nothing was created" check. A bundle ID is a developer-portal
identifier, not a store listing.

## 2. App Store Connect record (Chrome)
Zak is signed in at appstoreconnect.apple.com. If `idmsa.apple.com` asks for a sign-in, stop and ask
him to sign in. The fastlane session in `~/.fastlane/spaceship` is old, so `produce` prompts.
1. `https://appstoreconnect.apple.com/apps` → the blue **+** next to "Apps" → **New App**.
2. Platforms: tick **iOS**. Name: `{Display}` (30 characters max).
3. Primary Language and Bundle ID are native `<select>`s. `form_input` sets them visually, but
   React doesn't see it ("This field is required"). Instead **click the select, type the option's
   text, press Return**: `English (U.S.)`, then `{Display} - ` for the bundle. The selects move down
   when a validation error appears, so take a screenshot before each click.
4. SKU: `{slug}-ios`. User Access: **Full Access**.
5. **Never press Escape**: it closes the whole dialog, and everything has to be filled in again.
6. **Create**. Names are global: "Beaut" was taken, and the error sits under Name. Ask Zak for a name
   (Beaut picked "Beaut Tracker"); it can change before release.
7. Repeat for `{Display} Staging` with `{bundle_id}.staging` and SKU `{slug}-staging-ios`.

## 3. Google Play app (Chrome)
1. `https://play.google.com/console/u/2/developers/6384842182292277961/create-new-app`. Check
   that the avatar reads "Zak Nixon (zak@graylight.io)" (`find` "Google account avatar").
2. App name: `{Display}`. Package name: `{bundle_id}` → **Check availability** shows "Package name
   available". The package is fixed at creation now, not at first upload.
3. Default language English (United States). App or game: **App**. Free or paid: **Free** (payments
   module off. Free can't become paid after publishing; in-app purchases are still possible).
   Choosing Free shows an "automatic protection" (installer check) note: leave it on.
4. Declarations, **after Zak's yes**: tick "Confirm app meets the Developer Program Policies" and
   "Accept US export laws".
5. **Create app** (bottom right). Repeat for `{Display} Staging` / `{bundle_id}.staging`.
6. Cancel with the **Cancel** button (bottom right), which returns to the account home.

## After
- iOS signing: `match` in `/Users/vertiv/Projects/appstore-provision` (API key, no password).
- Android upload key: `keytool -genkeypair ... -keystore ~/.app-release/{slug}/upload.keystore`.
- Play's "Declare your trader status by February 2027" banner is account-level, not per app.

## Done when
The bundle IDs exist under team 7C89MV6K4H. Either both stores show the apps under the right accounts
(the script lists the App Store records), or, in a check-only run, both forms were filled, captured
and cancelled, and the script prints `app records: none`.
