#!/usr/bin/env bash
# Applies all migrations + seed to a throwaway Postgres DB and runs RLS tests.
# Usage: DATABASE_URL=postgres://USER[:PASSWORD]@HOST:PORT/postgres scripts/test-db.sh
# Pass credentials via the environment; never hardcode them here.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${DATABASE_URL:?set DATABASE_URL to an admin connection}"
DB=toughlove_test_$$
psql "$DATABASE_URL" -qc "create database $DB"
trap 'psql "$DATABASE_URL" -qc "drop database if exists $DB with (force)"' EXIT
TARGET="${DATABASE_URL%/*}/$DB"
psql "$TARGET" -q -v ON_ERROR_STOP=1 -f supabase/tests/00_auth_stub.sql
for f in supabase/migrations/*.sql; do psql "$TARGET" -q -v ON_ERROR_STOP=1 -f "$f"; done
psql "$TARGET" -q -v ON_ERROR_STOP=1 -f supabase/seed.sql
for f in supabase/tests/[1-9]*.sql; do psql "$TARGET" -q -v ON_ERROR_STOP=1 -f "$f"; done
echo "Database tests passed."
