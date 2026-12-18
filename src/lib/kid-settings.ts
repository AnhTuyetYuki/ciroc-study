/** Cài đặt khu bé (lưu theo từng tài khoản, trong users.settings) */

export const CHARACTER_IDS = ["kevin", "lily", "mai", "umi"] as const;
export type CharacterId = (typeof CHARACTER_IDS)[number];

export type KidSettings = {
  /** Các bạn học cùng bé (1–4 nhân vật, theo thứ tự Kevin, Lily, Mai, Umi) */
  characters: CharacterId[];
  /** Âm báo đúng/sai */
  sfx: boolean;
  /** Nhắc nghỉ sau bao nhiêu phút (0 = tắt) */
  breakMinutes: number;
  /** Hiện chữ dưới hình và phụ đề câu nhân vật nói (cho bố mẹ theo dõi) */
  showText: boolean;
};

export const BREAK_OPTIONS = [0, 10, 15, 20, 30] as const;

export const DEFAULT_KID_SETTINGS: KidSettings = { characters: [...CHARACTER_IDS], sfx: true, breakMinutes: 15, showText: true };

export function parseKidSettings(raw: unknown): KidSettings {
  const obj = (typeof raw === "string" ? safeJson(raw) : raw) as Record<string, unknown> | null;
  const kid = (obj?.kid ?? {}) as Record<string, unknown>;
  const characters = normalizeCharacters(kid.characters);
  const sfx = typeof kid.sfx === "boolean" ? kid.sfx : DEFAULT_KID_SETTINGS.sfx;
  const breakMinutes = BREAK_OPTIONS.includes(kid.breakMinutes as (typeof BREAK_OPTIONS)[number])
    ? (kid.breakMinutes as number)
    : DEFAULT_KID_SETTINGS.breakMinutes;
  const showText = typeof kid.showText === "boolean" ? kid.showText : DEFAULT_KID_SETTINGS.showText;
  return { characters, sfx, breakMinutes, showText };
}

/** Chuẩn hóa danh sách nhân vật; nhận cả dạng cũ ("all" hoặc một nhân vật) */
export function normalizeCharacters(v: unknown): CharacterId[] {
  const list = v === "all" ? CHARACTER_IDS : Array.isArray(v) ? v : [v];
  const picked = CHARACTER_IDS.filter((c) => list.includes(c));
  return picked.length ? picked : [...CHARACTER_IDS];
}

export function activeCharacters(s: KidSettings): CharacterId[] {
  return s.characters;
}

function safeJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

/** Bật/tắt một nhân vật, luôn giữ ít nhất 1 */
export function toggleCharacter(list: CharacterId[], c: CharacterId): CharacterId[] {
  const next = list.includes(c) ? list.filter((x) => x !== c) : [...list, c];
  return next.length ? CHARACTER_IDS.filter((x) => next.includes(x)) : list;
}
