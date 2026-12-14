#!/usr/bin/env bash
# Refresh the plugin's bundled payload from the data repo, then repackage the plugin zip.
#   1. RCVDA_SKIP_FETCH=1  -> keep the existing bundled copy
#   2. a sibling checkout  -> ../tees-valley-public-sector-apprenticeship-target/data/<file>
#   3. jsDelivr            -> the public data repo over the network
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLUG="$ROOT/plugin/rcvda-apprenticeship-target"
DATA_REF="${RCVDA_DATA_REF:-main}"
SIB="$ROOT/../tees-valley-public-sector-apprenticeship-target/data"
CDN="https://cdn.jsdelivr.net/gh/rcvda/tees-valley-public-sector-apprenticeship-target@${DATA_REF}/data"
f="apprenticeship-target-data.json"
dst="$PLUG/assets/data/$f"
mkdir -p "$(dirname "$dst")"
if [ "${RCVDA_SKIP_FETCH:-}" = "1" ]; then echo "skip $f (RCVDA_SKIP_FETCH)"
elif [ -f "$SIB/$f" ] && grep -q '"organisations"' "$SIB/$f"; then cp "$SIB/$f" "$dst"; echo "$f from sibling"
elif command -v curl >/dev/null 2>&1 && curl -fsSL "$CDN/$f" -o "$dst.tmp" && grep -q '"organisations"' "$dst.tmp"; then mv "$dst.tmp" "$dst"; echo "$f from CDN"
else rm -f "$dst.tmp" 2>/dev/null || true; echo "WARNING: could not refresh $f, keeping bundled copy."
fi
mkdir -p "$ROOT/dist"
( cd "$ROOT/plugin" && rm -f "$ROOT/dist/rcvda-apprenticeship-target.zip" && zip -rq "$ROOT/dist/rcvda-apprenticeship-target.zip" rcvda-apprenticeship-target )
echo "Build complete: dist/rcvda-apprenticeship-target.zip"
