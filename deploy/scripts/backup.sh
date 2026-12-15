#!/usr/bin/env bash
# Sao lưu file SQLite (an toàn cả khi app đang chạy) vào /opt/ciroc-study/backups, giữ 30 bản gần nhất.
# Cron gợi ý (3:45 sáng mỗi ngày):
#   45 3 * * * /opt/ciroc-study/scripts/backup.sh >> /opt/ciroc-study/backups/backup.log 2>&1
#
# Khôi phục (thay <file> bằng tên bản sao lưu):
#   docker compose stop app
#   docker compose run --rm -v "$PWD/backups:/b:ro" app \
#     sh -c 'cp /b/<file>.db /app/data/study.db && rm -f /app/data/study.db-wal /app/data/study.db-shm'
#   docker compose start app
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p backups
name="study-$(date '+%Y%m%d-%H%M%S').db"
docker compose exec -T app rm -f /app/data/.backup.db
docker compose exec -T app node --no-warnings -e "
  const { DatabaseSync } = require('node:sqlite');
  new DatabaseSync('/app/data/study.db', { readOnly: true }).exec(\"VACUUM INTO '/app/data/.backup.db'\");
  console.log('OK');
"
docker compose cp app:/app/data/.backup.db "backups/$name"
docker compose exec -T app rm -f /app/data/.backup.db
echo "$(date '+%Y-%m-%d %H:%M:%S') backups/$name"
ls -1t backups/study-*.db | tail -n +31 | xargs -r rm -f
