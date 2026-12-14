# Skill notes from the Beaut build (2026-12-13)

What the build did by hand, and what a skill for each step needs.

**Folded in 2026-12-13.** Every note below now lives in a skill or a stack file: repo-bootstrap,
ci-setup, build-project (icon, folding a part, progress file), `stacks/expo.yml` and `stacks/astro.yml`
(`notes:`), web-deploy, store-provision and video-setup. Keep this file as the history; change the
skills, not this file.

## build-project / repo-bootstrap
- **Repo that exists but is empty** (the setup app makes it first). There is no default branch to
  open a PR against. What worked: push a one-file base commit (README) to `main`, set
  `default_branch=main` (an empty repo reports `master`), protect it, then put the setup on
  `chore/initial-setup` and open the PR.
- **Folding a part into another.** Zak chose a blog at `/blog` of the marketing site over a
  `blog.{domain}` part: one Astro project and one Vercel project, and search traffic stays on one
  domain. Add `parts[].mount: <part id>/<path>` (or a `blog` default of "folded into marketing")
  so the setup app can offer it.
- **Domain without a TLD** (`domain: beaut`). Skip attaching domains and list it under Waiting on Zak.
- Push with `HUSKY=0` for the base commit: the pre-push hook needs the workspace installed.

## stacks
- `astro.yml`: Astro 7 needs Node >= 22.23.4. Pin `.nvmrc` to 24 and use `node-version-file` in CI.
- `expo.yml`: SDK 58 + RNTL 14 has an async `render` (`await render(...)`). TS 6 doesn't load
  global jest types: import `test`/`expect` from `@jest/globals`. Test files must live outside
  `src/app/`, because every file there is an Expo Router route. Mock AsyncStorage in
  `__mocks__/`. Swap `app.json` for `app.config.ts` so `APP_ENV` picks identity. Use web
  `output: single` for a Vercel SPA.
- Monorepo: npm workspaces, one Gates matrix job per part, filtered with `dorny/paths-filter`.

## web-deploy (new skill)
- `vercel api "/v11/projects?teamId=<team>" -X POST --input <file>` with `name`,
  `rootDirectory`, `framework` and `gitRepository: {type: github, repo}`. Read the body from a
  file; stdin gave "Invalid JSON". Output can carry a trailing hint line, so don't pipe it straight
  into `json.load`.
- Env vars: one POST per target to `/v10/projects/<p>/env?upsert=true`. An array body is rejected.
- Previews only until a domain and Zak's go: `"git": {"deploymentEnabled": {"main": false}}` in each
  part's `vercel.json`. Monorepo install: `"installCommand": "cd ../.. && npm ci"`.
- Asking first: creating projects is free on the team plan, but deploying publishes. Ask.

## icon
- The setup-app asset can be a screenshot (rounded card corners, UI buttons in a corner,
  portrait). Crop a square that avoids them, and warn when upscaling (Beaut: 289px to 1024px).
- Expo: replace `icon.png`, the adaptive foreground/background/monochrome, `splash-icon.png`
  and `favicon.png`. Delete the template's `expo.icon` and starter images. Astro: `favicon.ico`
  (16/32/48), `apple-touch-icon.png` (180) and `icon-192/512.png`. ImageMagick (`magick`) is on
  Zak's Mac; PIL isn't.

## video (new skill)
- With `modules.video` and `zak_on_camera`, create a Takes project named after the app and a
  session with a first script from `goal`, written to the style guide
  (`EmberContent/writing/zak-writing-style-guide.md`). Use `open: false`.

## appstore (Mac)
- `appstore-provision/defaults.yml` has `bundle_id_prefix: com.graylight`, so pass
  `--bundle-id {mobile.bundle_id}` (and `.staging`). The app-record step needs the Apple ID + 2FA.

## play-provision (still to write)
- Create the "{Name}" and "{Name} Staging" apps in the Play account and an upload keystore in
  `~/.app-release/{slug}/`.

## Progress display
- A Claude Code mod (`factory-progress`) shows a pane of the build steps, read from
  `~/.claude/factory-progress.json` (`{project, updated, steps: [{id, label, status, note}]}`).
  build-project could write that file as it goes.
