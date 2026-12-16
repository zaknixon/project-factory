# __NAME__

__PITCH__

## Setup
Built by project-factory from `project.yml` (stack: __STACK__, profile: __PROFILE__). To change a
setting, edit `project.yml` and re-run the matching skill rather than hand-editing generated config.

__LAYOUT__

## Commands (from the repo root)
- Install: `__INSTALL__`
- Build: `__BUILD__`
- Test: `__TEST__`
- Lint: `__LINT__`
- Typecheck: `__TYPECHECK__`
__EXTRA_COMMANDS__

## Branches and commits
- Default branch: `__DEFAULT_BRANCH__`. Branch names: `zak/__ticket_prefix__-123-short-slug`.
- Conventional commits. PR titles start with the Linear ticket (`__TICKET_PREFIX__-123: ...`) or the
  PR carries the `no-ticket` label.

## Decisions
The project's Obsidian vault is `__VAULT_PATH__`. Before a product or priority decision, read its
`inputs/` (competitors, news, reports, data, product, ideas) and `decisions/`. Record each decision in
`decisions/` from `templates/decision.md`, linking the input notes it used and its Linear ticket.

## Environments
`__ENV_VAR__` is `staging` (default) or `production`. Never point a staging build at production.

## Copyright
At the top of every new file: `__COPYRIGHT__`, as a comment in that file's style.
