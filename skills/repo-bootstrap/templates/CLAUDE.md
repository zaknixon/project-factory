# __NAME__

__PITCH__

## Setup
Built by project-factory from `project.yml` (profile: __PROFILE__). Change a setting there and
re-run the matching skill instead of hand-editing generated config.

## Branches and commits
- Default branch: `__DEFAULT_BRANCH__`. Branch names: `zak/__ticket_prefix__-123-short-slug`.
- Conventional commits (commitlint). PR titles start with the Linear ticket: `__TICKET_PREFIX__-123: ...`
  or carry the `no-ticket` label.

## Environments
`APP_ENV` is `staging` (default) or `production`. Never point a staging build at production.

## Copyright
At the top of every generated file: `Copyright (c) 2026 Zak. All rights reserved.` as a comment.
