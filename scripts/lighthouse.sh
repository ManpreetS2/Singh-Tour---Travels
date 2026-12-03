#!/usr/bin/env bash
set -euo pipefail

base="${TEST_BASE_URL:-http://127.0.0.1:43123}"
output="${LIGHTHOUSE_OUTPUT_DIR:-.next/lighthouse}"
runs="${LIGHTHOUSE_MOBILE_RUNS:-1}"
if [[ ! "$runs" =~ ^[1-9][0-9]*$ ]]; then
  echo "LIGHTHOUSE_MOBILE_RUNS must be a positive integer" >&2
  exit 2
fi
mkdir -p "$output"

run() {
  local profile="$1"
  shift
  npm exec --yes --package=lighthouse@12.8.2 -- lighthouse "$base" \
    --quiet --chrome-flags="--headless" --output=json \
    --output-path="$output/$profile.json" "$@"
}

for ((i = 1; i <= runs; i++)); do
  suffix=""
  if ((runs > 1)); then suffix="-$i"; fi
  run "mobile$suffix" --throttling-method=simulate
  run "mobile-observed$suffix" --throttling-method=devtools
done
run desktop --preset=desktop
