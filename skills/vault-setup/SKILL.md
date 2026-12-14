---
name: vault-setup
description: Use when a project-factory build runs (vault.enabled, on by default). Creates the project's Obsidian vault — inputs (competitors, news, reports, data, product, ideas), decisions, research, specs, retros, runs — and points the repo's CLAUDE.md at it, so decisions are made from and recorded in one place.
---

# Vault setup

Uses: `name`, `goal` (or `pitch`), `ticket_prefix`, `vault.path`, the repo's local path.
Every project gets one vault. It is the place decisions are made from: inputs go in `inputs/`,
each decision goes in `decisions/` with `[[links]]` to the inputs it used.

Reading inputs, deciding and writing Linear tickets is the planner's job (a separate repo, not
written yet). This skill only creates the vault and wires the path.

## Runs when
`vault.enabled: true` (the default). Skip when it's false.

## Steps
1. Expand `vault.path` (default `/Users/vertiv/Documents/Software_Side_Projects/{Name}Vault`).
2. **On Zak's Mac:** run
   ```
   skills/vault-setup/templates/make-vault.sh "<vault path>" "{Name}" "<goal>" "<repo path>" "<ticket_prefix>"
   ```
   It copies `templates/vault/`, fills the README and the vault `CLAUDE.md` (agent rules: read
   `INDEX.md` first, search frontmatter before note bodies), and sets Obsidian's Templates folder. Re-running
   it never overwrites a file; it only adds what's missing.
   **In a cloud run:** the Mac's disk isn't reachable. Mark the step `mac` and put that command in
   `SETUP.md` and the report for Zak to run.
3. Replace `__VAULT_PATH__` in the repo's `CLAUDE.md` (from repo-bootstrap) with the vault path.
4. If the project has an agent pipeline `paths.env`, set `VAULT_PATH` to the same path.
5. Put the vault path in `SETUP.md` and the report.

## Done when
The vault exists with every folder (including `planner/`), both templates, `CLAUDE.md`, `INDEX.md`
and `log.md`, the repo's `CLAUDE.md` names its path, and
nothing in an existing vault was overwritten.
