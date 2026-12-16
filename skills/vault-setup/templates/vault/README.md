---
project: __NAME__
tags:
  - vault/home
---

# __NAME__ vault

__PITCH__

This vault holds what decisions about __NAME__ are made from. Every product or priority decision
reads `inputs/` first and is written to `decisions/` with links to the notes it used.

Repo: `__REPO_PATH__`
Linear: `__TICKET_PREFIX__`

## Where things go
| Folder | What goes in it |
|---|---|
| `inputs/competitors/` | Competitor news, launches, pricing and feature changes. One note per item. |
| `inputs/news/` | Industry and market news. |
| `inputs/reports/` | Analyst reports and studies. Drop the PDF here with a summary note beside it. |
| `inputs/data/` | Metric exports, surveys, analytics snapshots. |
| `inputs/ideas/` | Zak's own ideas and hunches. One note per idea. |
| `inputs/product/` | Product info, user feedback, interviews, support themes. |
| `planner/` | Weekly digests from the planner: new inputs, proposed decisions, approval checklist. |
| `decisions/` | One note per decision. Links its inputs and its Linear ticket. |
| `research/` | Deeper research written for a question. |
| `specs/` | Feature specs. |
| `retros/` | What went well or badly after a release or run. |
| `runs/` | Notes the agent pipeline writes per ticket. |
| `templates/` | Note templates. Point Obsidian's Templates plugin at this folder. |

## Rules for notes
- Agents: read `CLAUDE.md`, then `INDEX.md` (the one-line index of every note, rebuilt by `/vault-index`).
- Every note has a one-line `summary` in its properties. The index is built from it.
- Name input notes `YYYY-MM-DD short-title` so they sort by date.
- Every input note has `source`, `date` and `type` in its properties (see `templates/input-note.md`).
- Every decision links at least one input with `[[wikilinks]]`. A decision with no input says so in
  its `basis` property (`basis: judgment`).
- Reviewing a decision: `decided` approves it (the planner makes the Linear ticket), `reanalyze` plus a
  `review_note` makes the planner redo it with your note, `rejected` drops it.
- Link to notes with `[[wikilinks]]`, to the web with `[text](url)`.
