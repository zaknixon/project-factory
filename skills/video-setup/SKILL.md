---
name: video-setup
description: Use when a project-factory build has modules.video on or zak_on_camera true. Creates the project's Takes project and a first recording session whose script comes from the project's goal, written in Zak's voice, so he can record a "why I'm building this" video on day one.
---

# Video setup

Uses: `name`, `goal`, `idea`, `modules.video`, `zak_on_camera`, `parts[].address`.
First done by hand for Beaut on 2026-12-13.

## Runs when
- `zak_on_camera: true`: a Takes session (below). Covers `modules.video: true`, and `takes` too.
- `modules.video: hyperframes` (the Ember profile): no Takes session. Note in the report that videos
  are made with the `hyperframes` skill when they're needed. Don't scaffold a HyperFrames project now.
- Both off: skip.

## Steps
1. Read `/Users/vertiv/Desktop/EmberCore/EmberContent/writing/zak-writing-style-guide.md` and write
   to it. Never use private details from his voice memos.
2. Draft a 60–90 second script from `goal` and `idea`:
   - the problem in his words
   - why he's building it now
   - what the first version does
   - one line on where to follow along (the site's `address`, if it has one)

   Write short spoken lines in plain markdown: the teleprompter reads them as written.
3. Create the session with the Takes MCP. `create_session` makes the project if it's missing:
   ```
   create_session(project: "{Name}", title: "{Name}: why I'm building it",
                  script: <draft>, open: false)
   ```
   Always pass `open: false`, because the build runs unattended. To offer two openings, add
   `variants: [{name, script, note}]`; don't write a second session.
4. Put the session path from the result in `SETUP.md` and the report. The path looks like
   `/Users/vertiv/Movies/Takes/{Name}/<date>-<slug>`.

## Done when
The Takes project and session exist with a draft script, the path is in `SETUP.md`, and nothing
was recorded, rendered or posted.
