#!/bin/sh
# Weekly manual backup of the QGZ Chess Puzzles database (Supabase).
# Run on your own computer, NOT in the repository folder:
#   sh backup.sh
# Needs: PostgreSQL client tools 17 (pg_dump, psql), e.g. "brew install postgresql@17".
# It asks for the connection string (Supabase dashboard: Connect -> Session pooler,
# with your database password). The string is not saved anywhere.
set -eu
DEST="${QGZ_BACKUP_DIR:-$HOME/QGZ-Backups}/supabase-$(date +%Y-%m-%d)"
printf "Supabase connection string (postgresql://...): "
stty -echo 2>/dev/null || true; read -r DB; stty echo 2>/dev/null || true; echo
mkdir -p "$DEST"
# 1. structure (tables, policies, function) and 2. data of the public schema
pg_dump "$DB" --schema=public --schema-only --no-owner --no-privileges -f "$DEST/schema.sql"
pg_dump "$DB" --schema=public --data-only --no-owner -f "$DEST/data.sql"
# 3. who the accounts are (id, email, dates) - needed to match rows after a restore
psql "$DB" -c "\copy (select id, email, created_at, last_sign_in_at from auth.users order by created_at) to '$DEST/users.csv' with csv header"
echo "Backup written to $DEST"
ls -l "$DEST"
