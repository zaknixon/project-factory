# project-factory

This repo holds setup profiles and the skills that build new projects.

- Start every build with `skills/build-project/SKILL.md`.
- Never commit secrets. Keys live in 1Password, `~/.app-release/` on Zak's Mac, the Claude Code cloud
  environment, or the new repo's CI secrets.
- Ask Zak before anything that costs money (new Supabase projects, paid plans), publishes, or touches
  production.
- When a step has no skill yet, do it by hand following the profile, then add a short note to the
  build report describing what a skill for it would need.
- One default for every setting. Projects change settings later; skills don't ask.
