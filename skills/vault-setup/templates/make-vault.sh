#!/usr/bin/env bash
# Copyright (c) 2026 Zak. All rights reserved.
# Creates a project's Obsidian vault from the project-factory skeleton.
# Usage: make-vault.sh <vault path> <Name> [pitch] [repo path] [ticket prefix]
# Safe to re-run: existing files are never overwritten, missing folders are added.
set -euo pipefail

VAULT="${1:?vault path}"
export NAME="${2:?project name}"
export PITCH="${3:-}"
export REPO_PATH="${4:-}"
export TICKET_PREFIX="${5:-}"
SKELETON="$(cd "$(dirname "$0")" && pwd)/vault"

had_readme=false
[ -f "$VAULT/README.md" ] && had_readme=true

mkdir -p "$VAULT"
rsync -a --ignore-existing "$SKELETON/" "$VAULT/"

if [ "$had_readme" = false ]; then
  perl -pi -e 's/__NAME__/$ENV{NAME}/g; s/__PITCH__/$ENV{PITCH}/g; s/__REPO_PATH__/$ENV{REPO_PATH}/g; s/__TICKET_PREFIX__/$ENV{TICKET_PREFIX}/g' "$VAULT/README.md"
fi

# Templates plugin points at templates/ so new notes start from the skeleton.
mkdir -p "$VAULT/.obsidian"
[ -f "$VAULT/.obsidian/templates.json" ] || printf '{\n  "folder": "templates"\n}\n' > "$VAULT/.obsidian/templates.json"

echo "vault: $VAULT"
