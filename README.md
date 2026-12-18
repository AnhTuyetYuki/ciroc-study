# ciroc-study — Học tiếng Anh cùng gia đình

Trang học tiếng Anh dùng riêng cho gia đình, chạy tại **https://study.ciroc-home.co.jp**
(cùng VPS với website công ty [ciroc-website](https://github.com/AnhTuyetYuki/Ciroc-website), nhưng là app và repo riêng:
sửa/lỗi ở đây không ảnh hưởng tới website chính).

## Tính năng

**Tài khoản** (ID + mật khẩu, nhớ đăng nhập 180 ngày; không cho Google lập chỉ mục)

| Vai trò | Vào được |
| --- | --- |
| Quản lý (bố/mẹ) | Mọi khu + trang Quản lý (tạo/sửa/xóa tài khoản, mở khu bé trên máy) |
| Người học (từ 6 tuổi) | Khu người lớn (từ vựng) + khu bé |
| Bé (dưới 6 tuổi) | Chỉ khu bé |

**Khu bé** (`/kids`, cho bé chưa biết đọc)

- 10 danh mục (con vật, gia đình, đồ ăn, màu sắc, số đếm, đồ chơi, xe cộ, trái cây, cảm xúc, hành động), hình Twemoji to rõ.
- 3 nhân vật: **Kevin** nói tiếng Anh, **Mai** nói tiếng Việt, **Umi** nói tiếng Nhật. Chạm nhân vật để nghe tên đồ vật.
- Màn học: mỗi lần một hình gần kín màn hình, vuốt để đổi, chạm hình để nghe tiếng kêu.
- Trò chơi **"… ở đâu?"** (bắt đầu 2 hình, giỏi dần lên 3 → 4 → 6 hình) và **lật thẻ tìm đôi** (2 → 6 cặp).
- Tìm đúng ngay lần đầu được **nhãn dán** vào giỏ của bé.
- Nút ⚙️ ở mọi màn (có khóa bố mẹ): chọn 1 hoặc cả 3 nhân vật, bật/tắt âm báo, nhắc bé nghỉ sau 10–30 phút.
- **Chế độ bé**: bố mẹ đăng nhập trên iPad, vào Quản lý → "🧸 Mở cho bé". Thoát ra phải qua khóa bố mẹ.

**Khu người lớn** (`/learn`)

- Từ vựng theo cấp độ (A1, A2, B1, B2, C1) và chủ đề: phiên âm IPA (Anh-Mỹ), loại từ, nghĩa Việt/Nhật, câu ví dụ có dịch, giọng AI.
- 📘 Ngữ pháp theo cấp độ: cấu trúc, giải thích Việt/Nhật, câu ví dụ có giọng đọc, lỗi hay gặp, bài tập 4 dạng (chọn đáp án, điền chỗ trống, sắp xếp câu, nghe rồi chọn).
- 📰 Đọc hiểu: chữ sáng theo giọng đọc, chạm một từ để xem nghĩa và thêm vào ôn tập, bản dịch, từ mới, câu hỏi.
- Nghĩa hiện **cả tiếng Việt và tiếng Nhật** (mặc định), hoặc chỉ một thứ tiếng: chọn ở 🌐 đầu trang, quản lý đổi được cho từng người.
- Thẻ học, trắc nghiệm 4 đáp án (nghe → chọn từ, nghĩa → từ, từ → nghĩa, chọn phiên âm, nghe rồi gõ lại), ôn tập ngắt quãng (Leitner), 🔥 ngày học liên tục.
- 🔤 Phát âm: 44 âm IPA (cách đặt miệng lưỡi, lưu ý cho người Việt và người Nhật) và luyện cặp từ dễ nhầm (ship/sheep…).
- 📊 Thống kê: từ đã thuộc theo cấp độ, tỷ lệ đúng, từ hay sai, lịch sử làm bài.

## Thêm / sửa nội dung

- **Khu bé: sửa ngay trên trang**, Quản lý → 📚 Nội dung khu bé: sửa tên 3 thứ tiếng, tiếng kêu, câu hỏi, cách đọc;
  thêm, ẩn, xóa, sắp xếp danh mục và đồ vật; đổi hình bằng cách tìm ảnh Pixabay hoặc tải ảnh từ máy lên.
  Mỗi đồ vật gắn được video (tải lên MP4/WebM/MOV tối đa 50 MB, hoặc link YouTube) và chọn màn học hiện hình hay video.
  Nội dung nằm trong cơ sở dữ liệu; `src/content/kids.ts` chỉ là nội dung mặc định chép vào lần chạy đầu.
- **Nhân vật**, Quản lý → 🧸 Nhân vật: đổi giọng Google, cao độ, tốc độ, độ trẻ (có nút nghe thử) và câu thoại chung
  của Kevin, Mai, Umi. Câu để trống thì nhân vật không nói, không chuyển động. Lưu xong trang tự tạo giọng AI cho câu mới.
  Cần trong `.env` (Docker trên máy đọc file `.env` ở thư mục gốc; sửa xong chạy lại `npm run docker:update`):
  - `PIXABAY_KEY`: đăng ký miễn phí ở pixabay.com, key nằm ở trang https://pixabay.com/api/docs/ (mục Parameters → key).
  - `GOOGLE_TTS_KEY`: để bấm Lưu là tự tạo giọng AI cho câu mới. Không có thì câu mới dùng giọng của máy.
- **Từ vựng người lớn: sửa ngay trên trang**, Quản lý → 📗 Từ vựng: thêm, sửa, ẩn, xóa, sắp xếp cấp độ, chủ đề, từ;
- **Ngữ pháp và đọc hiểu: sửa ngay trên trang**, Quản lý → 📘 Ngữ pháp / 📰 Đọc hiểu. Bài tập và câu hỏi nhập mỗi dòng một câu, đáp án đúng viết đầu tiên (hướng dẫn hiện ngay dưới ô nhập).
  sửa 44 âm IPA và danh sách cặp từ; đổi giọng đọc (có nút nghe thử). Lưu một từ là trang tự tạo giọng AI cho từ và câu ví dụ.
  Nội dung mặc định: A1 ~310 từ (`vocab-basic.ts`, `vocab-a1.ts`), B2 150 và C1 135 từ/cụm từ (`vocab-b2.ts`, `vocab-c1.ts`),
  hướng dẫn 44 âm và 64 cặp từ (`vocab-ipa.ts`). Mỗi "gói" trong `src/content/vocab.ts` chỉ chép vào cơ sở dữ liệu một lần;
  gói sau chỉ điền ô còn trống, không ghi đè chỗ đã sửa trên trang.
- **Lưu trong trang Quản lý**: các trang sửa có thanh dính ở cuối màn hình với nút **💾 Lưu** chung (lưu mọi phần đã sửa
  trên trang) và nút quay lại; phím tắt Ctrl + S (⌘S). Rời trang khi còn thay đổi chưa lưu thì trang hỏi lại.
  Trong code: form sửa có `data-save` + `data-pending`, trang đặt `<SaveBar />` làm phần tử cuối (`src/components/save-bar.tsx`).
- Thêm emoji mới vào nội dung mặc định thì chạy `npm run sync:emoji` để chép hình vào `public/twemoji/`.
- Không đổi id đã dùng (tiến độ và nhãn dán lưu theo id). `npm test` kiểm tra nội dung (đủ 3 thứ tiếng, có hình…).

## Chạy trên máy

Cần **Node.js 22** (22.13 trở lên).

```bash
npm install
cp .env.example .env
npm run admin:create   # tạo tài khoản quản lý đầu tiên (hỏi ID, tên, mật khẩu)
npm run dev            # http://localhost:3000
```

Kiểm tra: `npm run lint && npm run typecheck && npm test`

### Chạy bằng Docker (giống bản trên server)

Cần Docker Desktop. Chạy từ thư mục gốc của repo:

```bash
docker compose -f deploy/compose.yml -f deploy/compose.local.yml up -d --build
docker compose -f deploy/compose.yml -f deploy/compose.local.yml exec app node scripts/create-admin.mjs
```

Mở http://localhost:8081 (website công ty chạy local ở cổng 8080, trang học dùng 8081).
Trên Git Bash nếu lệnh tạo tài khoản báo `the input device is not a TTY`, thêm `winpty` vào đầu lệnh.

**Cập nhật lên code mới nhất** (lấy code từ GitHub rồi build lại, dữ liệu giữ nguyên):

```bash
npm run docker:update
```

| Việc | Lệnh (thêm sau `docker compose -f deploy/compose.yml -f deploy/compose.local.yml`) |
| --- | --- |
| Cập nhật sau khi `git pull` | `up -d --build` |
| Xem log | `logs -f app` |
| Tắt (giữ dữ liệu) | `down` |
| Tắt và xóa hết dữ liệu | `down -v` |

### Nghe thử giọng AI (Google Cloud Text-to-Speech)

Thêm vào `.env`:

- `GOOGLE_TTS_KEY=<key>`: key chỉ cho **Cloud Text-to-Speech API** (giọng Chirp, Neural2, WaveNet).
- `GOOGLE_GEMINI_KEY=<key>` (không bắt buộc): key chỉ cho **Agent Platform API**, gắn với một tài khoản dịch vụ
  có vai trò *Vertex AI ユーザー*. Google không cho một key dùng chung hai API này.

Chạy `npm run tts:samples`, rồi mở `tts-samples/index.html` bằng trình duyệt để nghe và chọn giọng cho Kevin, Mai, Umi.
Giọng Gemini bị lỗi hoặc chưa có key thì script vẫn tạo các giọng còn lại.

### Xem thử hình cho khu bé

`npm run images:samples` tạo trang `image-samples/index.html` so sánh 3 hướng hình (icon 3D, tranh AI kiểu sách
thiếu nhi, ảnh AI giống ảnh chụp) cho 6 đồ vật. Cần `GOOGLE_GEMINI_KEY` trong `.env` cho hai hướng ảnh AI.

### Giọng AI cho khu bé

Giọng của Kevin, Mai, Umi là file MP3 tạo sẵn bằng Google Cloud Text-to-Speech (giọng chọn trong `src/lib/kid-voices.mjs`).
Sau khi thêm hoặc sửa nội dung khu bé, hoặc đổi giọng:

```bash
npm run tts:build
git add public/audio src/content/kids-audio.json
git commit -m "Giọng AI cho khu bé"
git push
```

Script chỉ tạo câu còn thiếu và xóa file không còn dùng. Câu nào chưa có file thì trang dùng giọng của máy.
Mọi câu nhân vật nói phải có trong `kidLines()` (`src/content/kids.ts`), nếu không sẽ không được tạo giọng AI.

### Giọng đọc

Trang dùng giọng đọc có sẵn của máy (miễn phí). iPhone/iPad có sẵn cả 3 thứ tiếng.
Trên **Windows**, nếu ⚙️ → "Giọng đọc trên máy này" báo thiếu tiếng Việt/Nhật:
Settings → Time & language → **Speech** → Add voices → chọn Vietnamese / Japanese, rồi mở lại trình duyệt.

## Kỹ thuật

- Next.js 16 (App Router), React 19, Tailwind CSS 4
- SQLite có sẵn trong Node (`node:sqlite`), một file `DATA_DIR/study.db`: không cần server DB, không cần biên dịch module
- Hình minh họa: [Twemoji](https://github.com/jdecked/twemoji) (CC-BY 4.0), nhân vật vẽ bằng SVG
- Phiên âm Anh-Anh mặc định: dựa trên từ điển [Britfone](https://github.com/JoseLlarena/Britfone) (MIT, © 2017 Jose Llarena), sinh bằng `node scripts/gen-uk.mjs <britfone.csv> <words.json>` (từ điển không có thì đoán từ phiên âm Anh-Mỹ). Sửa từng từ ở Quản lý → Từ vựng.
- Docker image trên GHCR, deploy bằng GitHub Actions qua SSH (giống website chính)

Triển khai: xem [docs/DEPLOY.md](docs/DEPLOY.md).
