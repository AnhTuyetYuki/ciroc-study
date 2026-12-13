/**
 * Kho từ vựng. Muốn thêm từ/chủ đề: chỉ cần sửa file này rồi deploy lại.
 * - id của từ phải duy nhất và KHÔNG đổi sau khi đã dùng (tiến độ học lưu theo id).
 * - emoji dùng làm hình minh họa (không cần tải ảnh).
 */

export type Word = {
  id: string;
  en: string;
  vi: string;
  ja: string;
  emoji: string;
  example?: string;
};

export type Topic = {
  id: string;
  title: string; // tiếng Việt
  titleEn: string;
  emoji: string;
  words: Word[];
};

type Raw = [en: string, vi: string, ja: string, emoji: string, example?: string];

function topic(id: string, title: string, titleEn: string, emoji: string, raws: Raw[]): Topic {
  return {
    id,
    title,
    titleEn,
    emoji,
    words: raws.map(([en, vi, ja, e, example]) => ({
      id: `${id}.${en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
      en,
      vi,
      ja,
      emoji: e,
      example,
    })),
  };
}

export const TOPICS: Topic[] = [
  topic("animals", "Con vật", "Animals", "🐶", [
    ["dog", "con chó", "いぬ", "🐶", "The dog is running."],
    ["cat", "con mèo", "ねこ", "🐱", "I have a cat."],
    ["rabbit", "con thỏ", "うさぎ", "🐰", "The rabbit likes carrots."],
    ["bird", "con chim", "とり", "🐦", "A bird can fly."],
    ["fish", "con cá", "さかな", "🐟", "The fish is in the water."],
    ["elephant", "con voi", "ぞう", "🐘", "The elephant is big."],
    ["lion", "con sư tử", "ライオン", "🦁", "The lion is strong."],
    ["monkey", "con khỉ", "さる", "🐵", "The monkey eats a banana."],
    ["cow", "con bò", "うし", "🐮", "The cow says moo."],
    ["pig", "con lợn", "ぶた", "🐷", "The pig is pink."],
    ["horse", "con ngựa", "うま", "🐴", "I can ride a horse."],
    ["duck", "con vịt", "あひる", "🦆", "The duck can swim."],
  ]),
  topic("fruits", "Trái cây", "Fruits", "🍎", [
    ["apple", "quả táo", "りんご", "🍎", "I like apples."],
    ["banana", "quả chuối", "バナナ", "🍌", "The banana is yellow."],
    ["orange", "quả cam", "オレンジ", "🍊", "This orange is sweet."],
    ["grapes", "quả nho", "ぶどう", "🍇", "I eat grapes."],
    ["strawberry", "quả dâu tây", "いちご", "🍓", "The strawberry is red."],
    ["watermelon", "quả dưa hấu", "すいか", "🍉", "Watermelon is good in summer."],
    ["peach", "quả đào", "もも", "🍑", "The peach is soft."],
    ["cherry", "quả anh đào", "さくらんぼ", "🍒", "I see two cherries."],
    ["lemon", "quả chanh vàng", "レモン", "🍋", "The lemon is sour."],
    ["pineapple", "quả dứa", "パイナップル", "🍍", "I like pineapple juice."],
  ]),
  topic("colors", "Màu sắc", "Colors", "🎨", [
    ["red", "màu đỏ", "あか", "🔴", "My bag is red."],
    ["blue", "màu xanh dương", "あお", "🔵", "The sky is blue."],
    ["yellow", "màu vàng", "きいろ", "🟡", "The sun is yellow."],
    ["green", "màu xanh lá", "みどり", "🟢", "The leaf is green."],
    ["orange", "màu cam", "オレンジいろ", "🟠", "My shirt is orange."],
    ["purple", "màu tím", "むらさき", "🟣", "I like purple."],
    ["black", "màu đen", "くろ", "⚫", "The cat is black."],
    ["white", "màu trắng", "しろ", "⚪", "Snow is white."],
    ["brown", "màu nâu", "ちゃいろ", "🟤", "The bear is brown."],
    ["pink", "màu hồng", "ピンク", "🩷", "Her dress is pink."],
  ]),
  topic("numbers", "Số đếm", "Numbers", "🔢", [
    ["one", "số một", "いち", "1️⃣", "I have one nose."],
    ["two", "số hai", "に", "2️⃣", "I have two eyes."],
    ["three", "số ba", "さん", "3️⃣", "Three little pigs."],
    ["four", "số bốn", "よん", "4️⃣", "A dog has four legs."],
    ["five", "số năm", "ご", "5️⃣", "I have five fingers."],
    ["six", "số sáu", "ろく", "6️⃣", "I am six years old."],
    ["seven", "số bảy", "なな", "7️⃣", "There are seven days in a week."],
    ["eight", "số tám", "はち", "8️⃣", "An octopus has eight arms."],
    ["nine", "số chín", "きゅう", "9️⃣", "It is nine o'clock."],
    ["ten", "số mười", "じゅう", "🔟", "I can count to ten."],
  ]),
  topic("family", "Gia đình", "Family", "👨‍👩‍👧", [
    ["father", "bố", "おとうさん", "👨", "My father is tall."],
    ["mother", "mẹ", "おかあさん", "👩", "I love my mother."],
    ["brother", "anh / em trai", "きょうだい（おとこ）", "👦", "My brother plays soccer."],
    ["sister", "chị / em gái", "しまい（おんな）", "👧", "My sister likes to draw."],
    ["baby", "em bé", "あかちゃん", "👶", "The baby is sleeping."],
    ["grandfather", "ông", "おじいさん", "👴", "My grandfather tells stories."],
    ["grandmother", "bà", "おばあさん", "👵", "My grandmother cooks well."],
    ["family", "gia đình", "かぞく", "👨‍👩‍👧‍👦", "This is my family."],
  ]),
  topic("body", "Cơ thể", "Body", "🖐️", [
    ["eye", "mắt", "め", "👁️", "Close your eyes."],
    ["ear", "tai", "みみ", "👂", "Touch your ear."],
    ["nose", "mũi", "はな", "👃", "My nose is small."],
    ["mouth", "miệng", "くち", "👄", "Open your mouth."],
    ["hand", "bàn tay", "て", "✋", "Raise your hand."],
    ["foot", "bàn chân", "あし", "🦶", "Stand on one foot."],
    ["leg", "chân", "あし", "🦵", "I run with my legs."],
    ["tooth", "răng", "は", "🦷", "Brush your teeth."],
    ["head", "đầu", "あたま", "🙆", "Touch your head."],
    ["arm", "cánh tay", "うで", "💪", "My arm is strong."],
  ]),
  topic("food", "Đồ ăn", "Food", "🍚", [
    ["rice", "cơm", "ごはん", "🍚", "I eat rice every day."],
    ["bread", "bánh mì", "パン", "🍞", "I have bread for breakfast."],
    ["egg", "quả trứng", "たまご", "🥚", "I like eggs."],
    ["milk", "sữa", "ぎゅうにゅう", "🥛", "Drink your milk."],
    ["water", "nước", "みず", "💧", "Can I have some water?"],
    ["noodles", "mì", "めん", "🍜", "These noodles are hot."],
    ["cake", "bánh ngọt", "ケーキ", "🍰", "Happy birthday! Here is a cake."],
    ["ice cream", "kem", "アイスクリーム", "🍦", "I want ice cream."],
    ["chicken", "thịt gà", "とりにく", "🍗", "Chicken is delicious."],
    ["soup", "súp / canh", "スープ", "🍲", "The soup is hot."],
  ]),
  topic("school", "Trường học", "School", "🏫", [
    ["book", "quyển sách", "ほん", "📖", "Open your book."],
    ["pencil", "bút chì", "えんぴつ", "✏️", "I write with a pencil."],
    ["bag", "cặp sách", "かばん", "🎒", "My bag is heavy."],
    ["teacher", "giáo viên", "せんせい", "🧑‍🏫", "My teacher is kind."],
    ["friend", "bạn bè", "ともだち", "🧒", "She is my friend."],
    ["school", "trường học", "がっこう", "🏫", "I go to school."],
    ["scissors", "cái kéo", "はさみ", "✂️", "Cut the paper with scissors."],
    ["ruler", "thước kẻ", "じょうぎ", "📏", "Use a ruler."],
    ["clock", "đồng hồ", "とけい", "🕒", "Look at the clock."],
    ["computer", "máy tính", "コンピューター", "💻", "I use a computer."],
  ]),
  topic("weather", "Thời tiết", "Weather", "⛅", [
    ["sunny", "nắng", "はれ", "☀️", "It is sunny today."],
    ["rainy", "mưa", "あめ", "🌧️", "It is rainy. Take an umbrella."],
    ["cloudy", "nhiều mây", "くもり", "☁️", "It is cloudy."],
    ["snowy", "có tuyết", "ゆき", "❄️", "It is snowy in winter."],
    ["windy", "có gió", "かぜがつよい", "🌬️", "It is windy outside."],
    ["hot", "nóng", "あつい", "🥵", "Summer is hot."],
    ["cold", "lạnh", "さむい", "🥶", "Winter is cold."],
    ["rainbow", "cầu vồng", "にじ", "🌈", "Look! A rainbow!"],
  ]),
  topic("transport", "Phương tiện", "Transport", "🚗", [
    ["car", "ô tô", "くるま", "🚗", "My father drives a car."],
    ["bus", "xe buýt", "バス", "🚌", "I go to school by bus."],
    ["train", "tàu hỏa", "でんしゃ", "🚆", "The train is fast."],
    ["bicycle", "xe đạp", "じてんしゃ", "🚲", "I can ride a bicycle."],
    ["airplane", "máy bay", "ひこうき", "✈️", "The airplane is in the sky."],
    ["ship", "tàu thủy", "ふね", "🚢", "The ship is on the sea."],
    ["taxi", "xe taxi", "タクシー", "🚕", "Let's take a taxi."],
    ["fire engine", "xe cứu hỏa", "しょうぼうしゃ", "🚒", "The fire engine is red."],
  ]),
  topic("actions", "Hành động", "Actions", "🏃", [
    ["run", "chạy", "はしる", "🏃", "I can run fast."],
    ["jump", "nhảy", "とぶ", "🤸", "Jump high!"],
    ["swim", "bơi", "およぐ", "🏊", "I like to swim."],
    ["eat", "ăn", "たべる", "😋", "Let's eat lunch."],
    ["drink", "uống", "のむ", "🥤", "Drink some water."],
    ["sleep", "ngủ", "ねる", "😴", "I sleep at nine."],
    ["read", "đọc", "よむ", "📚", "I read a book."],
    ["write", "viết", "かく", "✍️", "Write your name."],
    ["sing", "hát", "うたう", "🎤", "Let's sing a song."],
    ["dance", "nhảy múa", "おどる", "💃", "She likes to dance."],
  ]),
];

const WORD_INDEX = new Map<string, Word>();
const WORD_TOPIC = new Map<string, Topic>();
for (const t of TOPICS) {
  for (const w of t.words) {
    WORD_INDEX.set(w.id, w);
    WORD_TOPIC.set(w.id, t);
  }
}

export function getTopic(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}

export function getWord(id: string): Word | undefined {
  return WORD_INDEX.get(id);
}

export function topicOfWord(id: string): Topic | undefined {
  return WORD_TOPIC.get(id);
}

