#!/usr/bin/env bash
set -euo pipefail
for f in /tmp/hamrospace-web-local.pid /tmp/hamrospace-web-fake.pid; do
  if [[ -f "$f" ]]; then
    kill "$(cat "$f")" 2>/dev/null || true
    rm -f "$f"
  fi
done
PSQL=(psql -h localhost -U postgres -d postgres -q)
"${PSQL[@]}" -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='hamrospace_web_local' AND pid <> pg_backend_pid();" >/dev/null 2>&1 || true
"${PSQL[@]}" -c "DROP DATABASE IF EXISTS hamrospace_web_local;" >/dev/null 2>&1 || true
echo "Stopped local backend and fake services."
