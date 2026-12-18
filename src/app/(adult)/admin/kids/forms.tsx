"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { KidPicture } from "@/components/kids/kid-picture";
import type { Lang, Tri } from "@/content/kids";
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

const input = "w-full rounded-xl border-2 border-amber-200 px-3 py-2 outline-none focus:border-amber-400";
const LANG_LABEL: Record<Lang, string> = { en: "Tiếng Anh", vi: "Tiếng Việt", ja: "Tiếng Nhật" };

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
  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-bold">{label}</legend>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      <div className="grid gap-2 sm:grid-cols-3">
        {(["en", "vi", "ja"] as const).map((l) => (
          <label key={l} className="block text-xs text-slate-500">
            {LANG_LABEL[l]}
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
  return (
    <label className="block text-sm font-bold">
      🇬🇧 {label}
      <span className="block text-xs font-normal text-slate-500">{hint}</span>
      <input name={name} lang="en-GB" defaultValue={value ?? ""} placeholder={placeholder ? `(giống: ${placeholder})` : ""} className={`${input} max-w-md`} />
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
  return (
    <label className="block text-sm font-bold">
      Emoji (dùng khi chưa có ảnh)
      <input name="emoji" required defaultValue={value} className={`${input} max-w-28 text-2xl`} />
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
      <TriInput prefix="name" label="Tên danh mục" values={v} required />
      <div className="flex flex-wrap items-end gap-4">
        <EmojiField value={v.emoji} />
        <label className="block text-sm font-bold">
          Màu nền
          <input type="color" name="color" defaultValue={v.color} className="block h-11 w-20 cursor-pointer rounded-xl border-2 border-amber-200" />
        </label>
      </div>
      <TriInput
        prefix="ask"
        label="Câu hỏi trò chơi “… ở đâu?”"
        hint="{name} là chỗ điền tên đồ vật ({Name}: viết hoa chữ đầu). Đồ vật có câu hỏi riêng thì dùng câu riêng."
        values={v}
        required
      />
      <HiddenField checked={v.hidden === "on"} label="Ẩn danh mục này khỏi khu bé" />
      <Status state={state} />
      <button disabled={pending} className={`btn bg-amber-400 text-white hover:bg-amber-500 disabled:opacity-50 ${category.id ? "save-own" : ""}`}>
        {pending ? "Đang lưu…" : category.id ? "Lưu" : "Thêm danh mục"}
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
};

export function ObjectForm({ object, defaultAsk, compact }: { object: ObjectValues; defaultAsk?: Tri; compact?: boolean }) {
  const [state, action, pending] = useActionState(saveObject, null);
  const v: Record<string, string> = {
    ...flat("name", object.name),
    ...flat("sound", object.sound),
    ...flat("q", object.q),
    ...flat("say", object.say),
    emoji: object.emoji,
    ...(object.hidden ? { hidden: "on" } : {}),
    ...state?.values,
  };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} {...(object.id && { "data-save": "" })} data-pending={pending} className="space-y-4">
      {object.id && <input type="hidden" name="id" value={object.id} />}
      <input type="hidden" name="categoryId" value={object.categoryId} />
      <TriInput prefix="name" label="Tên" values={v} required />
      <UkInput name="name_uk" label="Tên tiếng Anh-Anh (Lily nói)" value={v.name_uk} placeholder={v.name_en} hint="Chỉ điền khi người Anh gọi khác, ví dụ cookie → biscuit, Mommy → Mummy." />
      <EmojiField value={v.emoji} />
      {!compact && (
        <>
          <TriInput prefix="sound" label="Tiếng kêu (không bắt buộc)" hint="Ví dụ con chó: Woof woof! / Gâu gâu! / ワンワン！" values={v} />
          <TriInput
            prefix="q"
            label="Câu hỏi riêng trong trò chơi (không bắt buộc)"
            hint="Bỏ trống thì dùng câu hỏi chung của danh mục."
            values={v}
            placeholder={defaultAsk}
          />
          <UkInput name="q_uk" label="Câu hỏi riêng tiếng Anh-Anh (không bắt buộc)" value={v.q_uk} placeholder={v.q_en} hint="Chỉ dùng khi đã có câu hỏi riêng tiếng Anh." />
          <TriInput
            prefix="say"
            label="Cách đọc khác chữ hiển thị (không bắt buộc)"
            hint="Chỉ điền khi giọng AI đọc sai. Ví dụ số 2 tiếng Nhật 「に」 đọc 「にー」."
            values={v}
          />
          <HiddenField checked={v.hidden === "on"} label="Ẩn đồ vật này khỏi khu bé" />
        </>
      )}
      <Status state={state} />
      <button disabled={pending} className={`btn bg-amber-400 text-white hover:bg-amber-500 disabled:opacity-50 ${object.id ? "save-own" : ""}`}>
        {pending ? "Đang lưu và tạo giọng…" : object.id ? "Lưu" : "Thêm đồ vật"}
      </button>
    </form>
  );
}

export function AudioButton() {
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
        {pending ? "Đang tạo giọng AI…" : "🎙️ Tạo giọng AI còn thiếu"}
      </button>
      <Status state={state} />
    </div>
  );
}

// ── Chọn ảnh ────────────────────────────────────────────────────────────────

const TYPES: { id: PixabayType; label: string }[] = [
  { id: "vector", label: "🎨 Hoạt hình" },
  { id: "illustration", label: "🖌️ Tranh vẽ" },
  { id: "photo", label: "📷 Ảnh chụp" },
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
          <p className="text-slate-500">{image ? "Đang dùng ảnh." : "Đang dùng emoji."}</p>
          <label className="btn inline-block cursor-pointer bg-white px-3 py-2 text-sm ring-1 ring-amber-300 hover:bg-amber-50">
            📁 Tải ảnh từ máy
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
              ↩️ Dùng lại emoji
            </button>
          )}
        </div>
      </div>
      {busy === "upload" && <p className="text-sm text-slate-500">Đang tải ảnh lên…</p>}
      {busy === "pick" && <p className="text-sm text-slate-500">Đang tải ảnh từ Pixabay…</p>}
      <Status state={msg} />

      <div className="space-y-3 rounded-2xl bg-slate-50 p-3">
        <h3 className="font-bold">🔍 Tìm ảnh miễn phí trên Pixabay</h3>
        {!pixabay ? (
          <p className="text-sm text-slate-600">
            Chưa có <code>PIXABAY_KEY</code> trên server. Thêm key vào file <code>.env</code> rồi chạy lại <code>npm run docker:update</code>{" "}
            (hướng dẫn trong README).
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Loại ảnh">
              {TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={t.id === type}
                  onClick={() => changeType(t.id)}
                  className={`rounded-xl px-3 py-1.5 text-sm ${t.id === type ? "bg-amber-300 font-bold" : "bg-white ring-1 ring-slate-200 hover:bg-amber-50"}`}
                >
                  {t.label}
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
              <input value={q} onChange={(e) => setQ(e.target.value)} lang="en" aria-label="Từ khóa tiếng Anh" className={input} />
              <button disabled={pending} className="btn shrink-0 bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
                Tìm
              </button>
            </form>
            <p className="text-xs text-slate-500">Từ khóa tiếng Anh. Ảnh Pixabay dùng miễn phí; ảnh được chọn sẽ lưu trên server của bạn.</p>
            {busy === "search" && <p className="text-sm text-slate-500">Đang tìm…</p>}
            {total === 0 && busy !== "search" && <p className="text-sm text-slate-500">Không có kết quả. Thử từ khóa khác.</p>}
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
                    title="Xem thêm ảnh cùng họa sĩ trên Pixabay"
                  >
                    🎨 {h.user}
                  </a>
                </li>
              ))}
            </ul>
            {hits.length > 0 && hits.length < total && (
              <button type="button" disabled={pending} onClick={() => search(page + 1)} className="rounded-xl bg-white px-4 py-2 text-sm ring-1 ring-slate-200 hover:bg-amber-50">
                Xem thêm
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
