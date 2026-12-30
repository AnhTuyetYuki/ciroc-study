import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { stickerCounts } from "@/lib/kids-data";
import { AVATARS, listUsers, ROLE_LABEL } from "@/lib/users";
import { openKidMode, removeUser } from "./actions";
import { ConfirmButton, UserForm } from "./forms";
import { getT } from "@/lib/i18n-server";

export default async function AdminPage() {
  const { user: me } = await requireUser(["admin"]);
  const t = await getT();
  const users = listUsers();
  const stickers = stickerCounts();
  return (
    <div>
      <PageHead title={t("⚙️ Quản lý", "🛠️ 管理", "🛠️ Admin")} />
      <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
      <Link href="/admin/kids" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">📚</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">{t("Nội dung khu bé", "こどもエリアの内容", "Kids area content")}</span>
          <span className="block text-sm text-slate-500">{t("Sửa tên, đổi hình (tìm ảnh Pixabay hoặc tải ảnh lên), thêm hoặc ẩn đồ vật", "名前の編集、画像の変更（Pixabay で検索・アップロード）、ものの追加・非表示", "Edit names, change pictures (Pixabay search or upload), add or hide objects")}</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>

      <Link href="/admin/vocab" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">📗</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">{t("Từ vựng", "単語", "Vocabulary")}</span>
          <span className="block text-sm text-slate-500">{t("Cấp độ, chủ đề, từ, phát âm IPA, cặp từ và giọng đọc của khu người lớn", "大人エリアのレベル・トピック・単語・IPA 発音・ミニマルペア・読み上げ音声", "Levels, topics, words, IPA, minimal pairs and voices for the adult area")}</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>

      <Link href="/admin/grammar" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">📘</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">{t("Ngữ pháp", "文法", "Grammar")}</span>
          <span className="block text-sm text-slate-500">{t("Bài ngữ pháp theo cấp độ: cấu trúc, giải thích, ví dụ, bài tập", "レベル別の文法レッスン：構文・解説・例文・練習問題", "Grammar lessons by level: pattern, explanation, examples, exercises")}</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>

      <Link href="/admin/reading" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">📰</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">{t("Đọc hiểu", "読解", "Reading")}</span>
          <span className="block text-sm text-slate-500">{t("Bài đọc, bản dịch, từ mới, câu hỏi", "読み物・訳・新出単語・問題", "Texts, translations, new words, questions")}</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>

      <Link href="/admin/listening" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">🎧</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">{t("Nghe hội thoại", "リスニング", "Listening")}</span>
          <span className="block text-sm text-slate-500">{t("Hội thoại 2 người, giọng nam/nữ, bản dịch, câu hỏi", "2人の会話・男女の声・訳・問題", "Two-person dialogues, male/female voices, translations, questions")}</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>

      <Link href="/admin/characters" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">🧸</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">{t("Nhân vật", "キャラクター", "Characters")}</span>
          <span className="block text-sm text-slate-500">{t("Đổi giọng và câu thoại của Kevin, Lily, Mai, Umi", "Kevin・Lily・Mai・Umi の声とセリフを変更", "Change the voices and lines of Kevin, Lily, Mai, Umi")}</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">{t("Tài khoản gia đình", "家族のアカウント", "Family accounts")}</h2>
        <div className="grid items-start gap-3 lg:grid-cols-2">
        {users.map((u) => (
          <details key={u.id} className="card">
            <summary className="flex cursor-pointer list-none items-center gap-3">
              <span className="text-4xl">{u.avatar}</span>
              <div className="flex-1">
                <div className="font-bold">
                  {u.name} {u.id === me.id && <span className="text-xs font-normal text-slate-400">{t("(bạn)", "（あなた）", "(you)")}</span>}
                </div>
                <div className="text-sm text-slate-500">
                  ID: {u.loginId} · {t(...ROLE_LABEL[u.role])}
                  {u.role === "kid" && ` · 🧺 ${stickers.get(u.id) ?? 0} ${t("nhãn dán", "シール", "stickers")}`}
                </div>
              </div>
              {u.role === "kid" && (
                <form action={openKidMode}>
                  <input type="hidden" name="id" value={u.id} />
                  <button className="btn bg-emerald-400 px-3 py-2 text-base text-white hover:bg-emerald-500">{t("🧸 Mở cho bé", "🧸 子ども用に開く", "🧸 Open for child")}</button>
                </form>
              )}
              <span className="text-slate-400">✎</span>
            </summary>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <UserForm user={u} avatars={AVATARS} />
              {u.id !== me.id && (
                <form action={removeUser} className="mt-3 text-right">
                  <input type="hidden" name="id" value={u.id} />
                  <ConfirmButton message={t(`Xóa tài khoản ${u.name}? Toàn bộ tiến độ học sẽ mất.`, `${u.name} のアカウントを削除しますか？学習の記録はすべて消えます。`, `Delete the account of ${u.name}? All learning progress will be lost.`)}>{t("Xóa tài khoản", "アカウントを削除", "Delete account")}</ConfirmButton>
                </form>
              )}
            </div>
          </details>
        ))}
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-2">
      <details className="card">
        <summary className="cursor-pointer text-xl font-bold">{t("＋ Thêm tài khoản", "＋ アカウントを追加", "＋ Add account")}</summary>
        <div className="mt-3">
          <UserForm avatars={AVATARS} />
        </div>
      </details>

      <section className="card space-y-2 text-sm text-slate-600">
        <h2 className="text-base font-bold text-slate-800">{t("Cách dùng khu bé trên iPad", "iPad でこどもエリアを使う方法", "Using the kids area on an iPad")}</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>{t("Đăng nhập bằng tài khoản của bạn trên iPad.", "iPad で自分のアカウントにログインします。", "Log in with your own account on the iPad.")}</li>
          <li>{t("Bấm", "子どものアカウントで", "Press")} <b>{t("🧸 Mở cho bé", "🧸 子ども用に開く", "🧸 Open for child")}</b> {t("ở tài khoản của bé. iPad sẽ ở khu bé cho tới khi bạn thoát.", "を押します。終了するまで iPad はこどもエリアのままです。", "on the child’s account. The iPad stays in the kids area until you exit.")}</li>
          <li>{t("Muốn thoát hoặc đổi cài đặt: bấm nút ⚙️ ở góc dưới bên phải và giải phép tính.", "終了や設定の変更：右下の ⚙️ を押して計算問題に答えます。", "To exit or change settings: press ⚙️ at the bottom right and solve the sum.")}</li>
          <li>{t("Nên thêm trang vào màn hình chính (Chia sẻ → Thêm vào MH chính) và bật", "ホーム画面に追加（共有 → ホーム画面に追加）し、iPad の", "Add the page to the home screen (Share → Add to Home Screen) and turn on the iPad’s")} <b>{t("Truy cập được hướng dẫn", "アクセスガイド", "Guided Access")}</b> {t("của iPad để bé không thoát ra ứng dụng khác.", "をオンにすると、子どもがほかのアプリに移れなくなります。", "so the child can’t leave for other apps.")}</li>
        </ol>
      </section>
      </div>
      </div>
      <SaveBar />
    </div>
  );
}
