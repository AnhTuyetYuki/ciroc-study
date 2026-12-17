/** Ngữ pháp B1 */
import { G } from "./lesson-make";

export const GRAMMAR_B1 = [
  G("b1-perfect-vs-past", "b1", ["Present perfect vs past simple", "Hiện tại hoàn thành hay quá khứ đơn?", "現在完了形と過去形の使い分け"], {
    s: `Quá khứ đơn: thời điểm đã xong, xác định → yesterday, in 2019, last week, when …?
Hiện tại hoàn thành: liên quan đến bây giờ, không nói thời điểm → ever, never, yet, already, so far
for + khoảng thời gian · since + mốc thời gian (dùng với hiện tại hoàn thành)
How long have you …? ↔ When did you …?`,
    vi: `Câu hỏi then chốt: thời gian đó đã KẾT THÚC chưa?
I lived in Hanoi for 5 years. (giờ không sống ở đó nữa)
I have lived in Tokyo for 5 years. (vẫn đang sống ở Tokyo)
Khi bắt đầu kể chi tiết một trải nghiệm, chuyển sang quá khứ đơn: I've been to Kyoto. I went there last spring.`,
    ja: `ポイントは「その期間はもう終わったか」。
I lived in Hanoi for 5 years.（今は住んでいない）／I have lived in Tokyo for 5 years.（今も住んでいる）
経験を話した後、詳しく話すときは過去形に切り替えます：I've been to Kyoto. I went there last spring.`,
    ex: `I have lived in Japan since 2018. | Tôi sống ở Nhật từ năm 2018. | 2018年から日本に住んでいます。
We moved to Tokyo in 2020. | Chúng tôi chuyển đến Tokyo năm 2020. | 2020年に東京へ引っ越しました。
Have you seen this movie? – Yes, I saw it last week. | Bạn xem phim này chưa? – Rồi, tuần trước. | この映画見た？– うん、先週見た。
How long have you known Kenji? – For ten years. | Bạn quen Kenji bao lâu rồi? – Mười năm. | ケンジとは知り合ってどのくらい？– 10年。
I've worked here for three years so far. | Đến giờ tôi đã làm ở đây ba năm. | ここで働いて3年になります。`,
    mvi: `✗ I have seen her yesterday. → ✓ I saw her yesterday.
✗ I live here since 2018. → ✓ I have lived here since 2018.
Nhầm for/since: for three years, since 2022.`,
    mja: `「〜して3年になる」は現在完了：✗ I live here for three years. → ✓ I have lived here for three years.
When と現在完了は一緒に使わない：✗ When have you arrived? → ✓ When did you arrive?`,
    q: `I ___ Kenji in 2015. | met | have met | have meet
chọn: We ___ here since last year. | have lived | lived | live
chọn: When ___ you start learning English? | did | have | do
chọn: She has worked there ___ ten years. | for | since | from
chọn: I have known him ___ we were children. | since | for | when
điền: Have you ever ___ (try) Vietnamese coffee? | tried
điền: How long ___ you lived in Osaka? | have
xếp: I have lived in Japan for six years.
nghe: I've lived here for six years. | I lived here for six years. | I've lived here since six years.`,
  }),

  G("b1-past-continuous", "b1", ["Past continuous", "Thì quá khứ tiếp diễn", "過去進行形"], {
    s: `S + was / were + V-ing
Việc đang diễn ra (dài) + when + việc xen vào (ngắn, quá khứ đơn)
while + việc dài, việc dài (hai việc song song)
At 8 p.m. yesterday, I was …`,
    vi: `Dùng cho việc đang diễn ra tại một thời điểm trong quá khứ: At 8 p.m. I was cooking.
Thường đi với quá khứ đơn: việc dài dùng tiếp diễn, việc ngắn xen vào dùng quá khứ đơn.
I was cooking when the phone rang. (đang nấu thì điện thoại reo)
Dùng để tả bối cảnh khi kể chuyện: It was raining and people were hurrying home.`,
    ja: `過去のある時点で進行中だった動作。
長い動作は進行形、割り込んだ短い出来事は過去形：I was cooking when the phone rang.
物語の背景描写にもよく使います。`,
    ex: `I was cooking when the phone rang. | Tôi đang nấu ăn thì điện thoại reo. | 料理をしていたら電話が鳴った。
What were you doing at nine last night? | Chín giờ tối qua bạn đang làm gì? | 昨夜9時に何してた？
While Kenji was reading, Hana was drawing. | Trong lúc Kenji đọc sách thì Hana vẽ tranh. | ケンジが本を読んでいる間、ハナは絵を描いていた。
It was snowing when we arrived in Sapporo. | Khi chúng tôi tới Sapporo thì trời đang có tuyết. | 札幌に着いたとき、雪が降っていた。
She wasn't listening to me. | Cô ấy đã không nghe tôi nói. | 彼女は私の話を聞いていなかった。`,
    mvi: `Dùng tiếp diễn cho cả hai việc: ✗ I was cooking when the phone was ringing. → ✓ … when the phone rang.
Quên be: ✗ I cooking when … → ✓ I was cooking when …`,
    mja: `when の後の短い出来事は過去形：when the phone rang。`,
    q: `I ___ a shower when you called. | was taking | took | am taking
chọn: The children ___ when Kenji came home. | were sleeping | slept | was sleeping
chọn: While I ___, I cut my finger. | was cooking | cooked | cook
chọn: She was walking home when it ___ to rain. | started | was starting | starts
điền: What were you ___ (do) at 10 p.m. yesterday? | doing
xếp: It was raining when we left the house.
nghe: I was cooking when the phone rang. | I cooked when the phone rang. | I was cooking when the phone ran.`,
  }),

  G("b1-conditionals-1-2", "b1", ["First and second conditionals", "Câu điều kiện loại 1 và loại 2", "仮定法：第1条件文と第2条件文"], {
    s: `Loại 1 (có thể xảy ra): If + hiện tại đơn, will + V
If it rains tomorrow, we will stay home.
Loại 2 (không có thật / khó xảy ra ở hiện tại): If + quá khứ đơn, would + V
If I had more time, I would learn Korean.
If I were you, I would … (lời khuyên)
unless = if … not`,
    vi: `Loại 1: tình huống thực tế có thể xảy ra trong tương lai. Không dùng will sau if.
Loại 2: tưởng tượng trái với hiện tại. Động từ lùi về quá khứ nhưng nghĩa là HIỆN TẠI. Với be, dùng "were" cho mọi ngôi (văn nói có thể dùng was).
Mệnh đề if có thể đứng sau, khi đó không cần dấu phẩy: We'll stay home if it rains.`,
    ja: `第1条件文：起こりうる未来。if 節に will は使いません。
第2条件文：現在の事実に反する想像。形は過去形でも意味は「今」。be は were（口語では was も）。
If I were you, I would … は助言の決まり文句。`,
    ex: `If it rains tomorrow, we'll go to the museum. | Nếu mai trời mưa, chúng ta sẽ đi bảo tàng. | 明日雨なら博物館に行こう。
If you eat too much candy, you'll get a toothache. | Nếu con ăn nhiều kẹo quá thì sẽ đau răng đấy. | お菓子を食べすぎると歯が痛くなるよ。
If I had more time, I would learn Korean. | Nếu có nhiều thời gian hơn, tôi sẽ học tiếng Hàn. | もっと時間があれば韓国語を勉強するのに。
If I were you, I would talk to the teacher. | Nếu tôi là bạn, tôi sẽ nói chuyện với cô giáo. | 私があなたなら先生に話すよ。
We won't arrive on time unless we leave now. | Nếu không đi ngay thì chúng ta sẽ không kịp giờ. | 今出ないと間に合わない。`,
    mvi: `Dùng will sau if: ✗ If it will rain … → ✓ If it rains …
Dùng hiện tại cho loại 2: ✗ If I have a car, I would … → ✓ If I had a car, I would …`,
    mja: `if 節の未来は現在形：✗ If you will come … → ✓ If you come …
第2条件文の主節は would：✗ If I had money, I will buy … → ✓ … I would buy …`,
    q: `If you heat ice, it ___. | melts | will melt | melted
chọn: If it ___ tomorrow, we'll cancel the picnic. | rains | will rain | rained
chọn: If I ___ rich, I would travel around the world. | were | am | will be
chọn: If I had a car, I ___ drive you home. | would | will | can
chọn: You won't pass ___ you study. | unless | if | when
điền: If I ___ (be) you, I would take the job. | were | was
xếp: If I had more time, I would read more books.
nghe: If it rains, we'll stay home. | If it rained, we'd stay home. | If it rains, we'll go home.`,
  }),

  G("b1-passive", "b1", ["The passive voice", "Câu bị động", "受動態"], {
    s: `be + V3 (past participle)
Hiện tại: is / are made · Quá khứ: was / were built
Hiện tại hoàn thành: has / have been sold · Tương lai: will be done
Có thể thêm by + người làm (khi quan trọng)`,
    vi: `Dùng bị động khi hành động hoặc đối tượng quan trọng hơn người làm, hoặc không biết ai làm.
Tiếng Việt hay dùng "được / bị", nhưng tiếng Anh dùng be + V3 cho cả nghĩa tốt và xấu.
This temple was built in 1400. (Ngôi chùa được xây năm 1400.)
My bike was stolen. (Xe đạp của tôi bị lấy cắp.)`,
    ja: `行為をした人より、行為や対象が大事なとき、または誰がしたか分からないときに使います。
This temple was built in 1400. / My bike was stolen.
by + 人 は必要なときだけ付けます。`,
    ex: `This temple was built 600 years ago. | Ngôi chùa này được xây 600 năm trước. | このお寺は600年前に建てられました。
English is spoken all over the world. | Tiếng Anh được nói khắp thế giới. | 英語は世界中で話されています。
My bike was stolen last night. | Xe đạp của tôi bị mất cắp tối qua. | 昨夜自転車を盗まれました。
The results will be announced tomorrow. | Kết quả sẽ được công bố vào ngày mai. | 結果は明日発表されます。
Has the package been delivered yet? | Gói hàng đã được giao chưa? | 荷物はもう届きましたか？`,
    mvi: `Thiếu be: ✗ The house built in 1990. → ✓ The house was built in 1990.
Dùng V2 thay V3: ✗ was wrote → ✓ was written`,
    mja: `「〜される」以外にも使う：My bike was stolen.（盗まれた）
✗ The book was wrote … → ✓ … was written …`,
    q: `This bridge ___ in 1990. | was built | built | is build
chọn: Japanese ___ in Japan. | is spoken | speaks | is speaking
chọn: My wallet ___ yesterday. | was stolen | stole | has stolen
chọn: The new library ___ next year. | will be opened | will open | is opened
điền: The letter was ___ (write) by my grandmother. | written
điền: These cars ___ (make) in Japan. | are made
xếp: The results will be announced tomorrow.
nghe: My bike was stolen. | My bike was stolen yesterday. | My bag was stolen.`,
  }),

  G("b1-relative-clauses", "b1", ["Relative clauses: who / which / that / where", "Mệnh đề quan hệ: who / which / that / where", "関係代名詞：who / which / that / where"], {
    s: `who: người · which: vật · that: người hoặc vật (thân mật)
where: nơi chốn · whose: của người đó
The woman who lives next door is a doctor.
This is the book (that) I bought yesterday.
Mệnh đề không xác định (có dấu phẩy) không dùng that: My mother, who is 60, …`,
    vi: `Mệnh đề quan hệ đứng ngay sau danh từ để nói rõ đó là ai/cái gì, giống "người mà…", "cái mà…" trong tiếng Việt.
Khi who/which/that làm tân ngữ, có thể bỏ: the book (that) I bought.
Không lặp lại đại từ: ✗ the book that I bought it.`,
    ja: `名詞のすぐ後ろに置いて「どんな人・物か」を説明します（日本語の連体修飾と語順が逆）。
目的語になる who/which/that は省略できます：the book (that) I bought。
it などの代名詞を重ねない：✗ the book that I bought it。`,
    ex: `The woman who lives next door is a nurse. | Người phụ nữ sống cạnh nhà là y tá. | 隣に住んでいる女性は看護師です。
This is the cake that Hana made. | Đây là cái bánh Hana làm. | これはハナが作ったケーキです。
I lost the umbrella which you gave me. | Tôi làm mất cái ô bạn tặng. | あなたがくれた傘をなくしてしまった。
That's the park where we first met. | Đó là công viên nơi chúng ta gặp nhau lần đầu. | あれは私たちが初めて会った公園です。
I have a friend whose father is a pilot. | Tôi có một người bạn có bố là phi công. | お父さんがパイロットの友達がいます。`,
    mvi: `Lặp đại từ: ✗ The man who he called … → ✓ The man who called …
Dùng which cho người: ✗ the teacher which … → ✓ the teacher who …`,
    mja: `語順：「ハナが作ったケーキ」→ the cake that Hana made（名詞が先）。
場所には where：the town where I grew up。`,
    q: `The man ___ called you is my boss. | who | which | where
chọn: This is the phone ___ I bought last week. | that | who | where
chọn: That's the hotel ___ we stayed. | where | which | who
chọn: I know a girl ___ brother is a singer. | whose | who | which
chọn: The cake ___ Hana made was delicious. | that | who | whose
điền: The woman ___ lives next door is very kind. | who | that
xếp: This is the book that I told you about.
nghe: That's the park where we met. | That's the park where we meet. | That's the place where we met.`,
  }),

  G("b1-reported-speech", "b1", ["Reported speech", "Câu tường thuật", "間接話法"], {
    s: `"I am tired." → She said (that) she was tired.
"I will call you." → He said he would call me.
"I bought it." → She said she had bought it.
Lùi thì: am/is → was · will → would · can → could · quá khứ → had + V3
say (that) … / tell + người + (that) …
Câu hỏi: She asked me where I lived. / He asked if I was OK.`,
    vi: `Khi kể lại lời người khác bằng say/tell ở quá khứ, thường lùi một thì và đổi đại từ, trạng từ (today → that day, tomorrow → the next day).
"tell" luôn cần người nghe: He told me … ; "say" thì không: He said …
Câu hỏi tường thuật dùng trật tự câu khẳng định: She asked where I lived. (không phải where did I live)
Nếu điều đó vẫn đúng, có thể không lùi thì: He said he loves Vietnamese food.`,
    ja: `say/tell が過去のとき、時制を一つ過去にずらし、代名詞や時の表現も変えます。
tell の後には聞き手が必要：He told me …／say は不要：He said …
疑問文は平叙文の語順：She asked where I lived.`,
    ex: `Kenji said he was tired. | Kenji nói anh ấy mệt. | ケンジは疲れたと言った。
She told me she would call later. | Cô ấy bảo tôi là sẽ gọi sau. | 彼女は後で電話すると言った。
The doctor said Hana had a cold. | Bác sĩ nói Hana bị cảm. | 医者はハナが風邪だと言った。
He asked me where I worked. | Anh ấy hỏi tôi làm ở đâu. | 彼は私にどこで働いているか尋ねた。
My mom asked if we were coming for Tet. | Mẹ hỏi chúng tôi có về ăn Tết không. | 母は私たちがテトに帰るか尋ねた。`,
    mvi: `✗ He said me … → ✓ He told me … / He said …
Giữ trật tự câu hỏi: ✗ She asked where did I live. → ✓ She asked where I lived.`,
    mja: `✗ He said to me that … は可能だが硬い。会話は He told me …。
間接疑問文で do/did を使わない。`,
    q: `"I'm hungry," she said. → She said she ___ hungry. | was | is | were
chọn: He ___ me that he was busy. | told | said | spoke
chọn: "I will help you." → He said he ___ help me. | would | will | can
chọn: She asked me where I ___. | lived | did live | do live
chọn: "I lost my keys." → He said he ___ his keys. | had lost | has lost | loses
điền: "Are you OK?" → She asked ___ I was OK. | if | whether
xếp: She told me she would call later.
nghe: He said he was tired. | He said he is tired. | She said she was tired.`,
  }),

  G("b1-used-to", "b1", ["used to", "used to (đã từng, trước đây thường…)", "used to（以前は〜していた）"], {
    s: `S + used to + V: trước đây thường / đã từng (giờ không còn)
Phủ định: didn't use to + V
Câu hỏi: Did + S + use to + V …?
Khác: be used to + V-ing / danh từ = quen với`,
    vi: `Dùng để nói về thói quen hoặc trạng thái trong quá khứ mà nay không còn: I used to live in Hanoi.
Với did / didn't, viết "use to" (không có d).
Phân biệt: I used to get up early. (trước đây hay dậy sớm) ↔ I'm used to getting up early. (tôi quen dậy sớm rồi)`,
    ja: `過去の習慣や状態で、今はもう違うこと：I used to live in Hanoi.
did / didn't の後は use to（d なし）。
be used to + -ing は「〜に慣れている」で意味が違います。`,
    ex: `I used to live in Hanoi. | Trước đây tôi sống ở Hà Nội. | 以前はハノイに住んでいました。
Kenji used to play soccer every weekend. | Ngày trước cuối tuần nào Kenji cũng đá bóng. | ケンジは昔、毎週末サッカーをしていた。
I didn't use to like coffee. | Trước đây tôi không thích cà phê. | 前はコーヒーが好きじゃなかった。
Did you use to have long hair? | Ngày xưa bạn để tóc dài à? | 昔は髪が長かったの？
I'm used to the cold weather now. | Giờ tôi đã quen với thời tiết lạnh. | 今は寒さに慣れました。`,
    mvi: `Dùng cho hiện tại: ✗ I use to drink tea every day. → ✓ I usually drink tea every day.
✗ I didn't used to … → ✓ I didn't use to …`,
    mja: `現在の習慣には使わない（usually を使う）。
✗ I'm used to get up early. → ✓ I'm used to getting up early.`,
    q: `I ___ live in Hanoi, but now I live in Tokyo. | used to | use to | am used to
chọn: Did you ___ play an instrument? | use to | used to | using to
chọn: She ___ like vegetables, but now she loves them. | didn't use to | didn't used to | wasn't used to
chọn: I'm used to ___ in Japanese at work. | speaking | speak | spoke
điền: There ___ (used to) be a cinema here. | used to
xếp: We used to go to the beach every summer.
nghe: I used to have long hair. | I used to have a long chair. | I'm used to long hair.`,
  }),

  G("b1-modals-possibility", "b1", ["may / might / could / must / can't (possibility)", "may / might / could / must / can't (phỏng đoán)", "推量の may / might / could / must / can't"], {
    s: `must + V: chắc chắn là (~90%)
may / might / could + V: có thể là (~50%)
can't + V: chắc chắn không phải
Quá khứ: may have / might have / must have / can't have + V3 (xem bài B2)`,
    vi: `Dùng để đoán về hiện tại hoặc tương lai dựa trên thông tin mình có.
The lights are off. They must be asleep. (chắc chắn họ ngủ rồi)
Take an umbrella. It might rain. (có thể mưa)
That can't be Kenji. He's in Osaka today. (không thể là Kenji)
Phủ định của must (đoán) là can't, không phải mustn't.`,
    ja: `手がかりから現在・未来を推量します。
must（きっと〜だ）、may / might / could（〜かもしれない）、can't（〜のはずがない）。
推量の must の否定は can't（mustn't ではない）。`,
    ex: `You must be tired after your long trip. | Đi đường xa chắc bạn mệt lắm. | 長旅でお疲れでしょう。
It might rain this afternoon. | Chiều nay có thể mưa. | 午後は雨が降るかもしれない。
She may be at the library. | Có lẽ cô ấy ở thư viện. | 彼女は図書館にいるかもしれない。
That can't be true! | Không thể nào là thật! | そんなはずない！
This could be the answer. | Đây có thể là đáp án. | これが答えかもしれない。`,
    mvi: `✗ He mustn't be at home. (đoán) → ✓ He can't be at home.
Thêm to: ✗ It might to rain. → ✓ It might rain.`,
    mja: `「〜に違いない」は must、「〜のはずがない」は can't。
might と may の差はほとんどないが might の方が少し可能性が低い感じ。`,
    q: `Kenji has three jobs. He ___ be very busy. | must | can't | might not
chọn: Take a coat. It ___ be cold later. | might | must | can't
chọn: That ___ be Mai. She's in Vietnam now. | can't | must | may
chọn: I'm not sure where she is. She ___ be at the gym. | may | must | can't
chọn: The baby is crying. She ___ be hungry. | must | can't | mustn't
xếp: You must be very tired.
nghe: It might rain later. | It must rain later. | It might snow later.`,
  }),
];
