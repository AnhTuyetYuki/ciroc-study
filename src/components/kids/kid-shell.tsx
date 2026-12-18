"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { leaveKidMode, logout, saveSettings } from "@/app/kids/actions";
import { BREAK_OPTIONS, CHARACTER_IDS, toggleCharacter, type CharacterId, type KidSettings } from "@/lib/kid-settings";
import { CHARACTER_INFO, CharacterArt } from "./character-art";
import { CharacterButton } from "./character";
import { KidProvider, useKid, type CharacterSetup } from "./kid-context";
import { ParentGate } from "./parent-gate";
import { aiVoiceCount, aiVoiceName, hasVoice, voiceName } from "./voice";

type Props = {
  settings: KidSettings;
  /** các câu đã có giọng AI */
  audio: Record<CharacterId, string[]>;
  characters: Record<CharacterId, CharacterSetup>;
  /** đang ở chế độ bé (bố mẹ mở cho bé trên máy này) */
  kidMode: boolean;
  /** tài khoản đang dùng có trang người lớn không */
  hasAdultHome: boolean;
  children: React.ReactNode;
};

/** Khung chung của khu bé: nút cài đặt (có khóa bố mẹ) ở mọi trang + nhắc nghỉ */
export function KidShell({ settings, audio, characters, kidMode, hasAdultHome, children }: Props) {
  return (
    <KidProvider settings={settings} audio={audio} characters={characters}>
      <div className="kids-bg min-h-dvh select-none">
        {children}
        <SettingsButton settings={settings} kidMode={kidMode} hasAdultHome={hasAdultHome} />
        <BreakReminder minutes={settings.breakMinutes} />
      </div>
    </KidProvider>
  );
}

function SettingsButton({ settings, kidMode, hasAdultHome }: Omit<Props, "children" | "audio" | "characters">) {
  const [stage, setStage] = useState<"closed" | "gate" | "open">("closed");
  return (
    <>
      <button
        type="button"
        onClick={() => setStage("gate")}
        aria-label="Cài đặt (dành cho bố mẹ)"
        className="fixed right-3 bottom-3 z-40 rounded-full bg-white/70 p-2 text-2xl shadow-sm ring-1 ring-black/5 backdrop-blur active:scale-90"
      >
        ⚙️
      </button>
      {stage === "gate" && <ParentGate onPass={() => setStage("open")} onCancel={() => setStage("closed")} />}
      {stage === "open" && <SettingsPanel settings={settings} kidMode={kidMode} hasAdultHome={hasAdultHome} onClose={() => setStage("closed")} />}
    </>
  );
}

function SettingsPanel({ settings, kidMode, hasAdultHome, onClose }: Omit<Props, "children" | "audio" | "characters"> & { onClose: () => void }) {
  const router = useRouter();
  const [s, setS] = useState(settings);
  const [pending, start] = useTransition();
  const [voices, setVoices] = useState<Record<string, string | false>>({});
  useEffect(() => {
    const check = () => setVoices(Object.fromEntries(CHARACTER_IDS.map((c) => [c, hasVoice(c) && (voiceName(c) ?? "")])));
    check();
    window.speechSynthesis?.addEventListener?.("voiceschanged", check);
    return () => window.speechSynthesis?.removeEventListener?.("voiceschanged", check);
  }, []);

  const save = () =>
    start(async () => {
      await saveSettings(s);
      router.refresh();
      onClose();
    });

  const choice = (active: boolean) => `rounded-2xl p-2 ring-2 transition ${active ? "bg-amber-100 ring-amber-400" : "bg-slate-50 ring-transparent"}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 text-slate-800 select-text sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Cài đặt khu bé">
      <div className="card float-in max-h-dvh w-full max-w-lg overflow-y-auto rounded-b-none sm:rounded-b-3xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">⚙️ Cài đặt khu bé</h2>
          <button onClick={onClose} className="text-2xl text-slate-400" aria-label="Đóng">✕</button>
        </div>

        <h3 className="mt-5 font-bold">Bạn học cùng bé (chọn 1, 2 hoặc cả 3)</h3>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {CHARACTER_IDS.map((c) => {
            const on = s.characters.includes(c);
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => setS({ ...s, characters: toggleCharacter(s.characters, c) })}
                className={choice(on)}
              >
                <div className="flex h-16 items-end justify-center"><CharacterArt id={c} className="h-16 w-auto" /></div>
                <div className="mt-1 text-sm font-bold">{on ? "✅ " : ""}{CHARACTER_INFO[c].name}</div>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-slate-500">Kevin nói tiếng Anh · Mai nói tiếng Việt · Umi nói tiếng Nhật</p>

        <label className="mt-5 flex items-center justify-between font-bold">
          Hiện chữ (tên và câu nhân vật nói)
          <input type="checkbox" checked={s.showText} onChange={(e) => setS({ ...s, showText: e.target.checked })} className="h-6 w-6 accent-amber-500" />
        </label>

        <label className="mt-4 flex items-center justify-between font-bold">
          Âm báo đúng / sai
          <input type="checkbox" checked={s.sfx} onChange={(e) => setS({ ...s, sfx: e.target.checked })} className="h-6 w-6 accent-amber-500" />
        </label>

        <label className="mt-4 flex items-center justify-between gap-3 font-bold">
          Nhắc bé nghỉ sau
          <select
            value={s.breakMinutes}
            onChange={(e) => setS({ ...s, breakMinutes: Number(e.target.value) })}
            className="rounded-xl border-2 border-amber-200 px-3 py-2 font-normal"
          >
            {BREAK_OPTIONS.map((m) => <option key={m} value={m}>{m === 0 ? "Không nhắc" : `${m} phút`}</option>)}
          </select>
        </label>

        <div className="mt-5 rounded-2xl bg-slate-50 p-3 text-sm">
          <div className="font-bold">Giọng đọc</div>
          {CHARACTER_IDS.map((c) => {
            const ai = aiVoiceCount(c);
            return (
              <div key={c} className="mt-1">
                {ai > 0 ? (
                  <>
                    🎙️ {CHARACTER_INFO[c].label} ({CHARACTER_INFO[c].name}) <span className="text-slate-500">— giọng AI ({aiVoiceName(c)}, {ai} câu)</span>
                  </>
                ) : (
                  <>
                    {voices[c] !== false && voices[c] !== undefined ? "✅" : "⚠️"} {CHARACTER_INFO[c].label} ({CHARACTER_INFO[c].name}){" "}
                    {voices[c] ? <span className="text-slate-500">— giọng của máy: {voices[c]}</span> : voices[c] === false && <span className="text-slate-500">— chưa có giọng, xem hướng dẫn cài trong README</span>}
                  </>
                )}
              </div>
            );
          })}
          <div className="mt-1 text-xs text-slate-500">Câu chưa có giọng AI sẽ dùng giọng của máy.</div>
        </div>

        <button disabled={pending} onClick={save} className="btn mt-5 w-full bg-emerald-500 text-white disabled:opacity-50">Lưu cài đặt</button>

        <div className="mt-3 grid gap-2">
          {kidMode ? (
            <form action={leaveKidMode}><button className="btn w-full bg-slate-100">🔓 Thoát chế độ bé</button></form>
          ) : hasAdultHome ? (
            <a href="/home" className="btn w-full bg-slate-100">Về trang người lớn</a>
          ) : null}
          {!kidMode && <form action={logout}><button className="btn w-full bg-slate-100 text-slate-600">Đăng xuất</button></form>}
        </div>
      </div>
    </div>
  );
}

const START_KEY = "kidStartAt";

function BreakReminder({ minutes }: { minutes: number }) {
  const { chars, sayPhrase } = useKid();
  const [resting, setResting] = useState(false);
  const [gate, setGate] = useState(false);

  useEffect(() => {
    if (!minutes) return;
    if (!sessionStorage.getItem(START_KEY)) sessionStorage.setItem(START_KEY, String(Date.now()));
    const check = () => {
      const startAt = Number(sessionStorage.getItem(START_KEY) ?? Date.now());
      if (Date.now() - startAt > minutes * 60_000) setResting(true);
    };
    check();
    const t = setInterval(check, 15_000);
    return () => clearInterval(t);
  }, [minutes]);

  if (!resting) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-indigo-950/90 p-6 text-center text-white">
      <div className="text-7xl">🌙</div>
      <div className="flex items-end gap-2">
        {chars.map((c) => <CharacterButton key={c} id={c} onClick={() => sayPhrase(c, "rest")} />)}
      </div>
      <p className="text-2xl font-extrabold">Nghỉ ngơi một chút nhé!</p>
      <button onClick={() => setGate(true)} className="mt-4 text-sm text-white/60 underline">Bố mẹ cho chơi tiếp</button>
      {gate && (
        <ParentGate
          onCancel={() => setGate(false)}
          onPass={() => {
            sessionStorage.setItem(START_KEY, String(Date.now()));
            setGate(false);
            setResting(false);
          }}
        />
      )}
    </div>
  );
}
