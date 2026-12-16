# __NAME__ vault: rules for agents

This is an Obsidian vault. It holds the inputs decisions are made from, and the decisions.

## Finding things
1. Read `INDEX.md` first. It lists every note with a one-line summary, by folder, newest first.
   A folder with many notes links to its own `_index.md`.
2. If the index isn't enough, search frontmatter (`summary:`, `type:`, `tags:`) with grep before
   reading note bodies.
3. Read a whole note only once you know it's the one you need.

## Writing notes
- Start from `templates/` (input-note or decision). Every note gets `summary` (one line, what a
  reader learns from it), `type` and `date` in its frontmatter.
- Put it in the folder for its type (see `README.md`). Name inputs `YYYY-MM-DD short-title`.
- Link notes with `[[wikilinks]]`. A decision links the inputs it used.
- After adding or moving notes, run `/vault-index` (or
  `python3 ~/.claude/skills/vault-index/vault_index.py "<this vault>"`) so `INDEX.md` stays current.
- Add one line to the bottom of `log.md` for each change worth knowing: `YYYY-MM-DD what changed`.

## Never
- Edit `templates/` or `.obsidian/`, or hand-edit `INDEX.md` / `_index.md` (they are rebuilt).
- Delete a note without Zak's OK.
