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

`.env` chỉ cần:

```
IMAGE_TAG=latest
```

Muốn sửa nội dung khu bé có tạo giọng AI và tìm ảnh Pixabay (trang Quản lý → 📚 Nội dung khu bé), thêm:

```
GOOGLE_TTS_KEY=...
PIXABAY_KEY=...
```

Sau khi sửa `.env`: `docker compose up -d` để app nhận key mới. Ảnh và giọng AI tạo ở trang quản lý nằm trong
volume dữ liệu (`/app/data/media`, `/app/data/audio`) và được `backup.sh` sao lưu cùng cơ sở dữ liệu.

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

1. Tạo tài khoản quản lý đầu tiên trên VPS:
   ```bash
   cd /opt/ciroc-study
   docker compose exec app node scripts/create-admin.mjs
   ```
   (Quên mật khẩu: chạy lại lệnh này với cùng ID để đặt mật khẩu mới.)
2. Mở `https://study.ciroc-home.co.jp`, đăng nhập, vào **Quản lý** để tạo tài khoản cho bé và người khác.
3. Trên iPhone/iPad: Safari → nút Chia sẻ → **Thêm vào MH chính** để mở như một app.
4. iPad cho bé: đăng nhập bằng tài khoản bố mẹ → Quản lý → **🧸 Mở cho bé**.
   Nên bật Cài đặt → Trợ năng → **Truy cập được hướng dẫn** để bé không thoát ra app khác.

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
| Quên mật khẩu                         | Quản lý khác đổi giúp trong trang Quản lý, hoặc `docker compose exec app node scripts/create-admin.mjs` |
| Muốn đăng xuất một tài khoản khỏi mọi máy | Đổi mật khẩu của tài khoản đó (trang Quản lý)                                          |
| Không có tiếng                        | Tắt chế độ im lặng trên iPhone; khu bé → ⚙️ xem "Giọng đọc trên máy này"                  |
