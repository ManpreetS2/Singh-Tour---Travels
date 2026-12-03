#!/usr/bin/env bash
set -euo pipefail

base="${TEST_BASE_URL:-http://127.0.0.1:43123}"
output="${LIGHTHOUSE_OUTPUT_DIR:-.next/lighthouse}"
mkdir -p "$output"

run() {
  local profile="$1"
  shift
  npm exec --yes --package=lighthouse@12.8.2 -- lighthouse "$base" \
    --quiet --chrome-flags="--headless" --output=json \
    --output-path="$output/$profile.json" "$@"
}

run mobile
run desktop --preset=desktop
run mobile-observed --throttling-method=devtools
