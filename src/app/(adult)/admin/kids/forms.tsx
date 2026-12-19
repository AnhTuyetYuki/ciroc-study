"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { KidPicture } from "@/components/kids/kid-picture";
import type { KidScene, Lang, Tri } from "@/content/kids";
import type { PixabayHit, PixabayType } from "@/lib/pixabay";
import {
  choosePixabayImage,
  clearImage,
  generateMissingAudio,
  saveCategory,
  saveObject,
  searchImages,
  uploadImage,
  type KidFormState,
} from "./actions";
import { useT } from "@/components/ui-lang";

const input = "w-full rounded-xl border-2 border-amber-200 px-3 py-2 outline-none focus:border-amber-400";
const LANG_LABEL: Record<Lang, [string, string, string]> = { en: ["Tiếng Anh", "英語", "English"], vi: ["Tiếng Việt", "ベトナム語", "Vietnamese"], ja: ["Tiếng Nhật", "日本語", "Japanese"] };

function TriInput({
  prefix,
  label,
  hint,
  values,
  placeholder,
  required,
}: {
  prefix: string;
  label: string;
  hint?: string;
  values: Record<string, string>;
  placeholder?: Partial<Tri>;
  required?: boolean;
}) {
  const t = useT();
  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-bold">{label}</legend>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      <div className="grid gap-2 sm:grid-cols-3">
        {(["en", "vi", "ja"] as const).map((l) => (
          <label key={l} className="block text-xs text-slate-500">
            {t(...LANG_LABEL[l])}
            <input
              name={`${prefix}_${l}`}
              lang={l}
              required={required}
              defaultValue={values[`${prefix}_${l}`] ?? ""}
              placeholder={placeholder?.[l]}
              className={input}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function UkInput({ name, label, value, placeholder, hint }: { name: string; label: string; value?: string; placeholder?: string; hint: string }) {
  const t = useT();
  return (
    <label className="block text-sm font-bold">
      🇬🇧 {label}
      <span className="block text-xs font-normal text-slate-500">{hint}</span>
      <input name={name} lang="en-GB" defaultValue={value ?? ""} placeholder={placeholder ? `(${t("giống", "同じ", "same as")}: ${placeholder})` : ""} className={`${input} max-w-md`} />
    </label>
  );
}

const flat = (prefix: string, t: Partial<Tri> | null | undefined) =>
  Object.fromEntries(Object.entries(t ?? {}).map(([l, v]) => [`${prefix}_${l}`, v ?? ""]));

function Status({ state }: { state: KidFormState | { error?: string; ok?: string } | null }) {
  if (state?.error) return <p className="text-rose-600" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="text-emerald-600" role="status">{state.ok}</p>;
  return null;
}

function EmojiField({ value }: { value: string }) {
  const t = useT();
  return (
    <label className="block text-sm font-bold">
      {t("Emoji (dùng khi chưa có ảnh)", "絵文字（画像がないときに使用）", "Emoji (used when there is no picture)")}
      <input name="emoji" required defaultValue={value} className={`${input} max-w-44 text-2xl`} />
      <span className="mt-1 block text-xs font-normal text-slate-500">
        {t("Hình vẽ sẵn: [num:11] ô số · [clock:1:30] đồng hồ · [cal:5] tờ lịch · [shape:circle|square|triangle|rectangle|star|heart|oval|diamond] hình khối", "描画画像：[num:11] 数字 · [clock:1:30] 時計 · [cal:5] カレンダー · [shape:circle|square|triangle|rectangle|star|heart|oval|diamond] 図形", "Drawn pictures: [num:11] number · [clock:1:30] clock · [cal:5] calendar · [shape:circle|square|triangle|rectangle|star|heart|oval|diamond] shape")}
      </span>
    </label>
  );
}

function HiddenField({ checked, label }: { checked: boolean; label: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name="hidden" defaultChecked={checked} className="h-5 w-5 accent-amber-500" />
      {label}
    </label>
  );
}

export type CategoryValues = { id?: string; name?: Tri; emoji: string; color: string; ask: Tri; hidden?: boolean };

export function CategoryForm({ category }: { category: CategoryValues }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveCategory, null);
  const v: Record<string, string> = {
    ...flat("name", category.name),
    ...flat("ask", category.ask),
    emoji: category.emoji,
    color: category.color,
    ...(category.hidden ? { hidden: "on" } : {}),
    ...state?.values,
  };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} {...(category.id && { "data-save": "" })} data-pending={pending} className="space-y-4">
      {category.id && <input type="hidden" name="id" value={category.id} />}
      <TriInput prefix="name" label={t("Tên danh mục", "カテゴリー名", "Category name")} values={v} required />
      <div className="flex flex-wrap items-end gap-4">
        <EmojiField value={v.emoji} />
        <label className="block text-sm font-bold">
          {t("Màu nền", "背景色", "Background colour")}
          <input type="color" name="color" defaultValue={v.color} className="block h-11 w-20 cursor-pointer rounded-xl border-2 border-amber-200" />
        </label>
      </div>
      <TriInput
        prefix="ask"
        label={t("Câu hỏi trò chơi “… ở đâu?”", "ゲームの質問「…はどこ？」", "Game question “Where is …?”")}
        hint={t("{name} là chỗ điền tên đồ vật ({Name}: viết hoa chữ đầu). Đồ vật có câu hỏi riêng thì dùng câu riêng.", "{name} にものの名前が入ります（{Name}：先頭を大文字）。個別の質問があるものはそちらを使います。", "{name} is replaced by the object’s name ({Name}: capitalised). Objects with their own question use that instead.")}
        values={v}
        required
      />
      <HiddenField checked={v.hidden === "on"} label={t("Ẩn danh mục này khỏi khu bé", "このカテゴリーをこどもエリアで非表示にする", "Hide this category from the kids area")} />
      <Status state={state} />
      <button disabled={pending} className={`btn bg-amber-400 text-white hover:bg-amber-500 disabled:opacity-50 ${category.id ? "save-own" : ""}`}>
        {pending ? t("Đang lưu…", "保存中…", "Saving…") : category.id ? t("Lưu", "保存", "Save") : t("Thêm danh mục", "カテゴリーを追加", "Add category")}
      </button>
    </form>
  );
}

export type ObjectValues = {
  id?: string;
  categoryId: string;
  name?: Tri;
  emoji: string;
  sound?: Tri | null;
  q?: Tri | null;
  say?: Partial<Tri> | null;
  hidden?: boolean;
  scene?: KidScene | null;
};

export function ObjectForm({ object, defaultAsk, compact }: { object: ObjectValues; defaultAsk?: Tri; compact?: boolean }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveObject, null);
  const v: Record<string, string> = {
    ...flat("name", object.name),
    ...flat("sound", object.sound),
    ...flat("q", object.q),
    ...flat("say", object.say),
    ...flat("scene", object.scene?.text),
    ...(object.scene?.emoji ? { scene_emoji: object.scene.emoji } : {}),
    emoji: object.emoji,
    ...(object.hidden ? { hidden: "on" } : {}),
    ...state?.values,
  };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} {...(object.id && { "data-save": "" })} data-pending={pending} className="space-y-4">
      {object.id && <input type="hidden" name="id" value={object.id} />}
      <input type="hidden" name="categoryId" value={object.categoryId} />
      <TriInput prefix="name" label={t("Tên", "名前", "Name")} values={v} required />
      <UkInput name="name_uk" label={t("Tên tiếng Anh-Anh (Lily nói)", "イギリス英語の名前（Lily が話す）", "British English name (Lily says)")} value={v.name_uk} placeholder={v.name_en} hint={t("Chỉ điền khi người Anh gọi khác, ví dụ cookie → biscuit, Mommy → Mummy.", "イギリスで呼び方が違うときだけ入力。例：cookie → biscuit、Mommy → Mummy", "Only fill in when the British word differs, e.g. cookie → biscuit, Mommy → Mummy.")} />
      <EmojiField value={v.emoji} />
      {!compact && (
        <>
          <TriInput prefix="sound" label={t("Tiếng kêu (không bắt buộc)", "鳴き声・音（任意）", "Sound (optional)")} hint={t("Ví dụ con chó: Woof woof! / Gâu gâu! / ワンワン！ Bỏ trống ngôn ngữ nào thì bạn nói ngôn ngữ đó không kêu.", "例：犬 Woof woof! / Gâu gâu! / ワンワン！ 空欄の言語の友だちは鳴きません。", "E.g. dog: Woof woof! / Gâu gâu! / ワンワン！ Friends whose language is left blank make no sound.")} values={v} />
          <TriInput
            prefix="q"
            label={t("Câu hỏi riêng trong trò chơi (không bắt buộc)", "ゲームでの個別の質問（任意）", "Own game question (optional)")}
            hint={t("Bỏ trống thì dùng câu hỏi chung của danh mục.", "空欄ならカテゴリー共通の質問を使います。", "Leave blank to use the category’s question.")}
            values={v}
            placeholder={defaultAsk}
          />
          <UkInput name="q_uk" label={t("Câu hỏi riêng tiếng Anh-Anh (không bắt buộc)", "イギリス英語の個別の質問（任意）", "Own British English question (optional)")} value={v.q_uk} placeholder={v.q_en} hint={t("Chỉ dùng khi đã có câu hỏi riêng tiếng Anh.", "英語の個別の質問があるときだけ使います。", "Only used when there is an own English question.")} />
          <TriInput
            prefix="say"
            label={t("Cách đọc khác chữ hiển thị (không bắt buộc)", "表示と違う読み方（任意）", "Reading different from the text (optional)")}
            hint={t("Chỉ điền khi giọng AI đọc sai. Ví dụ số 2 tiếng Nhật 「に」 đọc 「にー」.", "AI 音声が読み間違えるときだけ入力。例：数字の2「に」を「にー」と読ませる。", "Only fill in when the AI voice reads it wrong. E.g. Japanese 2 「に」 read as 「にー」.")}
            values={v}
          />
          <fieldset className="space-y-2 rounded-2xl bg-sky-50 p-3">
            <legend className="text-sm font-bold">{t("💬 Tình huống cho trò \"Bé nói gì nhỉ?\" (không bắt buộc)", "💬 「なんて いうの？」ゲームの場面（任意）", "💬 Situation for the \"What do you say?\" game (optional)")}</legend>
            <p className="text-xs text-slate-500">
              {t(
                "Bạn kể tình huống rồi hỏi \"Bé nói gì nhỉ?\", bé chọn đồ vật này. Danh mục có từ 2 tình huống trở lên thì hiện nút 💬. Bỏ trống hình thì không dùng trong trò này.",
                "友だちが場面を話して「なんて いうの？」と聞き、子どもがこのものを選びます。場面が2つ以上あるカテゴリーに 💬 ボタンが出ます。画像が空欄ならこのゲームでは使いません。",
                "A friend tells the situation and asks \"What do you say?\", and the child picks this object. Categories with 2 or more situations show the 💬 button. Leave the picture blank to skip this object.",
              )}
            </p>
            <label className="block text-sm font-bold">
              {t("Hình tình huống (emoji hoặc hình vẽ sẵn)", "場面の画像（絵文字または描画画像）", "Situation picture (emoji or drawn picture)")}
              <input name="scene_emoji" defaultValue={v.scene_emoji ?? ""} placeholder="🎁" className={`${input} max-w-44 text-2xl`} />
            </label>
            <TriInput prefix="scene" label={t("Câu kể tình huống", "場面の説明", "Situation sentence")} hint={t("Ví dụ: You get a present. / Bé được tặng quà. / プレゼントを もらったよ。", "例：You get a present. / Bé được tặng quà. / プレゼントを もらったよ。", "E.g. You get a present. / Bé được tặng quà. / プレゼントを もらったよ。")} values={v} />
            <UkInput name="scene_uk" label={t("Câu kể tiếng Anh-Anh (không bắt buộc)", "イギリス英語の説明（任意）", "British English sentence (optional)")} value={v.scene_uk} placeholder={v.scene_en} hint={t("Chỉ điền khi người Anh nói khác.", "イギリスで言い方が違うときだけ入力。", "Only fill in when the British wording differs.")} />
          </fieldset>
          <HiddenField checked={v.hidden === "on"} label={t("Ẩn đồ vật này khỏi khu bé", "このものをこどもエリアで非表示にする", "Hide this object from the kids area")} />
        </>
      )}
      <Status state={state} />
      <button disabled={pending} className={`btn bg-amber-400 text-white hover:bg-amber-500 disabled:opacity-50 ${object.id ? "save-own" : ""}`}>
        {pending ? t("Đang lưu và tạo giọng…", "保存して音声を作成中…", "Saving and making voices…") : object.id ? t("Lưu", "保存", "Save") : t("Thêm đồ vật", "ものを追加", "Add object")}
      </button>
    </form>
  );
}

export function AudioButton() {
  const t = useT();
  const [state, setState] = useState<{ ok?: string; error?: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setState(await generateMissingAudio());
            router.refresh();
          })
        }
        className="btn bg-sky-400 px-4 py-2 text-base text-white hover:bg-sky-500 disabled:opacity-50"
      >
        {pending ? t("Đang tạo giọng AI…", "AI 音声を作成中…", "Making AI voices…") : t("🎙️ Tạo giọng AI còn thiếu", "🎙️ 足りない AI 音声を作成", "🎙️ Make missing AI voices")}
      </button>
      <Status state={state} />
    </div>
  );
}

// ── Chọn ảnh ────────────────────────────────────────────────────────────────

const TYPES: { id: PixabayType; label: [string, string, string] }[] = [
  { id: "vector", label: ["🎨 Hoạt hình", "🎨 アニメ風", "🎨 Cartoon"] },
  { id: "illustration", label: ["🖌️ Tranh vẽ", "🖌️ イラスト", "🖌️ Illustration"] },
  { id: "photo", label: ["📷 Ảnh chụp", "📷 写真", "📷 Photo"] },
];

/** Thu nhỏ ảnh trên trình duyệt (cạnh dài tối đa 1024px) trước khi tải lên */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.88));
  const webp = await blob("image/webp");
  if (webp && webp.type === "image/webp") return webp;
  return (await blob("image/png")) ?? file;
}

export function ImagePicker({
  kind,
  id,
  emoji,
  image,
  english,
  pixabay,
}: {
  kind: "category" | "object";
  id: string;
  emoji: string;
  image: string | null;
  english: string;
  pixabay: boolean;
}) {
  const router = useRouter();
  const tr = useT();
  const [type, setType] = useState<PixabayType>("vector");
  const [q, setQ] = useState(`cartoon ${english}`);
  const [hits, setHits] = useState<PixabayHit[]>([]);
  const [total, setTotal] = useState(-1); // -1: chưa tìm
  const [page, setPage] = useState(1);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function search(nextPage: number, t = type, query = q) {
    setBusy("search");
    start(async () => {
      const r = await searchImages(query, t, nextPage);
      setBusy(null);
      if (r.error) return setMsg({ error: r.error });
      setMsg(null);
      setPage(nextPage);
      setTotal(r.total ?? 0);
      setHits((h) => (nextPage === 1 ? (r.hits ?? []) : [...h, ...(r.hits ?? [])]));
    });
  }

  function changeType(t: PixabayType) {
    // Ảnh chụp: bỏ chữ "cartoon"; hoạt hình/tranh vẽ: thêm vào nếu chưa có
    const base = q.replace(/^cartoon\s+/i, "");
    const query = t === "photo" ? base : `cartoon ${base}`;
    setType(t);
    setQ(query);
    if (total >= 0) search(1, t, query);
  }

  function run(label: string, job: () => Promise<{ ok?: string; error?: string }>) {
    setBusy(label);
    start(async () => {
      const r = await job();
      setBusy(null);
      setMsg(r);
      if (r.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid h-32 w-32 place-items-center rounded-2xl bg-amber-50 ring-1 ring-amber-200">
          <KidPicture item={{ emoji, image }} className="h-28 w-28" />
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-slate-500">{image ? tr("Đang dùng ảnh.", "画像を使用中。", "Using a picture.") : tr("Đang dùng emoji.", "絵文字を使用中。", "Using the emoji.")}</p>
          <label className="btn inline-block cursor-pointer bg-white px-3 py-2 text-sm ring-1 ring-amber-300 hover:bg-amber-50">
            {tr("📁 Tải ảnh từ máy", "📁 端末から画像をアップロード", "📁 Upload from device")}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={pending}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                run("upload", async () => {
                  const fd = new FormData();
                  fd.set("kind", kind);
                  fd.set("id", id);
                  fd.set("file", await shrink(file).catch(() => file), "image");
                  return uploadImage(fd);
                });
              }}
            />
          </label>
          {image && (
            <button
              type="button"
              disabled={pending}
              onClick={() => run("clear", () => clearImage(kind, id))}
              className="ml-2 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              {tr("↩️ Dùng lại emoji", "↩️ 絵文字に戻す", "↩️ Back to emoji")}
            </button>
          )}
        </div>
      </div>
      {busy === "upload" && <p className="text-sm text-slate-500">{tr("Đang tải ảnh lên…", "画像をアップロード中…", "Uploading…")}</p>}
      {busy === "pick" && <p className="text-sm text-slate-500">{tr("Đang tải ảnh từ Pixabay…", "Pixabay から画像を取得中…", "Downloading from Pixabay…")}</p>}
      <Status state={msg} />

      <div className="space-y-3 rounded-2xl bg-slate-50 p-3">
        <h3 className="font-bold">{tr("🔍 Tìm ảnh miễn phí trên Pixabay", "🔍 Pixabay で無料画像を検索", "🔍 Search free pictures on Pixabay")}</h3>
        {!pixabay ? (
          <p className="text-sm text-slate-600">
            {tr("Chưa có", "サーバーに", "Not set on the server:")} <code>PIXABAY_KEY</code>{tr(" trên server. Thêm key vào file ", "がありません。キーを ", ". Add the key to ")}<code>.env</code>{tr(" rồi chạy lại ", " に追加して ", " and run ")}<code>npm run docker:update</code>{" "}
            {tr("(hướng dẫn trong README).", "を実行してください（README 参照）。", "(see the README).")}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={tr("Loại ảnh", "画像の種類", "Picture type")}>
              {TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={t.id === type}
                  onClick={() => changeType(t.id)}
                  className={`rounded-xl px-3 py-1.5 text-sm ${t.id === type ? "bg-amber-300 font-bold" : "bg-white ring-1 ring-slate-200 hover:bg-amber-50"}`}
                >
                  {tr(...t.label)}
                </button>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                search(1);
              }}
            >
              <input value={q} onChange={(e) => setQ(e.target.value)} lang="en" aria-label={tr("Từ khóa tiếng Anh", "英語のキーワード", "English keyword")} className={input} />
              <button disabled={pending} className="btn shrink-0 bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
                {tr("Tìm", "検索", "Search")}
              </button>
            </form>
            <p className="text-xs text-slate-500">{tr("Từ khóa tiếng Anh. Ảnh Pixabay dùng miễn phí; ảnh được chọn sẽ lưu trên server của bạn.", "キーワードは英語で。Pixabay の画像は無料で使えます。選んだ画像はあなたのサーバーに保存されます。", "Keywords in English. Pixabay pictures are free; the one you pick is saved on your server.")}</p>
            {busy === "search" && <p className="text-sm text-slate-500">{tr("Đang tìm…", "検索中…", "Searching…")}</p>}
            {total === 0 && busy !== "search" && <p className="text-sm text-slate-500">{tr("Không có kết quả. Thử từ khóa khác.", "見つかりませんでした。別のキーワードを試してください。", "No results. Try another keyword.")}</p>}
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {hits.map((h) => (
                <li key={h.id} className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
                  <button
                    type="button"
                    disabled={pending}
                    title={h.tags}
                    onClick={() => run("pick", () => choosePixabayImage(kind, id, h.id))}
                    className="block aspect-square w-full p-1 hover:bg-amber-50 disabled:opacity-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={h.preview} alt={h.tags} loading="lazy" className="h-full w-full object-contain" />
                  </button>
                  <a
                    href={h.userUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate px-2 py-1 text-xs text-sky-700 hover:underline"
                    title={tr("Xem thêm ảnh cùng họa sĩ trên Pixabay", "Pixabay で同じ作者の画像をもっと見る", "More pictures by this artist on Pixabay")}
                  >
                    🎨 {h.user}
                  </a>
                </li>
              ))}
            </ul>
            {hits.length > 0 && hits.length < total && (
              <button type="button" disabled={pending} onClick={() => search(page + 1)} className="rounded-xl bg-white px-4 py-2 text-sm ring-1 ring-slate-200 hover:bg-amber-50">
                {tr("Xem thêm", "もっと見る", "Load more")}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
