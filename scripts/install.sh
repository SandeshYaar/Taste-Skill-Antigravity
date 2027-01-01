#!/usr/bin/env bash
set -euo pipefail

# Install Taste Skill 2.6 for Antigravity on macOS / Linux.
# Credits: leonxlnx — https://github.com/Leonxlnx/taste-skill (MIT)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if command -v node >/dev/null 2>&1; then
  exec node "$SCRIPT_DIR/install.mjs" "$@"
fi

REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
TARGET="${HOME}/.gemini/config/plugins/taste-skill-antigravity"
FORCE=0

for arg in "$@"; do
  case "$arg" in
    --workspace) TARGET="${PWD}/.agents/plugins/taste-skill-antigravity" ;;
    --force) FORCE=1 ;;
  esac
done

if [[ -e "$TARGET" && "$FORCE" -ne 1 ]]; then
  echo "Destination already exists: $TARGET (re-run with --force to replace)" >&2
  exit 1
fi

rm -rf "$TARGET"
mkdir -p "$TARGET"

for item in plugin.json README.md CREDITS.md LICENSE NOTICE assets rules skills docs; do
  cp -R "$REPO_ROOT/$item" "$TARGET/$item"
done

echo "Installed Taste Skill 2.6 for Antigravity to: $TARGET"
echo "Credits: leonxlnx — https://github.com/Leonxlnx/taste-skill (MIT)"
