#!/usr/bin/env bash
# Start a disposable local backend for hamrospace-web development/testing.
# Uses only local PostgreSQL and fake services; never staging or production.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND="${BACKEND_REPO:-$ROOT/../hamrospace}"
JAR="$BACKEND/target/hamrospace-0.0.1-SNAPSHOT.jar"
DB="hamrospace_web_local"

if [[ ! -f "$JAR" ]]; then
  echo "Backend jar not found at $JAR. Build it in $BACKEND first." >&2
  exit 1
fi

psql -h localhost -U postgres -d postgres -q -c "DROP DATABASE IF EXISTS $DB;" 2>/dev/null || true
psql -h localhost -U postgres -d postgres -q -c "CREATE DATABASE $DB;"
psql -h localhost -U postgres -d "$DB" -q -c "CREATE EXTENSION IF NOT EXISTS postgis;"

node "$ROOT/scripts/fake-services.mjs" > /tmp/hamrospace-web-fake.log 2>&1 &
echo $! > /tmp/hamrospace-web-fake.pid

LOCAL_ADMIN_PASSWORD="${LOCAL_ADMIN_PASSWORD:-local-admin-pass}"
nohup java -jar "$JAR" --spring.profiles.active=dev --server.port=18080 --management.server.port=0 \
  --spring.datasource.url=jdbc:postgresql://localhost:5432/$DB --spring.datasource.username=postgres \
  --app.seed.admin.email=admin@hamrospace.dev --app.seed.admin.password="$LOCAL_ADMIN_PASSWORD" \
  --app.seed.admin.name="HamroSpace Admin" --app.seed.overwrite=false \
  --app.payment.khalti.enabled=true --app.payment.khalti.secret-key=local-fake \
  --app.payment.khalti.initiate-url=http://127.0.0.1:9100/epayment/initiate \
  --app.payment.khalti.lookup-url=http://127.0.0.1:9100/epayment/lookup \
  --app.push.enabled=false --app.email.provider=resend --app.email.resend.api-key=local-fake \
  --app.email.from-address=local@example.invalid --app.email.from-name=HamroSpace \
  --app.frontend-url=http://localhost:3100 --app.cors.allowed-origins=http://localhost:3100 \
  --app.storage.provider=s3 --app.storage.s3.region=us-east-1 \
  --app.storage.s3.endpoint=http://127.0.0.1:9000 --app.storage.s3.access-key=local \
  --app.storage.s3.secret-key=local --app.storage.s3.bucket-name=local-bucket \
  --app.storage.s3.public-domain=http://127.0.0.1:9000/local-bucket \
  > /tmp/hamrospace-web-local.log 2>&1 &
echo $! > /tmp/hamrospace-web-local.pid

for _ in $(seq 1 60); do
  code="$(curl -s -m 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:18080/api/v1/health || true)"
  if [[ "$code" == "200" ]]; then
    echo "Local backend ready: http://127.0.0.1:18080/api/v1/health"
    echo "Use API_BASE_URL=http://127.0.0.1:18080/api npm run dev"
    echo "Local admin: admin@hamrospace.dev / $LOCAL_ADMIN_PASSWORD"
    exit 0
  fi
  sleep 2
done
echo "Local backend did not become healthy. See /tmp/hamrospace-web-local.log" >&2
exit 1
