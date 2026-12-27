#!/usr/bin/env bash
# Install a built wheel in a clean environment and check that the CLI starts
# and that the bundled web UI and its API are served.
# Usage: scripts/smoke_test_wheel.sh dist/steam_idle_bot-X.Y.Z-py3-none-any.whl

set -euo pipefail

wheel=$(realpath "$1")
port=${SMOKE_TEST_PORT:-18766}
workdir=$(mktemp -d)
server_pid=""

cleanup() {
  if [ -n "$server_pid" ]; then
    kill "$server_pid" 2>/dev/null || true
    wait "$server_pid" 2>/dev/null || true
  fi
  rm -rf "$workdir"
}
trap cleanup EXIT

# Outside the checkout, so nothing can be imported or served from the sources.
cd "$workdir"
uv venv --quiet --no-project --python 3.12 venv
uv pip install --quiet --python venv/bin/python "$wheel"

venv/bin/steam-idle-bot --help >/dev/null
echo "CLI starts"

venv/bin/steam-idle-bot --web --web-port "$port" --no-browser >server.log 2>&1 &
server_pid=$!

if ! curl --silent --fail --retry 30 --retry-delay 1 --retry-connrefused \
  --output status.json "http://127.0.0.1:$port/api/status"; then
  echo "The web server did not start:" >&2
  cat server.log >&2
  exit 1
fi
echo "API answers"

curl --silent --show-error --fail --output index.html "http://127.0.0.1:$port/"
script=$(grep -oE '/assets/[^"]+\.js' index.html | head -n1)
if [ -z "$script" ]; then
  echo "The wheel does not serve the bundled web UI" >&2
  exit 1
fi
curl --silent --show-error --fail --output /dev/null "http://127.0.0.1:$port$script"
echo "Web UI is bundled"
