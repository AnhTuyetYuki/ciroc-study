import type { GrammarLesson, Reading } from "./lesson-parse";

/** Bài mẫu (đợt D). Nội dung đầy đủ nằm ở các file lessons-*.ts khác. */

export const SAMPLE_GRAMMAR: GrammarLesson[] = [
  {
    id: "a1-be",
    levelId: "a1",
    title: { en: "be: am / is / are", vi: "Động từ to be: am / is / are", ja: "be動詞：am / is / are" },
    structure: `I + am + …
He / She / It + is + …
You / We / They + are + …
Phủ định: am not / is not (isn't) / are not (aren't)
Câu hỏi: Am I …? / Is she …? / Are you …?`,
    explainVi: `"be" nghĩa là "là", "thì", "ở". Dùng để nói ai đó là ai, như thế nào, ở đâu.
Tiếng Việt thường bỏ chữ "là" ("Tôi mệt"), nhưng tiếng Anh luôn phải có am / is / are: I am tired.
Khi nói, thường rút gọn: I'm, you're, he's, she's, it's, we're, they're.`,
    explainJa: `be動詞は「〜です」「〜にいる」。主語によって形が変わります：I → am、he/she/it → is、you/we/they → are。
話すときは短縮形をよく使います：I'm, you're, he's, she's, it's, we're, they're。`,
    examples: `I am a mother. | Tôi là mẹ. | 私は母親です。
She is three years old. | Bé ba tuổi. | 彼女は3歳です。
We are at home. | Chúng tôi ở nhà. | 私たちは家にいます。
He isn't busy today. | Hôm nay anh ấy không bận. | 彼は今日忙しくありません。
Are you hungry? – Yes, I am. | Con đói không? – Có ạ. | お腹すいた？– うん、すいた。`,
    mistakesVi: `Bỏ quên "be": ✗ I tired. → ✓ I am tired. / ✗ She beautiful. → ✓ She is beautiful.
Dùng sai với số nhiều: ✗ They is … → ✓ They are …
Câu hỏi giữ thứ tự tiếng Việt: ✗ You are hungry? → ✓ Are you hungry?`,
    mistakesJa: `「〜です」がない形容詞の文でもbe動詞は必要：✗ I happy. → ✓ I am happy.
be動詞と一般動詞を同時に使わない：✗ I am live in Tokyo. → ✓ I live in Tokyo.`,
    exercises: `She ___ my daughter. | is | am | are // "She" đi với "is". | sheは is。
chọn: We ___ at the park. | are | is | am
chọn: I ___ hungry. | am | is | are
điền: They ___ (be) happy. | are | 're
điền: My dad ___ (not be) at home. | isn't | is not | 's not // Phủ định: is not = isn't. | 否定は is not = isn't。
xếp: Are you a teacher?
xếp: It is a big dog.
nghe: She is tired. | She was tired. | He is tired. | She is tiny.`,
  },
  {
    id: "b2-inversion",
    levelId: "b2",
    title: { en: "Inversion for emphasis", vi: "Đảo ngữ để nhấn mạnh", ja: "強調のための倒置" },
    structure: `Never / Rarely / Seldom + trợ động từ + S + V …
Not only + trợ động từ + S + V …, but … also …
No sooner + had + S + V3 … than …
Only then / Only after … + trợ động từ + S + V …`,
    explainVi: `Khi đưa trạng từ mang nghĩa phủ định hoặc hạn chế (never, rarely, not only, no sooner…) lên đầu câu, ta đảo trợ động từ lên trước chủ ngữ, giống câu hỏi.
Cách nói này trang trọng, hay gặp trong bài phát biểu, báo chí, email công việc. Khi nói chuyện thường ngày ít dùng.`,
    explainJa: `否定・制限の副詞（never, rarely, not only, no sooner など）を文頭に置くと、助動詞が主語の前に来ます（疑問文の語順）。
スピーチ、記事、フォーマルなメールでよく使われる、硬めの表現です。`,
    examples: `Never have I seen such a beautiful sunset. | Chưa bao giờ tôi thấy hoàng hôn đẹp như vậy. | こんなに美しい夕日は見たことがない。
Rarely do we get a chance like this. | Hiếm khi chúng ta có cơ hội như thế này. | こんなチャンスはめったにない。
Not only did she finish early, but she also helped the others. | Cô ấy không chỉ xong sớm mà còn giúp người khác. | 彼女は早く終えただけでなく、他の人も手伝った。
No sooner had we arrived than it started to rain. | Chúng tôi vừa tới thì trời đổ mưa. | 私たちが着くとすぐに雨が降り出した。
Only then did I understand the problem. | Đến lúc đó tôi mới hiểu vấn đề. | その時になって初めて問題が分かった。`,
    mistakesVi: `Quên đảo trợ động từ: ✗ Never I have seen … → ✓ Never have I seen …
Thì đơn cần thêm do/does/did: ✗ Rarely we go out. → ✓ Rarely do we go out.`,
    mistakesJa: `一般動詞の文では do/does/did を補う：✗ Not only she sings … → ✓ Not only does she sing …
倒置するのは文頭の否定語の直後だけ。but 以降は普通の語順。`,
    exercises: `Never ___ such a mess. | have I seen | I have seen | I saw | seen I have
chọn: Rarely ___ late for work. | is he | he is | does he | he does
điền: Not only ___ (she / speak) French, but she also speaks German. | does she speak
chọn: No sooner ___ home than the phone rang. | had I got | I had got | did I get | I got
xếp: Only then did I realize my mistake.
nghe: Seldom do we see him these days. | Seldom we see him these days. | Seldom do we see them these days.`,
  },
];

export const SAMPLE_READINGS: Reading[] = [
  {
    id: "a1-my-family",
    levelId: "a1",
    title: { en: "My family", vi: "Gia đình tôi", ja: "私の家族" },
    emoji: "👨‍👩‍👧",
    body: `Hello! My name is Lan. I am from Vietnam, and I live in Japan with my family.

My husband is Japanese. His name is Kenji. He is a teacher. He speaks English very well.

We have a daughter. Her name is Hana. She is three years old. She likes dogs and red apples.

Every evening, we read a book together. Hana listens and laughs. I am happy.`,
    translationVi: `Xin chào! Tên tôi là Lan. Tôi đến từ Việt Nam và sống ở Nhật cùng gia đình.

Chồng tôi là người Nhật. Tên anh ấy là Kenji. Anh ấy là giáo viên. Anh ấy nói tiếng Anh rất giỏi.

Chúng tôi có một con gái. Tên bé là Hana. Bé ba tuổi. Bé thích chó và táo đỏ.

Tối nào chúng tôi cũng đọc sách cùng nhau. Hana nghe và cười. Tôi thấy hạnh phúc.`,
    translationJa: `こんにちは！私の名前はランです。ベトナム出身で、家族と日本に住んでいます。

夫は日本人です。名前はケンジです。先生です。英語がとても上手です。

私たちには娘がいます。名前はハナです。3歳です。犬と赤いりんごが好きです。

毎晩、私たちは一緒に本を読みます。ハナは聞いて笑います。私は幸せです。`,
    glossary: `husband | chồng | 夫
daughter | con gái | 娘
every evening | mỗi tối | 毎晩
together | cùng nhau | 一緒に
laugh | cười | 笑う`,
    noteVi: `Bài dùng nhiều "be" (am / is) và thì hiện tại đơn (live, speaks, likes). Ngôi thứ ba số ít (he, she) thêm -s: He speaks, She likes.`,
    noteJa: `be動詞（am / is）と現在形（live, speaks, likes）が中心。三人称単数（he, she）には -s が付きます：He speaks, She likes。`,
    grammarIds: "a1-be",
    questions: `Where does Lan live? | In Japan | In Vietnam | In America
What is Kenji's job? | He is a teacher. | He is a doctor. | He is a cook.
How old is Hana? | Three | Two | Five
chọn: What does Hana like? | dogs and red apples | cats and bananas | books and milk
nghe: Hana listens and laughs. | Hana listens and sleeps. | Hana reads and laughs.`,
  },
];
