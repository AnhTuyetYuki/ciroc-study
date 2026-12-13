# ciroc-study — Học tiếng Anh cùng gia đình

Trang học tiếng Anh dùng riêng cho gia đình, chạy tại **https://study.ciroc-home.co.jp**
(cùng VPS với website công ty [ciroc-website](https://github.com/AnhTuyetYuki/Ciroc-website), nhưng là app và repo riêng:
sửa/lỗi ở đây không ảnh hưởng tới website chính).

## Tính năng

- **Đăng nhập bằng mật khẩu chung** của gia đình (nhớ đăng nhập 180 ngày trên mỗi thiết bị). Không cho Google lập chỉ mục.
- **Nhiều người học** (bố, mẹ, các con…), mỗi người có tiến độ riêng.
- **11 chủ đề, ~110 từ** có hình (emoji), nghĩa tiếng Việt + tiếng Nhật, câu ví dụ.
- **Phát âm** bằng giọng đọc có sẵn của điện thoại/máy tính (miễn phí, không cần API).
- **Thẻ học (flashcard)**: nghe + xem hình → lật xem nghĩa → tự đánh giá "Nhớ rồi / Chưa nhớ".
- **Trò chơi**: nghe rồi chọn hình, hoặc nhìn hình rồi chọn chữ. Câu sai được hỏi lại.
- **Ôn tập ngắt quãng** (hộp Leitner): từ nhớ tốt thì lâu mới ôn lại, từ hay quên thì ôn sớm. ⭐ = mức độ nhớ.
- **Chuỗi ngày học liên tục** 🔥 và số từ đã thuộc.

## Thêm từ / chủ đề

Sửa `src/lib/words.ts` rồi push lên `main` (tự động deploy). Mỗi dòng là
`[tiếng Anh, tiếng Việt, tiếng Nhật, emoji, câu ví dụ]`.
Không đổi chữ tiếng Anh của từ đã có (id của từ tạo từ chữ này, đổi sẽ mất tiến độ của từ đó).

## Chạy trên máy

```bash
npm install
cp .env.example .env   # điền FAMILY_PASSWORD, SESSION_SECRET
npm run dev            # http://localhost:3000
```

Kiểm tra: `npm run lint && npm run typecheck && npm test`

## Kỹ thuật

- Next.js 16 (App Router), React 19, Tailwind CSS 4
- SQLite (`better-sqlite3`), một file `DATA_DIR/study.db` — không cần server DB riêng
- Docker image trên GHCR, deploy bằng GitHub Actions qua SSH (giống website chính)

Triển khai: xem [docs/DEPLOY.md](docs/DEPLOY.md).
