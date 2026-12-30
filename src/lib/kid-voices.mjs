// Giọng AI của nhân vật khu bé (Google Cloud Text-to-Speech). Dùng chung cho trang và script tts-build.
//
// Đổi giọng: sửa VOICES rồi chạy lại `npm run tts:build` (các file cũ được tạo lại vì tên file đổi theo giọng).
// - voice / pitch / speakingRate: gửi cho Google khi tạo file
// - playbackRate: "độ trẻ" khi phát trên trang (phát nhanh hơn, không giữ cao độ → giọng cao và "nhỏ" hơn)

/**
 * @typedef {{ lang: "en" | "vi" | "ja", languageCode: string, voice: string, pitch: number, speakingRate: number, playbackRate: number }} VoiceConfig
 */

/** Giọng mặc định (đổi được ở trang Quản lý → Nhân vật). @type {Record<"kevin" | "lily" | "mai" | "umi", VoiceConfig>} */
export const VOICES = {
  kevin: { lang: "en", languageCode: "en-US", voice: "en-US-Neural2-A", pitch: 8, speakingRate: 0.95, playbackRate: 1.15 },
  lily: { lang: "en", languageCode: "en-GB", voice: "en-GB-Chirp3-HD-Leda", pitch: 0, speakingRate: 0.95, playbackRate: 1.15 },
  mai: { lang: "vi", languageCode: "vi-VN", voice: "vi-VN-Chirp3-HD-Leda", pitch: 0, speakingRate: 0.95, playbackRate: 1.15 },
  umi: { lang: "ja", languageCode: "ja-JP", voice: "ja-JP-Chirp3-HD-Leda", pitch: 0, speakingRate: 0.95, playbackRate: 1.1 },
};

/** Thư mục (trong public/) chứa file giọng AI */
export const AUDIO_DIR = "audio/kids";

/** FNV-1a 32-bit */
function fnv(str, seed) {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/**
 * Tên file (không có đuôi) cho một câu của nhân vật. Đổi theo giọng, cao độ, tốc độ và nội dung câu,
 * nên sửa câu hoặc đổi giọng sẽ tạo file mới.
 * @param {"kevin" | "lily" | "mai" | "umi"} c
 * @param {string} text
 * @param {Pick<VoiceConfig, "voice" | "pitch" | "speakingRate">} [v] giọng đang dùng (mặc định: VOICES)
 */
export function audioKey(c, text, v = VOICES[c]) {
  return voiceKey(text, v);
}

/**
 * Tên file cho một câu với một giọng bất kỳ (khu người lớn dùng trực tiếp).
 * @param {string} text
 * @param {Pick<VoiceConfig, "voice" | "pitch" | "speakingRate">} v
 */
export function voiceKey(text, v) {
  const s = `${v.voice}|${v.pitch}|${v.speakingRate}|${text.trim()}`;
  return fnv(s, 0x811c9dc5) + fnv(s, 0x9747b28c);
}

/** Giọng đọc mặc định của khu người lớn (Anh-Mỹ, người lớn; đổi ở Quản lý → Từ vựng). @type {VoiceConfig} */
export const ADULT_VOICE = { lang: "en", languageCode: "en-US", voice: "en-US-Chirp3-HD-Leda", pitch: 0, speakingRate: 0.9, playbackRate: 1 };

/** Giọng đọc Anh-Anh mặc định của khu người lớn (đổi ở Quản lý → Từ vựng). @type {VoiceConfig} */
export const ADULT_VOICE_UK = { lang: "en", languageCode: "en-GB", voice: "en-GB-Chirp3-HD-Aoede", pitch: 0, speakingRate: 0.9, playbackRate: 1 };

/** Giọng nam cho hội thoại nghe (người nói thứ hai). @type {VoiceConfig} */
export const ADULT_VOICE_M = { lang: "en", languageCode: "en-US", voice: "en-US-Chirp3-HD-Charon", pitch: 0, speakingRate: 0.9, playbackRate: 1 };

/** Giọng nam Anh-Anh cho hội thoại nghe. @type {VoiceConfig} */
export const ADULT_VOICE_UK_M = { lang: "en", languageCode: "en-GB", voice: "en-GB-Chirp3-HD-Charon", pitch: 0, speakingRate: 0.9, playbackRate: 1 };
