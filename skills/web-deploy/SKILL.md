---
name: web-deploy
description: Use when a project-factory build has parts with a web host (Vercel today) — create one host project per part rooted at its folder, linked to the repo, with APP_ENV per environment, preview deploys per PR and production held until Zak says go and a domain exists.
---

# Web deploy

Uses: `parts[]` (`id`, `folder`, `host`, `address`, `public`), `domain`, `deploy.web`, `repo.*`,
`environments`, `stack.env.var`, accounts (the Vercel team).

Runs once per part with a `host`. A part with no `address` is internal: preview URLs only.

## 0. Ask first
Creating a project on the team plan costs nothing, but a deploy publishes. Ask Zak once, for every
part together: "create <n> Vercel projects in <team>, previews only?" Production waits for a
domain and his explicit go.

## 1. Vercel project per part
Team from accounts (`vercel teams ls`; ask once if there are several). Name `{slug}-{part.id}`,
or `{slug}-app` / `{slug}-site` for the main app and marketing site.

Write the body to a file. `vercel api` rejects stdin and `printf` pipes with "Invalid JSON":
```bash
cat > /tmp/vp.json <<JSON
{"name":"{slug}-site","rootDirectory":"apps/site","framework":"astro",
 "gitRepository":{"type":"github","repo":"{owner}/{repo.name}"}}
JSON
vercel api "/v11/projects?teamId=<team>" -X POST --input /tmp/vp.json --raw
```
`framework`: `astro`, `nextjs`, `vite`, or `null` for Expo web (which then needs a `vercel.json`
with build and output, below). The output can end with a hint line, so read it as text and don't
pipe it straight into a JSON parser. A 4xx about the repo means the Vercel GitHub app can't see it:
ask Zak to grant it access, then retry.

## 2. Environment variable per target
One POST per target, because an array body is rejected:
```bash
for t in preview development production; do
  v=staging; [ $t = production ] && v=production
  echo "{\"key\":\"APP_ENV\",\"value\":\"$v\",\"type\":\"plain\",\"target\":[\"$t\"]}" > /tmp/e.json
  vercel api "/v10/projects/<name>/env?teamId=<team>&upsert=true" -X POST --input /tmp/e.json --raw
done
```
The key is `stack.env.var`. The first entry of `environments` goes on preview and development, and
`production` goes on production. Public values stay in the part's tracked `.env.<env>` files.
Secrets go in here only when a server needs them, with `"type":"encrypted"`.

## 3. `vercel.json` in each part's folder
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "installCommand": "cd ../.. && npm ci",
  "git": { "deploymentEnabled": { "main": false } }
}
```
- `installCommand` only in a monorepo with workspaces at the root.
- `git.deploymentEnabled.main: false` holds production. Remove it when Zak says go.
- Expo web adds `"buildCommand": "bash scripts/gen-env.sh && npx expo export --platform web"`,
  `"outputDirectory": "dist"`, an SPA rewrite `{"source":"/(.*)","destination":"/index.html"}`, and
  `web.output: "single"` in `app.config.ts`.
- Astro: `npm run build` already runs `astro build --mode ${APP_ENV:-staging}`.

New projects get Deployment Protection on previews and skip parts a commit didn't touch
(`enableAffectedProjectsDeployments`). Leave both as they are.

## 4. Domain
`address` under `domain` (`www`, `app`, `docs`…). If `domain` has no TLD or isn't on the team,
skip and list "buy/attach domain" under Waiting on Zak. Otherwise, after Zak's go:
`vercel domains add <address> <project> --scope <team>`, then give him the DNS records it prints.
Buying a domain bills: ask.

## Done when
Each part's project exists and is linked, the setup PR shows a passing `Vercel – <name>` check with
a preview URL per part, production is held, and the report lists the dashboard links, the preview
URLs and the domain step.
