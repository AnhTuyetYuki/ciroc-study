#!/usr/bin/env bash
# Cập nhật lên phiên bản mới (GitHub Actions gọi; chạy tay cũng được)
#
#   ./scripts/deploy.sh <tag của image (commit SHA)>
#
# Quay lại bản cũ: chạy lại với tag cũ (lịch sử trong .deploy-history)
set -euo pipefail
cd "$(dirname "$0")/.."

tag="${1:?Cách dùng: ./scripts/deploy.sh <IMAGE_TAG>}"
[[ "$tag" =~ ^[A-Za-z0-9._-]+$ ]] || { echo "Tag không hợp lệ: $tag" >&2; exit 1; }
[[ -f .env ]] || { echo "Thiếu $(pwd)/.env (xem env.example)" >&2; exit 1; }

if ! docker network inspect ciroc-web > /dev/null 2>&1; then
  echo "Chưa có mạng Docker ciroc-web. Hãy cập nhật website chính (ciroc-website) trước." >&2
  exit 1
fi

if grep -qE '^IMAGE_TAG=' .env; then
  sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$tag/" .env
else
  printf '\nIMAGE_TAG=%s\n' "$tag" >> .env
fi
export IMAGE_TAG="$tag"

echo "Tải image: $tag"
docker compose pull app
docker compose up -d --remove-orphans

for _ in $(seq 1 30); do
  if [[ "$(docker compose ps app --format '{{.Health}}' 2>/dev/null || true)" == "healthy" ]]; then
    printf '%s %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$tag" >> .deploy-history
    echo "Xong: $tag"
    exit 0
  fi
  sleep 2
done

echo "Lỗi: app không khởi động được. Log gần nhất:" >&2
docker compose logs --tail 80 app >&2
exit 1
