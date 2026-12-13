---
name: build-project
description: Use when asked to build, set up or bootstrap a new project from a project.yml (written by the Project setup app), or when a Claude Code run starts with "Build the new project". Runs the project-factory skills in order and reports what was built.
---

# Build a project from project.yml

## Inputs
1. `project.yml` — given in the prompt or in the repo root. If it's only in the prompt, save it as
   `project.yml` in the new repo once that repo exists.
2. `profiles/<profile>.yml` from this repo. Every key the project doesn't set comes from here.
3. Zak's accounts — listed in the prompt, or `accounts.yml`. Use those accounts. Never create a new
   account on a service Zak already has.

Merge them in that order (profile, then project). Call the result **config**. When a value is still
missing, use the profile's default and record it under "Assumed" in the report. Don't stop to ask.

## Order
Run each step whose `steps[].run` is `cloud`. Skip steps marked `skip (...)`. For `mac` steps, put the
exact commands for Zak in the report. For `app` steps, do nothing: the setup page already made them.

| Order | step id | Skill |
|---|---|---|
| 1 | repo | repo-bootstrap |
| 2 | ci | ci-setup |
| 3 | envs | env-setup |
| 4 | data | supabase-setup |
| 5 | fastlane | fastlane-setup (native projects only) |
| 6 | observability, payments, ota, deploy, video | No skill yet: do by hand from the profile, then note what a skill needs |
| 7 | appstore, play | Zak's Mac: report the commands |

A failed step blocks only the steps that need it. Note the failure and carry on with the rest.

## Stop and ask Zak before
- creating anything that bills (new Supabase project, paid plan, domain)
- pushing to the default branch of a repo that already existed
- anything in production data or a live store listing

## Finish
1. Open a PR in the new repo titled `chore: initial setup from project-factory`, unless the repo was
   created empty by this run. In that case push straight to the default branch.
2. Write `SETUP.md` in the new repo: what was built, links, environment variables and secrets that
   still need values, and the Mac commands.
3. Reply with the report:
   - **Built**: one line each, with links
   - **Waiting on Zak**: what's needed and the exact step
   - **Assumed**: defaults you picked
   - **Skills to write**: anything done by hand that should become a skill
