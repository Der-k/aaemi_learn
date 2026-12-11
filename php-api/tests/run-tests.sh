#!/usr/bin/env bash
# Runs the forms API integration tests against a local MySQL/MariaDB.
# Prerequisites: PHP 8.1+ with pdo_mysql and curl, and a test database:
#   CREATE DATABASE aaemi_test CHARACTER SET utf8mb4;
#   CREATE USER 'aaemi'@'localhost' IDENTIFIED BY 'testpass';
#   GRANT ALL ON aaemi_test.* TO 'aaemi'@'localhost';
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(dirname "$HERE")"
export TEST_LOG_DIR="${TEST_LOG_DIR:-$(mktemp -d)}"
mkdir -p "$TEST_LOG_DIR"
DB="${TEST_DB_NAME:-aaemi_test}"

echo "Resetting test database '$DB'..."
mysql -h 127.0.0.1 -u aaemi -ptestpass "$DB" -e \
  "DROP TABLE IF EXISTS course_sessions, locations, enquiries, newsletter_subscribers, rate_limit_hits, schema_migrations;"
mysql -h 127.0.0.1 -u aaemi -ptestpass "$DB" < "$ROOT/app/sql/001_forms.sql"

AAEMI_API_APP_DIR="$ROOT/app" AAEMI_API_CONFIG="$HERE/config.test.php" \
  php -S 127.0.0.1:8090 "$ROOT/public/index.php" >"$TEST_LOG_DIR/api-server.log" 2>&1 &
API_PID=$!
php -S 127.0.0.1:8091 -t "$HERE" >"$TEST_LOG_DIR/turnstile-server.log" 2>&1 &
TS_PID=$!
php -S 127.0.0.1:8092 -t "$HERE/fake-moodle" >"$TEST_LOG_DIR/moodle-server.log" 2>&1 &
MOODLE_PID=$!
trap 'kill $API_PID $TS_PID $MOODLE_PID 2>/dev/null || true' EXIT
sleep 1

status=0
php "$HERE/run.php" || status=1
AAEMI_API_CONFIG="$HERE/config.test.php" php "$HERE/catalogue.php" || status=1
exit $status
