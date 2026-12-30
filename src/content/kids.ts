/**
 * Nội dung khu bé (dưới 6 tuổi): danh mục và đối tượng, đủ 3 ngôn ngữ Anh - Việt - Nhật.
 *
 * Nội dung thật nằm trong cơ sở dữ liệu và sửa được ở trang Quản lý → Nội dung khu bé.
 * KID_CATEGORIES dưới đây là nội dung MẶC ĐỊNH, được chép vào cơ sở dữ liệu ở lần chạy đầu tiên.
 * Đổi emoji mặc định: sửa file này, rồi chạy `npm run sync:emoji` để chép hình mới vào public/twemoji/.
 * - id của đối tượng = "<danh mục>.<id>", KHÔNG đổi sau khi đã dùng (nhãn dán của bé lưu theo id).
 * - emoji: hình minh họa (bộ Twemoji, đi kèm trong trang).
 * - sound: tiếng kêu đọc bằng từ tượng thanh của từng ngôn ngữ (con vật, xe cộ…).
 * - q: câu hỏi riêng cho trò chơi "… ở đâu?" (bỏ trống thì dùng câu hỏi chung của danh mục).
 * - say: cách ĐỌC khác với chữ hiển thị (khi giọng AI đọc sai), ví dụ số 2 tiếng Nhật 「に」 đọc 「にー」.
 * - Tiếng Nhật viết bằng hiragana (từ mượn: katakana), không dùng kanji khó, để giọng đọc đọc đúng.
 */

import { MORE_CATEGORIES, MORE_OBJECTS, MORE_SCENES } from "./kids-more";

export type Lang = "en" | "vi" | "ja";
export const LANGS: Lang[] = ["en", "vi", "ja"];
/** Câu/tên theo 3 thứ tiếng; uk: tiếng Anh-Anh cho Lily khi khác tiếng Anh-Mỹ (bỏ trống thì dùng en) */
export type Tri = Record<Lang, string> & { uk?: string };

export type KidObject = {
  id: string;
  name: Tri;
  emoji: string;
  sound?: Tri;
  q?: Tri;
  /** cách đọc khác với chữ hiển thị (chỉ cần ngôn ngữ bị đọc sai) */
  say?: Partial<Tri>;
  /** ảnh thay cho emoji (tên file trong thư mục dữ liệu, phục vụ qua /media/img/…) */
  image?: string | null;
  /** video tải lên (tên file trong thư mục dữ liệu, phục vụ qua /media/video/…) */
  video?: string | null;
  /** mã video YouTube (11 ký tự) */
  youtube?: string | null;
  /** màn học hiện gì: hình (mặc định), video tải lên, hay video YouTube */
  display?: KidDisplay;
  hidden?: boolean;
  /** tình huống cho trò "Bé nói gì nhỉ?" (hình + câu kể) */
  scene?: KidScene | null;
};

export type KidScene = { emoji: string; text: Tri };

export type KidDisplay = "image" | "video" | "youtube";

export type KidCategory = {
  id: string;
  name: Tri;
  emoji: string;
  /** màu nền thẻ danh mục */
  color: string;
  /** mẫu câu hỏi cho trò chơi tìm hình: {name} = tên đồ vật, {Name} = tên viết hoa chữ đầu */
  ask: Tri;
  image?: string | null;
  hidden?: boolean;
  objects: KidObject[];
};

type Raw = [id: string, en: string, vi: string, ja: string, emoji: string, extra?: { sound?: Tri; q?: Tri; say?: Partial<Tri>; uk?: string }];

function cat(
  id: string,
  name: Tri,
  emoji: string,
  color: string,
  ask: KidCategory["ask"],
  raws: Raw[],
): KidCategory {
  return {
    id,
    name,
    emoji,
    color,
    ask,
    objects: raws.map(([oid, en, vi, ja, e, { uk, ...extra } = {}]) => ({
      id: `${id}.${oid}`,
      name: uk ? { en, vi, ja, uk } : { en, vi, ja },
      emoji: e,
      ...extra,
    })),
  };
}

const s = (en: string, vi: string, ja: string): Tri => ({ en, vi, ja });

/** Tên đồ vật để ĐỌC (dùng cách đọc riêng nếu có) */
export function spokenName(o: KidObject): Tri {
  return { ...o.name, ...o.say };
}

// Mẫu câu hỏi chung
export const ASK_THE: Tri = { en: "Where is the {name}?", vi: "{Name} ở đâu?", ja: "{name}は どこ？" };
export const ASK_NAME: Tri = { en: "Where is {name}?", vi: "{Name} ở đâu?", ja: "{name}は どこ？" };
const ASK_COLOR: Tri = { en: "Where is {name}?", vi: "Màu {name} ở đâu?", ja: "{name}は どこ？" };
const ASK_NUMBER: Tri = { en: "Where is {name}?", vi: "Số {name} ở đâu?", ja: "{name}は どこ？" };
/** Mẫu câu cho danh mục câu nói (chào hỏi, ốm đau, giờ…) */
export const ASK_WHICH: Tri = { en: "Which one is “{name}”?", vi: "Đâu là “{name}”?", ja: "「{name}」は どれ？" };
const whereThe = ASK_THE;
const whereName = ASK_NAME;

function cap(x: string) {
  return x.charAt(0).toUpperCase() + x.slice(1);
}

/** Điền tên đồ vật vào mẫu câu hỏi */
export function fillAsk(template: Tri, name: Tri): Tri {
  const f = (t: string, n: string) => t.replaceAll("{Name}", cap(n)).replaceAll("{name}", n);
  const out: Tri = { en: f(template.en, name.en), vi: f(template.vi, name.vi), ja: f(template.ja, name.ja) };
  if (name.uk || template.uk) out.uk = f(template.uk || template.en, name.uk || name.en);
  return out;
}

/** Câu một nhân vật nói từ một Tri (Lily dùng bản Anh-Anh nếu có) */
export function textFor(c: CharId, t: Tri | undefined | null): string {
  if (!t) return "";
  if (c === "lily") return t.uk?.trim() || t.en;
  return t[CHAR_LANG[c]] ?? "";
}

const BASE_CATEGORIES: KidCategory[] = [
  cat("animals", s("Animals", "Con vật", "どうぶつ"), "🐶", "#fde68a", whereThe, [
    ["dog", "dog", "con chó", "いぬ", "🐶", { sound: s("Woof woof!", "Gâu gâu!", "わんわん！") }],
    ["cat", "cat", "con mèo", "ねこ", "🐱", { sound: s("Meow!", "Meo meo!", "にゃーにゃー！") }],
    ["cow", "cow", "con bò", "うし", "🐮", { sound: s("Moo!", "Ụm bò!", "もーもー！") }],
    ["pig", "pig", "con lợn", "ぶた", "🐷", { sound: s("Oink oink!", "Ụt ịt!", "ぶーぶー！") }],
    ["duck", "duck", "con vịt", "あひる", "🦆", { sound: s("Quack quack!", "Cạp cạp!", "があがあ！") }],
    ["chicken", "chicken", "con gà", "にわとり", "🐔", { sound: s("Cock-a-doodle-doo!", "Ò ó o!", "こけこっこー！") }],
    ["frog", "frog", "con ếch", "かえる", "🐸", { sound: s("Ribbit!", "Ộp ộp!", "けろけろ！") }],
    ["sheep", "sheep", "con cừu", "ひつじ", "🐑", { sound: s("Baa!", "Be be!", "めえめえ！") }],
    ["bird", "bird", "con chim", "とり", "🐦", { sound: s("Tweet tweet!", "Chíp chíp!", "ぴよぴよ！") }],
    ["lion", "lion", "con sư tử", "ライオン", "🦁", { sound: s("Roar!", "Gừm!", "がおー！") }],
    ["horse", "horse", "con ngựa", "うま", "🐴", { sound: s("Neigh!", "Hí hí!", "ひひーん！") }],
    ["mouse", "mouse", "con chuột", "ねずみ", "🐭", { sound: s("Squeak!", "Chít chít!", "ちゅーちゅー！") }],
  ]),
  cat("family", s("Family", "Gia đình", "かぞく"), "👨‍👩‍👧", "#fbcfe8", whereName, [
    ["daddy", "Daddy", "bố", "おとうさん", "👨"],
    ["mommy", "Mommy", "mẹ", "おかあさん", "👩", { uk: "Mummy" }],
    ["baby", "baby", "em bé", "あかちゃん", "👶", { q: s("Where is the baby?", "Em bé ở đâu?", "あかちゃんは どこ？") }],
    ["brother", "big brother", "anh trai", "おにいちゃん", "👦", { q: s("Where is big brother?", "Anh trai ở đâu?", "おにいちゃんは どこ？") }],
    ["sister", "big sister", "chị gái", "おねえちゃん", "👧", { q: s("Where is big sister?", "Chị gái ở đâu?", "おねえちゃんは どこ？") }],
    ["grandpa", "Grandpa", "ông", "おじいちゃん", "👴"],
    ["grandma", "Grandma", "bà", "おばあちゃん", "👵"],
    ["family", "family", "gia đình", "かぞく", "👨‍👩‍👧", { q: s("Where is the family?", "Gia đình ở đâu?", "かぞくは どこ？") }],
  ]),
  cat("food", s("Food", "Đồ ăn", "たべもの"), "🍙", "#fed7aa", whereThe, [
    ["rice", "rice", "cơm", "ごはん", "🍚", { q: s("Where is the rice?", "Cơm ở đâu?", "ごはんは どこ？") }],
    ["onigiri", "rice ball", "cơm nắm", "おにぎり", "🍙"],
    ["sushi", "sushi", "sushi", "おすし", "🍣", { q: s("Where is the sushi?", "Sushi ở đâu?", "おすしは どこ？") }],
    ["noodles", "noodles", "mì", "めん", "🍜", { q: s("Where are the noodles?", "Mì ở đâu?", "めんは どこ？") }],
    ["bread", "bread", "bánh mì", "パン", "🍞", { q: s("Where is the bread?", "Bánh mì ở đâu?", "パンは どこ？") }],
    ["egg", "egg", "quả trứng", "たまご", "🥚"],
    ["milk", "milk", "sữa", "ミルク", "🥛", { q: s("Where is the milk?", "Sữa ở đâu?", "ミルクは どこ？") }],
    ["cake", "cake", "bánh kem", "ケーキ", "🍰"],
    ["icecream", "ice cream", "kem", "アイス", "🍦", { q: s("Where is the ice cream?", "Kem ở đâu?", "アイスは どこ？") }],
    ["cookie", "cookie", "bánh quy", "クッキー", "🍪", { uk: "biscuit" }],
  ]),
  cat("colors", s("Colors", "Màu sắc", "いろ"), "🎨", "#ddd6fe", ASK_COLOR, [
    ["red", "red", "đỏ", "あか", "❤️"],
    ["orange", "orange", "cam", "オレンジ", "🧡"],
    ["yellow", "yellow", "vàng", "きいろ", "💛"],
    ["green", "green", "xanh lá", "みどり", "💚"],
    ["blue", "blue", "xanh dương", "あお", "💙"],
    ["purple", "purple", "tím", "むらさき", "💜"],
    ["pink", "pink", "hồng", "ピンク", "🩷"],
    ["brown", "brown", "nâu", "ちゃいろ", "🤎"],
    ["black", "black", "đen", "くろ", "🖤"],
    ["white", "white", "trắng", "しろ", "🤍"],
  ]),
  cat("numbers", s("Numbers", "Số đếm", "かず"), "🔢", "#bae6fd", ASK_NUMBER, [
    ["1", "one", "một", "いち", "1️⃣"],
    ["2", "two", "hai", "に", "2️⃣", { say: { ja: "にー" } }],
    ["3", "three", "ba", "さん", "3️⃣"],
    ["4", "four", "bốn", "よん", "4️⃣"],
    ["5", "five", "năm", "ご", "5️⃣", { say: { ja: "ごー" } }],
    ["6", "six", "sáu", "ろく", "6️⃣"],
    ["7", "seven", "bảy", "なな", "7️⃣"],
    ["8", "eight", "tám", "はち", "8️⃣"],
    ["9", "nine", "chín", "きゅう", "9️⃣"],
    ["10", "ten", "mười", "じゅう", "🔟"],
  ]),
  cat("toys", s("Toys", "Đồ chơi", "おもちゃ"), "🧸", "#fecaca", whereThe, [
    ["ball", "ball", "quả bóng", "ボール", "⚽"],
    ["teddy", "teddy bear", "gấu bông", "くまさん", "🧸"],
    ["balloon", "balloon", "bóng bay", "ふうせん", "🎈"],
    ["kite", "kite", "con diều", "たこ", "🪁"],
    ["puzzle", "puzzle", "xếp hình", "パズル", "🧩"],
    ["drum", "drum", "cái trống", "たいこ", "🥁", { sound: s("Boom boom!", "Tùng tùng!", "どんどん！") }],
    ["robot", "robot", "rô-bốt", "ロボット", "🤖"],
    ["slide", "slide", "cầu trượt", "すべりだい", "🛝"],
    ["yoyo", "yo-yo", "yo-yo", "ヨーヨー", "🪀"],
  ]),
  cat("vehicles", s("Vehicles", "Xe cộ", "のりもの"), "🚗", "#bbf7d0", whereThe, [
    ["car", "car", "ô tô", "くるま", "🚗", { sound: s("Beep beep!", "Bíp bíp!", "ぶっぶー！") }],
    ["bus", "bus", "xe buýt", "バス", "🚌", { sound: s("Beep beep!", "Bim bim!", "ぷっぷー！") }],
    ["train", "train", "tàu hỏa", "でんしゃ", "🚃", { sound: s("Choo choo!", "Xình xịch!", "がたんごとん！") }],
    ["shinkansen", "bullet train", "tàu cao tốc", "しんかんせん", "🚄", { sound: s("Whoosh!", "Vù vù!", "びゅーん！") }],
    ["airplane", "airplane", "máy bay", "ひこうき", "✈️", { uk: "aeroplane", sound: s("Zoom!", "Ù ù!", "ぶーん！") }],
    ["ship", "ship", "tàu thủy", "ふね", "🚢", { sound: s("Toot toot!", "Tu tu!", "ぼーっ！") }],
    ["bicycle", "bicycle", "xe đạp", "じてんしゃ", "🚲", { sound: s("Ring ring!", "Kính coong!", "ちりんちりん！") }],
    ["motorbike", "motorbike", "xe máy", "バイク", "🛵", { sound: s("Vroom vroom!", "Brừm brừm!", "ぶるるん！") }],
    ["firetruck", "fire truck", "xe cứu hỏa", "しょうぼうしゃ", "🚒", { uk: "fire engine", sound: s("Nee-naw!", "I u i u!", "うーうー かんかん！") }],
    ["ambulance", "ambulance", "xe cứu thương", "きゅうきゅうしゃ", "🚑", { sound: s("Nee-naw!", "I u i u!", "ぴーぽー ぴーぽー！") }],
  ]),
  cat("fruits", s("Fruits & vegetables", "Rau củ trái cây", "やさいと くだもの"), "🍎", "#d9f99d", whereThe, [
    ["apple", "apple", "quả táo", "りんご", "🍎"],
    ["banana", "banana", "quả chuối", "バナナ", "🍌"],
    ["orange", "orange", "quả cam", "みかん", "🍊"],
    ["grapes", "grapes", "quả nho", "ぶどう", "🍇", { q: s("Where are the grapes?", "Quả nho ở đâu?", "ぶどうは どこ？") }],
    ["strawberry", "strawberry", "quả dâu", "いちご", "🍓"],
    ["watermelon", "watermelon", "dưa hấu", "すいか", "🍉"],
    ["mango", "mango", "quả xoài", "マンゴー", "🥭"],
    ["carrot", "carrot", "cà rốt", "にんじん", "🥕"],
    ["tomato", "tomato", "cà chua", "トマト", "🍅"],
    ["corn", "corn", "bắp ngô", "とうもろこし", "🌽", { q: s("Where is the corn?", "Bắp ngô ở đâu?", "とうもろこしは どこ？") }],
    ["broccoli", "broccoli", "bông cải xanh", "ブロッコリー", "🥦", { q: s("Where is the broccoli?", "Bông cải xanh ở đâu?", "ブロッコリーは どこ？") }],
    ["cucumber", "cucumber", "dưa leo", "きゅうり", "🥒"],
  ]),
  cat("feelings", s("Feelings", "Cảm xúc", "きもち"), "😊", "#fef08a", whereName, [
    ["happy", "happy", "vui", "うれしい", "😄", { q: s("Who is happy?", "Ai đang vui?", "うれしい かおは どれ？") }],
    ["sad", "sad", "buồn", "かなしい", "😢", { q: s("Who is sad?", "Ai đang buồn?", "かなしい かおは どれ？") }],
    ["angry", "angry", "giận", "おこってる", "😠", { q: s("Who is angry?", "Ai đang giận?", "おこってる かおは どれ？") }],
    ["scared", "scared", "sợ", "こわい", "😨", { q: s("Who is scared?", "Ai đang sợ?", "こわがってる かおは どれ？") }],
    ["surprised", "surprised", "ngạc nhiên", "びっくり", "😲", { q: s("Who is surprised?", "Ai đang ngạc nhiên?", "びっくりした かおは どれ？") }],
    ["sleepy", "sleepy", "buồn ngủ", "ねむい", "😴", { q: s("Who is sleepy?", "Ai đang buồn ngủ?", "ねむい かおは どれ？") }],
    ["love", "love", "thương yêu", "だいすき", "🥰", { q: s("Who is full of love?", "Ai đang thương yêu?", "だいすきの かおは どれ？") }],
    ["shy", "shy", "xấu hổ", "はずかしい", "😳", { q: s("Who is shy?", "Ai đang xấu hổ?", "はずかしい かおは どれ？") }],
  ]),
  cat("actions", s("Actions", "Hành động", "うごき"), "🏃", "#c7d2fe", whereName, [
    ["run", "run", "chạy", "はしる", "🏃", { q: s("Who is running?", "Ai đang chạy?", "はしってるのは どれ？") }],
    ["swim", "swim", "bơi", "およぐ", "🏊", { q: s("Who is swimming?", "Ai đang bơi?", "およいでるのは どれ？") }],
    ["bike", "ride a bike", "đạp xe", "じてんしゃに のる", "🚴", { q: s("Who is riding a bike?", "Ai đang đạp xe?", "じてんしゃに のってるのは どれ？") }],
    ["dance", "dance", "nhảy múa", "おどる", "💃", { q: s("Who is dancing?", "Ai đang nhảy múa?", "おどってるのは どれ？") }],
    ["clap", "clap", "vỗ tay", "てを たたく", "👏", { q: s("Where is clapping?", "Vỗ tay ở đâu?", "ぱちぱちは どれ？") }],
    ["wave", "wave", "vẫy tay", "てを ふる", "👋", { q: s("Where is waving?", "Vẫy tay ở đâu?", "ばいばいは どれ？") }],
    ["bath", "take a bath", "tắm", "おふろに はいる", "🛀", { uk: "have a bath", q: { ...s("Who is taking a bath?", "Ai đang tắm?", "おふろに はいってるのは どれ？"), uk: "Who is having a bath?" } }],
    ["brush", "brush teeth", "đánh răng", "はを みがく", "🪥", { q: s("Where is brushing teeth?", "Đánh răng ở đâu?", "はみがきは どれ？") }],
    ["sing", "sing", "hát", "うたう", "🎤", { q: s("Where is singing?", "Hát ở đâu?", "うたうのは どれ？") }],
    ["read", "read", "đọc sách", "ほんを よむ", "📖", { q: s("Where is reading?", "Đọc sách ở đâu?", "ほんは どれ？") }],
  ]),
];

const ASKS = { the: ASK_THE, name: ASK_NAME, which: ASK_WHICH } as const;

/** Nội dung mặc định (chép vào cơ sở dữ liệu ở lần chạy đầu tiên; gói bổ sung: src/content/kids-more.ts) */
export const KID_CATEGORIES: KidCategory[] = [
  ...BASE_CATEGORIES.map((c) => ({ ...c, objects: [...c.objects, ...cat(c.id, c.name, c.emoji, c.color, c.ask, MORE_OBJECTS[c.id] ?? []).objects] })),
  ...MORE_CATEGORIES.map((m) => cat(m.id, m.name, m.emoji, m.color, ASKS[m.ask], m.raws)),
].map((c) => ({ ...c, objects: c.objects.map((o) => (MORE_SCENES[o.id] ? { ...o, scene: MORE_SCENES[o.id] } : o)) }));

/** Gói tình huống mặc định (chép một lần vào dữ liệu đã có, chỉ cho đồ vật chưa có tình huống) */
export const SCENE_PACK = { id: "scenes-2026-12", scenes: MORE_SCENES };

/** Đồ vật có tình huống (trò "Bé nói gì nhỉ?" cần ít nhất 2) */
export function sceneObjects(c: KidCategory): KidObject[] {
  return c.objects.filter((o) => o.scene?.emoji);
}

/** Đồ vật dùng cho trò "Học cùng con" (bỏ các câu nói / tình huống, vì không có hình đồ vật rõ ràng) */
export function togetherObjects(c: KidCategory): KidObject[] {
  return c.objects.filter((o) => !o.scene?.emoji);
}

/**
 * Câu hỏi tiếng Anh đầy đủ hơn cho lượt của bố mẹ (Kevin / Lily hỏi), ví dụ "Which one says Meow?".
 * Có tiếng kêu thì hỏi theo tiếng kêu; không thì một trong ba mẫu câu (cố định theo đồ vật, để có sẵn giọng AI).
 */
export function parentAsk(c: CharId, o: KidObject, categoryId = ""): string {
  const name = textFor(c, spokenName(o)).trim();
  const sound = textFor(c, o.sound).trim().replace(/[!?.。！]+$/u, "");
  if (sound) return `Which one says "${sound}"?`;
  // màu, số, cảm xúc, hành động, thứ, giờ, tên riêng…: không thêm "the"
  if (NO_ARTICLE.has(categoryId) || specialPicture(o.emoji) || /^[A-Z0-9]/.test(name)) return `Which one is "${name}"?`;
  const k = [...o.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 3;
  return [`Can you find the ${name}?`, `Show me the ${name}, please.`, `Which picture is the ${name}?`][k];
}

const NO_ARTICLE = new Set(["colors", "numbers", "feelings", "actions", "shapes", "days", "months", "dates", "time"]);

/** Id các danh mục / đồ vật của gói bổ sung (để chép vào cơ sở dữ liệu đã có, một lần) */
export const MORE_PACK = {
  id: "more-2026-12",
  categories: MORE_CATEGORIES.map((m) => m.id),
  objects: Object.entries(MORE_OBJECTS).flatMap(([c, raws]) => raws.map((r) => `${c}.${r[0]}`)),
};

/** Hình đặc biệt (vẽ bằng SVG, không phải emoji): [num:11], [clock:1:05], [shape:oval], [cal:1] */
export type SpecialPicture =
  | { kind: "num"; n: string }
  | { kind: "clock"; h: number; m: number }
  | { kind: "shape"; shape: ShapeName }
  | { kind: "cal"; n: string };
export const SHAPES = ["circle", "square", "triangle", "rectangle", "star", "heart", "oval", "diamond"] as const;
export type ShapeName = (typeof SHAPES)[number];

export function specialPicture(e: string): SpecialPicture | null {
  const m = /^\[(num|clock|shape|cal):([^\]]{1,12})\]$/.exec(e.trim());
  if (!m) return null;
  const [, kind, arg] = m;
  if (kind === "num" || kind === "cal") return /^\d{1,3}$/.test(arg) ? { kind, n: arg } : null;
  if (kind === "shape") return (SHAPES as readonly string[]).includes(arg) ? { kind, shape: arg as ShapeName } : null;
  const t = /^(\d{1,2}):(\d{2})$/.exec(arg);
  if (!t) return null;
  const h = +t[1], mm = +t[2];
  return h >= 1 && h <= 12 && mm < 60 ? { kind: "clock", h, m: mm } : null;
}

export function questionFor(c: KidCategory, o: KidObject): Tri {
  return o.q ?? fillAsk(c.ask, spokenName(o));
}

/** Tên file Twemoji của một emoji (giống quy tắc của Twemoji: bỏ FE0F nếu không có ZWJ) */
export function twemojiFile(emoji: string): string {
  const text = emoji.includes("‍") ? emoji : emoji.replace(/️/g, "");
  return [...text].map((ch) => ch.codePointAt(0)!.toString(16)).join("-") + ".svg";
}

/** Câu nói chung của nhân vật (mặc định; sửa ở trang Quản lý → Nhân vật). Mỗi bạn nói bằng ngôn ngữ của mình. */
export const PHRASES = {
  hello: s("Hello! I'm Kevin!", "Xin chào! Mình là Mai!", "こんにちは！ うみだよ！"),
  letsGo: s("Let's go!", "Đi thôi!", "いこう！"),
  myStickers: s("My stickers!", "Giỏ của bé!", "シール！"),
  collectAll: s("Collect them all!", "Sưu tầm thật nhiều nhé!", "いっぱい あつめよう！"),
  letsPlay: s("Let's play!", "Mình chơi nhé!", "あそぼう！"),
  tryAgain: s("Try again!", "Thử lại nhé!", "もう いっかい！"),
  /** Mẫu câu khen khi bé chọn đúng: {name} = tên đồ vật */
  great: s("Great job! {name}!", "Giỏi quá! {name}!", "すごいね！ {name}！"),
  finished: s("You did it!", "Bé làm được rồi!", "できたね！"),
  rest: s("Time for a break!", "Nghỉ ngơi một chút nhé!", "ちょっと やすもうね！"),
  /** Trò "Bé nói gì nhỉ?": hỏi sau khi kể tình huống */
  whatSay: s("What do you say?", "Bé nói gì nhỉ?", "なんて いうの？"),
} satisfies Record<string, Tri>;

export type PhraseKey = keyof typeof PHRASES;
export const PHRASE_KEYS = Object.keys(PHRASES) as PhraseKey[];

/** Lúc nhân vật nói câu đó (hiện ở trang quản lý) */
/** Nhãn từng câu thoại trong trang Quản lý: [vi, ja, en] */
export const PHRASE_LABELS: Record<PhraseKey, [string, string, string]> = {
  hello: ["Chạm vào nhân vật (màn chọn bạn, trang chủ khu bé)", "キャラクターをタッチ（友だち選び・こどもエリアのホーム）", "Tap the character (friend picker, kids home)"],
  letsGo: ["Bấm ▶️ vào học", "▶️ を押して学習へ", "Press ▶️ to start learning"],
  myStickers: ["Chạm vào giỏ nhãn dán", "シールのかごをタッチ", "Tap the sticker basket"],
  collectAll: ["Chạm nhân vật ở sổ nhãn dán", "シール帳でキャラクターをタッチ", "Tap the character in the sticker book"],
  letsPlay: ["Chạm nhân vật trước khi chơi", "ゲーム前にキャラクターをタッチ", "Tap the character before a game"],
  tryAgain: ["Bé chọn sai", "まちがえたとき", "Child picks wrong"],
  great: ["Bé chọn đúng ({name} = tên đồ vật)", "正解したとき（{name} = ものの名前）", "Child picks right ({name} = object name)"],
  finished: ["Chơi xong", "ゲーム終了", "Game finished"],
  rest: ["Nhắc nghỉ", "休憩のお知らせ", "Break reminder"],
  whatSay: ["Trò \"Bé nói gì nhỉ?\": hỏi sau khi kể tình huống", "「なんて いうの？」ゲーム：場面のあとに聞く", "\"What do you say?\" game: asked after the situation"],
};

export type CharId = "kevin" | "lily" | "mai" | "umi";
/** Lily nói tiếng Anh giọng Anh (cùng câu chữ với Kevin, khác giọng) */
export const CHAR_LANG: Record<CharId, Lang> = { kevin: "en", lily: "en", mai: "vi", umi: "ja" };

/** Câu nói chung của một nhân vật (chuỗi rỗng = không nói, không cử động) */
export type CharacterPhrases = Record<PhraseKey, string>;

/** Câu riêng của Lily (khác Kevin) */
const LILY_PHRASES: Partial<CharacterPhrases> = { hello: "Hello! I'm Lily!", great: "Brilliant! {name}!", finished: "Well done!" };

export function defaultPhrases(c: CharId): CharacterPhrases {
  const base = Object.fromEntries(PHRASE_KEYS.map((k) => [k, PHRASES[k][CHAR_LANG[c]]])) as CharacterPhrases;
  return c === "lily" ? { ...base, ...LILY_PHRASES } : base;
}

/** Câu thật nhân vật nói (điền {name}); rỗng = im lặng */
export function phraseLine(phrases: CharacterPhrases, key: PhraseKey, name?: string): string {
  const t = (phrases[key] ?? "").trim();
  if (!t) return "";
  return t.replaceAll("{Name}", cap(name ?? "")).replaceAll("{name}", name ?? "").trim();
}

/**
 * Mọi câu từng nhân vật có thể nói trong khu bé (để tạo giọng AI: npm run tts:build và trang quản lý).
 * Thêm câu nói mới ở chỗ khác thì phải thêm vào đây, nếu không câu đó sẽ dùng giọng của máy.
 */
export function characterLines(
  categories: KidCategory[] = KID_CATEGORIES,
  phrases: Record<CharId, CharacterPhrases> = Object.fromEntries((Object.keys(CHAR_LANG) as CharId[]).map((c) => [c, defaultPhrases(c)])) as Record<CharId, CharacterPhrases>,
): Record<CharId, string[]> {
  const out = {} as Record<CharId, string[]>;
  for (const c of Object.keys(CHAR_LANG) as CharId[]) {
    const lines = new Set<string>();
    const add = (t: string) => t.trim() && lines.add(t.trim());
    for (const k of PHRASE_KEYS) if (k !== "great") add(phraseLine(phrases[c], k));
    for (const cat of categories) {
      add(textFor(c, cat.name));
      for (const o of cat.objects) {
        const n = textFor(c, spokenName(o));
        add(n);
        add(textFor(c, questionFor(cat, o)));
        add(phraseLine(phrases[c], "great", n));
        if (o.sound) add(textFor(c, o.sound));
        if (o.scene?.emoji) add(textFor(c, o.scene.text));
        else if (CHAR_LANG[c] === "en") add(parentAsk(c, o, cat.id));
      }
    }
    out[c] = [...lines];
  }
  return out;
}
