#!/usr/bin/env bash
# Genere apps/cli/tags.h dans Docker, sans Node/pnpm sur la machine hote.
# La compilation C++ reste native, avec le Makefile :
#   cd apps/cli && make install TAGS_H=./tags.h
#
# Usage :
#   ./docker-gen-tags.sh [mot] [largeur]
#   (mot demande interactivement si absent, comme create-tags.sh)
set -euo pipefail

cd "$(dirname "$0")"

TAG="${1:-}"
if [ -z "$TAG" ]; then
  read -e -p "Enter a word: " TAG
fi
if [ -z "$TAG" ]; then
  echo "ERREUR: un mot est requis" >&2
  exit 1
fi

WIDTH="${2:-${COLUMNS:-80}}"
IMAGE="tagazar:tags"
OUT="apps/cli/tags.h"

echo ">> Generation de $OUT via Docker (mot: '$TAG', largeur: $WIDTH)"
# Note: le stage `export` (FROM scratch) ne permet pas `docker create`,
# on extrait donc depuis gentags directement.
docker build \
  --target gentags \
  --build-arg TAG="$TAG" \
  --build-arg WIDTH="$WIDTH" \
  -t "$IMAGE" .

echo ">> Extraction vers $OUT"
cid="$(docker create "$IMAGE")"
trap 'docker rm -f "$cid" >/dev/null 2>&1 || true' EXIT
docker cp "$cid":/repo/packages/tags/dist/tags.h "$OUT"

echo ">> Fait : $OUT genere."
echo ">> Compilation native ensuite : cd apps/cli && make install TAGS_H=./tags.h"
