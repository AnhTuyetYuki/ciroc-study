/** Cài đặt khu bé (lưu theo từng tài khoản, trong users.settings) */

export const CHARACTER_IDS = ["kevin", "mai", "umi"] as const;
export type CharacterId = (typeof CHARACTER_IDS)[number];

export type KidSettings = {
  /** "all" = cả 3 nhân vật, hoặc chỉ 1 nhân vật */
  characters: "all" | CharacterId;
  /** Âm báo đúng/sai */
  sfx: boolean;
  /** Nhắc nghỉ sau bao nhiêu phút (0 = tắt) */
  breakMinutes: number;
};

export const BREAK_OPTIONS = [0, 10, 15, 20, 30] as const;

export const DEFAULT_KID_SETTINGS: KidSettings = { characters: "all", sfx: true, breakMinutes: 15 };

export function parseKidSettings(raw: unknown): KidSettings {
  const obj = (typeof raw === "string" ? safeJson(raw) : raw) as Record<string, unknown> | null;
  const kid = (obj?.kid ?? {}) as Record<string, unknown>;
  const characters =
    kid.characters === "all" || CHARACTER_IDS.includes(kid.characters as CharacterId)
      ? (kid.characters as KidSettings["characters"])
      : DEFAULT_KID_SETTINGS.characters;
  const sfx = typeof kid.sfx === "boolean" ? kid.sfx : DEFAULT_KID_SETTINGS.sfx;
  const breakMinutes = BREAK_OPTIONS.includes(kid.breakMinutes as (typeof BREAK_OPTIONS)[number])
    ? (kid.breakMinutes as number)
    : DEFAULT_KID_SETTINGS.breakMinutes;
  return { characters, sfx, breakMinutes };
}

export function activeCharacters(s: KidSettings): CharacterId[] {
  return s.characters === "all" ? [...CHARACTER_IDS] : [s.characters];
}

function safeJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}
