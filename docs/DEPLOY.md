# Triển khai study.ciroc-home.co.jp

App chạy trên **cùng VPS** với website chính. Caddy của website chính (đang giữ cổng 443) nhận cả
`study.ciroc-home.co.jp` và chuyển vào container của app này qua mạng Docker dùng chung `ciroc-web`.

```
Cloudflare ─▶ caddy (ciroc-website) ─┬─▶ app công ty          (/opt/ciroc)
                                     └─▶ app học tiếng Anh    (/opt/ciroc-study, mạng ciroc-web)
```

Làm lần lượt các bước dưới (chỉ một lần).

## 1. Cloudflare — DNS

**DNS → Records → Add record**

| Type | Name    | IPv4         | Proxy status          |
| ---- | ------- | ------------ | --------------------- |
| A    | `study` | IP của VPS   | **Proxied** (mây cam) |

Chứng chỉ:
- Chứng chỉ phía trình duyệt (Universal SSL) của Cloudflare đã bao gồm `*.ciroc-home.co.jp` → không cần làm gì.
- Chứng chỉ Origin trên VPS (`/opt/ciroc/certs/origin.pem`): mặc định Cloudflare tạo cho
  `ciroc-home.co.jp` **và** `*.ciroc-home.co.jp`. Kiểm tra trên VPS:

  ```bash
  openssl x509 -in /opt/ciroc/certs/origin.pem -noout -ext subjectAltName
  ```

  Nếu thấy `DNS:*.ciroc-home.co.jp` là được. Nếu không có, tạo lại Origin Certificate (SSL/TLS → Origin Server)
  với cả hai tên, thay 2 file `origin.pem`, `origin-key.pem` rồi `cd /opt/ciroc && docker compose restart caddy`.

## 2. Cập nhật website chính (ciroc-website)

Merge thay đổi của ciroc-website có thêm khối `study.{$SITE_DOMAIN}` vào Caddyfile và mạng `ciroc-web`.
Deploy tự động sẽ tạo mạng `ciroc-web` và gắn Caddy vào. Lúc này truy cập `https://study.ciroc-home.co.jp`
sẽ báo lỗi 502 (app học chưa chạy). Điều này bình thường, website chính không bị ảnh hưởng.

## 3. VPS — thư mục và .env (đăng nhập bằng user `deploy`)

```bash
sudo install -d -o deploy -g deploy /opt/ciroc-study
cd /opt/ciroc-study
nano .env           # nội dung theo deploy/env.example
chmod 600 .env
```

`.env` cần:

```
FAMILY_PASSWORD=<mật khẩu gia đình>
SESSION_SECRET=<kết quả của: openssl rand -base64 32>
IMAGE_TAG=latest
```

## 4. GitHub — repo ciroc-study

Giống website chính (có thể dùng lại **cùng SSH key deploy**):

**Settings → Environments → New environment** `production`, thêm Secrets:

| Secret            | Giá trị                                         |
| ----------------- | ----------------------------------------------- |
| `VPS_HOST`        | IP của VPS                                      |
| `VPS_USER`        | `deploy`                                        |
| `VPS_SSH_KEY`     | khóa bí mật deploy (giống repo ciroc-website)   |
| `VPS_KNOWN_HOSTS` | giống repo ciroc-website                        |

**Settings → Secrets and variables → Actions → Variables**:

| Variable         | Giá trị                          |
| ---------------- | -------------------------------- |
| `SITE_URL`       | `https://study.ciroc-home.co.jp` |
| `DEPLOY_ENABLED` | `true`                           |

## 5. Deploy lần đầu

**Actions → Deploy → Run workflow** (nhánh `main`). Sau đó:

1. Mở `https://study.ciroc-home.co.jp` → nhập mật khẩu gia đình.
2. Tạo hồ sơ cho từng người học.
3. Trên iPhone/iPad: Safari → nút Chia sẻ → **Thêm vào MH chính** để mở như một app.

Từ đó, mỗi lần push lên `main` sẽ tự động deploy.

## 6. Sao lưu

Dữ liệu chỉ là 1 file SQLite (tiến độ học). Thêm cron cho user `deploy` (`crontab -e`):

```
45 3 * * * /opt/ciroc-study/scripts/backup.sh >> /opt/ciroc-study/backups/backup.log 2>&1
```

Giữ 30 bản gần nhất trong `/opt/ciroc-study/backups`. Cách khôi phục ghi ở đầu `scripts/backup.sh`.

## 7. Xử lý sự cố

| Triệu chứng                           | Kiểm tra                                                                                  |
| ------------------------------------- | ----------------------------------------------------------------------------------------- |
| 502 Bad Gateway                       | `cd /opt/ciroc-study && docker compose ps` / `docker compose logs --tail 50 app`          |
| Deploy báo "Chưa có mạng ciroc-web"   | Website chính chưa được cập nhật (bước 2)                                                  |
| Lỗi SSL / 526 trên Cloudflare         | Origin certificate chưa có `*.ciroc-home.co.jp` (bước 1)                                   |
| Quên mật khẩu gia đình                | Sửa `FAMILY_PASSWORD` trong `.env` rồi `docker compose up -d`                              |
| Muốn đăng xuất mọi thiết bị           | Đổi `SESSION_SECRET` rồi `docker compose up -d`                                            |
| Không có tiếng                        | Tắt chế độ im lặng trên iPhone; kiểm tra máy có giọng đọc tiếng Anh (Cài đặt → Trợ năng)   |
