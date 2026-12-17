/** Ngữ pháp A1 (cho mẹ). Bài "a1-be" nằm trong lessons-sample.ts. */
import { G } from "./lesson-make";

export const GRAMMAR_A1 = [
  G("a1-pronouns", "a1", ["Pronouns and possessives", "Đại từ và tính từ sở hữu", "代名詞と所有格"], {
    s: `Chủ ngữ: I · you · he · she · it · we · they
Tân ngữ: me · you · him · her · it · us · them
Sở hữu: my · your · his · her · its · our · their + danh từ
Sở hữu của người: Hana's book · my parents' house`,
    vi: `Đại từ chủ ngữ đứng trước động từ (She likes …). Đại từ tân ngữ đứng sau động từ hoặc giới từ (I love her. / with them).
Tính từ sở hữu luôn đi với danh từ: my bag (túi của tôi). Tiếng Việt đặt "của tôi" ở sau, tiếng Anh đặt "my" ở trước.
Thêm 's sau tên người để chỉ sở hữu: Kenji's car = xe của Kenji.`,
    ja: `主語は動詞の前（She likes …）、目的語は動詞や前置詞の後（I love her. / with them）。
所有格は名詞の前に置きます：my bag（私のかばん）。
人の名前には 's を付けます：Kenji's car（ケンジの車）。`,
    ex: `She loves him very much. | Cô ấy rất yêu anh ấy. | 彼女は彼をとても愛しています。
This is our house. | Đây là nhà của chúng tôi. | これは私たちの家です。
Can you help me? | Bạn giúp tôi được không? | 手伝ってくれる？
Their dog is very big. | Con chó của họ rất to. | 彼らの犬はとても大きいです。
This is Hana's toy. | Đây là đồ chơi của Hana. | これはハナのおもちゃです。`,
    mvi: `Dùng đại từ chủ ngữ sau động từ: ✗ I love she. → ✓ I love her.
Nhầm his / her: "his" cho nam, "her" cho nữ, theo người sở hữu, không theo đồ vật.
Đặt sở hữu sau danh từ: ✗ house my → ✓ my house`,
    mja: `he/she の所有格を混同しない：Kenji → his、Lan → her。
「私の」は my、目的語の「私を／に」は me：✗ Help my. → ✓ Help me.`,
    q: `___ is my husband. | He | Him | His
chọn: I love ___. | them | they | their
chọn: This is ___ car. Kenji drives it every day. | his | her | him
chọn: Lan and I are friends. ___ live in Tokyo. | We | Us | Our
điền: This is the bag of my daughter. = This is my ___ bag. | daughter's
xếp: Their house is very big.
nghe: Can you help me? | Can you help him? | Can you hear me?`,
  }),

  G("a1-articles", "a1", ["a / an / the and plurals", "a / an / the và số nhiều", "a / an / the と複数形"], {
    s: `a + phụ âm: a cat, a big apple
an + nguyên âm (âm a e i o u): an apple, an hour
the + vật đã biết / duy nhất: the sun, the door
Số nhiều: + s (cats) · + es (boxes, buses) · y → ies (babies)
Bất quy tắc: man → men, woman → women, child → children, foot → feet`,
    vi: `Danh từ đếm được số ít luôn cần a/an/the (hoặc my, this…). Tiếng Việt nói "Tôi có mèo", tiếng Anh phải nói "I have a cat".
"a/an" dùng khi nói lần đầu hoặc "một cái nào đó". "the" dùng khi cả hai người đều biết vật nào: I have a cat. The cat is black.
Chọn a hay an theo ÂM đầu, không theo chữ: an hour (h câm), a university (âm /j/).`,
    ja: `数えられる名詞の単数形には a/an/the（または my, this など）が必要です。
初めて話題にする物は a/an、お互いに分かっている物は the：I have a cat. The cat is black.
a/an は最初の「音」で決めます：an hour（h は発音しない）、a university（/j/ の音）。`,
    ex: `I have a cat and a dog. | Tôi có một con mèo và một con chó. | 猫と犬を飼っています。
She eats an apple every day. | Ngày nào bé cũng ăn một quả táo. | 彼女は毎日りんごを1個食べます。
Please close the door. | Làm ơn đóng cửa lại. | ドアを閉めてください。
The children are in the park. | Bọn trẻ đang ở công viên. | 子どもたちは公園にいます。
I need two boxes. | Tôi cần hai cái hộp. | 箱が2つ必要です。`,
    mvi: `Bỏ quên mạo từ: ✗ I am teacher. → ✓ I am a teacher.
Quên thêm s cho số nhiều: ✗ two dog → ✓ two dogs
childs, mans → children, men`,
    mja: `職業にも a/an が必要：✗ He is doctor. → ✓ He is a doctor.
2つ以上なら必ず複数形：✗ three book → ✓ three books`,
    q: `I want ___ orange. | an | a | the
chọn: She is ___ nurse. | a | an | –
chọn: Look at ___ moon! It's beautiful. | the | a | an
chọn: I have three ___. | children | childs | child
điền: one baby, two ___ | babies
điền: one box, two ___ | boxes
xếp: The children are at school.
nghe: I need an umbrella. | I need a number. | I need the umbrellas.`,
  }),

  G("a1-this-that", "a1", ["this / that / these / those", "this / that / these / those", "this / that / these / those"], {
    s: `Gần, số ít: this (cái này)
Xa, số ít: that (cái kia)
Gần, số nhiều: these (những cái này)
Xa, số nhiều: those (những cái kia)
this/that + is · these/those + are`,
    vi: `Chọn theo hai điều: gần hay xa người nói, và một hay nhiều.
Có thể dùng một mình (This is my phone.) hoặc trước danh từ (this phone).
Giới thiệu người: This is my husband, Kenji. (không nói "He is …" khi giới thiệu)`,
    ja: `「近い／遠い」と「単数／複数」で選びます。
単独でも（This is my phone.）、名詞の前でも（this phone）使えます。
人を紹介するときは This is …：This is my wife, Lan.`,
    ex: `This is my phone. | Đây là điện thoại của tôi. | これは私の携帯です。
That car is very fast. | Chiếc xe kia chạy rất nhanh. | あの車はとても速い。
These shoes are new. | Đôi giày này mới. | この靴は新しい。
Are those your keys? | Kia có phải chìa khóa của bạn không? | あれはあなたの鍵ですか？
This is my husband, Kenji. | Đây là chồng tôi, Kenji. | こちらは夫のケンジです。`,
    mvi: `Dùng this với số nhiều: ✗ this shoes → ✓ these shoes
these/those đi với are: ✗ These is … → ✓ These are …`,
    mja: `「これらの」は these：✗ this books → ✓ these books
those の発音 /ðoʊz/ に注意（舌を歯の間に）。`,
    q: `___ are my children. | These | This | That
chọn: Look at ___ bird over there! | that | these | this
chọn: ___ apples are very sweet. | These | This | That
chọn: Is ___ your bag here? | this | those | these
điền: Those ___ (be) my shoes. | are
xếp: This is my daughter, Hana.
nghe: Are those your keys? | Are these your keys? | Is this your key?`,
  }),

  G("a1-there-is", "a1", ["there is / there are", "there is / there are (có…)", "there is / there are（〜がある）"], {
    s: `There is + a/an + danh từ số ít
There are + danh từ số nhiều
Phủ định: There isn't a … / There aren't any …
Câu hỏi: Is there a …? / Are there any …?
How many … are there?`,
    vi: `Dùng để nói "có cái gì ở đâu đó". Tiếng Việt "Trong phòng có một cái bàn" → There is a table in the room.
Không dùng "have" cho nghĩa này: ✗ In my house has a garden.
Rút gọn khi nói: there's.`,
    ja: `「（どこかに）〜がある／いる」と言うときに使います：There is a table in the room.
この意味で have は使いません。会話では there's と短くします。`,
    ex: `There is a park near my house. | Gần nhà tôi có một công viên. | 家の近くに公園があります。
There are two bedrooms in our apartment. | Căn hộ của chúng tôi có hai phòng ngủ. | うちのアパートには寝室が2つあります。
There isn't any milk in the fridge. | Trong tủ lạnh không còn sữa. | 冷蔵庫に牛乳がありません。
Is there a bank near here? | Gần đây có ngân hàng không? | この近くに銀行はありますか？
How many students are there? | Có bao nhiêu học sinh? | 生徒は何人いますか？`,
    mvi: `Dùng "have" thay "there is": ✗ Near my house has a park. → ✓ There is a park near my house.
Số nhiều dùng are: ✗ There is three cats. → ✓ There are three cats.`,
    mja: `「〜がある」を have で言わない：場所を主語にして has を使わない：✗ Here has a shop. → ✓ There is a shop here.
複数なら are：There are many people.`,
    q: `There ___ a cat on the sofa. | is | are | have
chọn: There ___ five people in my family. | are | is | has
chọn: ___ there a supermarket near here? | Is | Are | Has
chọn: There aren't ___ eggs. | any | a | an
điền: How many rooms ___ there? | are
xếp: There is a park near my house.
nghe: There are two bedrooms. | There are three bedrooms. | There is one bedroom.`,
  }),

  G("a1-present-simple", "a1", ["Present simple", "Thì hiện tại đơn", "現在形"], {
    s: `I / you / we / they + V (play, eat)
he / she / it + V-s / V-es (plays, watches, goes)
Phủ định: don't / doesn't + V
Câu hỏi: Do / Does + S + V …?
Dấu hiệu: every day, usually, always, on Mondays`,
    vi: `Dùng cho thói quen, việc lặp lại, sự thật: I drink coffee every morning.
Với he / she / it phải thêm -s (hoặc -es sau o, s, sh, ch, x): She watches TV. He goes to work.
Khi đã có doesn't hoặc does, động từ trở về dạng gốc: She doesn't like… / Does he work…?`,
    ja: `習慣・繰り返し・事実を表します：I drink coffee every morning.
主語が he/she/it のとき動詞に -s/-es：She watches TV. He goes to work.
doesn't / does を使ったら動詞は原形に戻ります：She doesn't like… / Does he work…?`,
    ex: `I drink coffee every morning. | Sáng nào tôi cũng uống cà phê. | 毎朝コーヒーを飲みます。
My husband works in Tokyo. | Chồng tôi làm việc ở Tokyo. | 夫は東京で働いています。
Hana doesn't like carrots. | Hana không thích cà rốt. | ハナはにんじんが好きじゃない。
Do you speak Japanese? | Bạn có nói tiếng Nhật không? | 日本語を話しますか？
Where does she live? | Cô ấy sống ở đâu? | 彼女はどこに住んでいますか？`,
    mvi: `Quên -s: ✗ She like cats. → ✓ She likes cats.
Thêm -s sau doesn't: ✗ He doesn't works. → ✓ He doesn't work.
Dùng be với động từ thường: ✗ I am go to work. → ✓ I go to work.`,
    mja: `三単現の -s を忘れない：✗ He play tennis. → ✓ He plays tennis.
疑問文で does を使ったら -s は付けない：✗ Does she likes…? → ✓ Does she like…?`,
    q: `She ___ to work by train. | goes | go | going
chọn: My parents ___ in Hanoi. | live | lives | living
chọn: ___ your husband speak English? | Does | Do | Is
chọn: Hana ___ like milk. | doesn't | don't | isn't
điền: He ___ (watch) TV every evening. | watches
điền: I ___ (not drink) coffee at night. | don't drink | do not drink
xếp: Where does your sister work?
nghe: She works in Tokyo. | She worked in Tokyo. | She walks in Tokyo.`,
  }),

  G("a1-questions", "a1", ["Yes/No and Wh- questions", "Câu hỏi Yes/No và câu hỏi có từ để hỏi", "Yes/No 疑問文と Wh- 疑問文"], {
    s: `Yes/No: Are you …? · Is she …? · Do you …? · Does he …? · Can you …?
Wh- + câu hỏi: What / Where / When / Who / Why / How + do/does/is/are + S …?
How much / How many / How old / How often …?
Trả lời ngắn: Yes, I do. / No, she isn't.`,
    vi: `Tiếng Việt thêm "không?" ở cuối câu; tiếng Anh phải đưa be / do / does / can lên đầu.
Câu hỏi có từ để hỏi: từ để hỏi đứng đầu, sau đó giống câu hỏi Yes/No: Where do you live?
What = cái gì, Where = ở đâu, When = khi nào, Who = ai, Why = tại sao, How = thế nào.`,
    ja: `be / do / does / can を主語の前に出して疑問文を作ります。
疑問詞は文頭、その後は Yes/No 疑問文と同じ語順：Where do you live?
答えは短く：Yes, I do. / No, she isn't.`,
    ex: `Are you tired? – Yes, I am. | Em mệt à? – Ừ, mệt. | 疲れた？– うん。
Do you like sushi? – No, I don't. | Bạn thích sushi không? – Không. | 寿司は好き？– ううん。
Where do you work? | Bạn làm việc ở đâu? | どこで働いていますか？
What time is it? | Mấy giờ rồi? | 何時ですか？
How old is your daughter? | Con gái bạn mấy tuổi? | 娘さんは何歳ですか？`,
    mvi: `Giữ thứ tự câu khẳng định: ✗ You are tired? → ✓ Are you tired?
Thiếu do/does: ✗ Where you live? → ✓ Where do you live?
Trả lời "Yes" rồi dùng sai trợ động từ: ✗ Do you…? – Yes, I am. → ✓ Yes, I do.`,
    mja: `「〜ですか」を語尾の上げ調子だけで済ませない：✗ You like sushi? → ✓ Do you like sushi?
Who が主語のときは do 不要：Who lives here?`,
    q: `___ do you live? – In Osaka. | Where | What | When
chọn: ___ is your birthday? – In May. | When | Where | Who
chọn: ___ you like coffee? | Do | Are | Does
chọn: Is she your sister? – Yes, she ___. | is | does | do
điền: ___ old is your son? | How
xếp: What time do you get up?
nghe: Where do you work? | Where do you walk? | When do you work?`,
  }),

  G("a1-can", "a1", ["can / can't", "can / can't (có thể / không thể)", "can / can't（できる／できない）"], {
    s: `S + can + V (gốc)
S + can't (cannot) + V
Can + S + V …? – Yes, … can. / No, … can't.
Xin phép, nhờ: Can I …? / Can you …?`,
    vi: `"can" dùng cho khả năng (I can swim), xin phép (Can I sit here?) và nhờ vả (Can you help me?).
Sau can luôn là động từ gốc, không thêm -s, không thêm to: She can swim.
Phát âm: can thường đọc nhẹ /kən/; can't đọc rõ /kænt/.`,
    ja: `能力（I can swim）、許可（Can I sit here?）、依頼（Can you help me?）に使います。
can の後ろは動詞の原形。-s も to も付けません：She can swim.
肯定の can は弱く /kən/、否定の can't は強く /kænt/ と発音されます。`,
    ex: `I can speak three languages. | Tôi nói được ba thứ tiếng. | 私は3か国語を話せます。
Hana can't swim yet. | Hana chưa biết bơi. | ハナはまだ泳げません。
Can you help me, please? | Anh giúp em được không? | 手伝ってくれる？
Can I open the window? | Tôi mở cửa sổ được không? | 窓を開けてもいいですか？
Can your husband cook? – Yes, he can. | Chồng bạn có biết nấu ăn không? – Có. | ご主人は料理できますか？– はい。`,
    mvi: `Thêm to hoặc -s: ✗ She can to swim. / ✗ She can swims. → ✓ She can swim.
Câu hỏi giữ thứ tự: ✗ You can help me? → ✓ Can you help me?`,
    mja: `can の後に to を入れない：✗ I can to drive. → ✓ I can drive.
can と can't の聞き分けは母音の強さで判断しましょう。`,
    q: `My son ___ ride a bike. | can | cans | can to
chọn: ___ I use your pen? | Can | Do | Am
chọn: She can ___ the piano. | play | plays | to play
chọn: Can you swim? – No, I ___. | can't | don't | am not
điền: I ___ (not / can) find my keys. | can't | cannot
xếp: Can you help me, please?
nghe: I can't swim. | I can swim. | I can't sing.`,
  }),

  G("a1-present-continuous", "a1", ["Present continuous", "Thì hiện tại tiếp diễn", "現在進行形"], {
    s: `S + am / is / are + V-ing
Phủ định: am not / isn't / aren't + V-ing
Câu hỏi: Am / Is / Are + S + V-ing …?
Dấu hiệu: now, right now, at the moment, Look!, Listen!
V-ing: make → making, sit → sitting, lie → lying`,
    vi: `Dùng cho việc đang xảy ra lúc nói: I'm cooking now. (Tôi đang nấu ăn.)
Cũng dùng cho kế hoạch gần đã sắp xếp: We're visiting Grandma on Sunday.
So sánh: I work in Tokyo (thói quen) / I'm working from home today (chỉ hôm nay).
Một số động từ chỉ trạng thái không dùng -ing: like, love, want, know, need.`,
    ja: `今まさにしていること：I'm cooking now.
予定（手配済みの近い未来）にも使います：We're visiting Grandma on Sunday.
like, love, want, know, need など状態を表す動詞は進行形にしません。`,
    ex: `I'm cooking dinner now. | Bây giờ tôi đang nấu bữa tối. | 今、晩ご飯を作っています。
Look! Hana is dancing. | Nhìn kìa! Hana đang nhảy. | 見て！ハナが踊ってる。
Kenji isn't working today. | Hôm nay Kenji không đi làm. | ケンジは今日仕事じゃない。
What are you doing? | Bạn đang làm gì vậy? | 何してるの？
It's raining outside. | Bên ngoài trời đang mưa. | 外は雨が降っています。`,
    mvi: `Thiếu be: ✗ I cooking. → ✓ I'm cooking.
Thiếu -ing: ✗ She is cook. → ✓ She is cooking.
Dùng -ing với động từ trạng thái: ✗ I'm wanting tea. → ✓ I want tea.`,
    mja: `be動詞を忘れない：✗ He playing. → ✓ He is playing.
「知っている」は I know（✗ I'm knowing）。`,
    q: `Be quiet! The baby ___. | is sleeping | sleeps | sleeping
chọn: What ___ you doing? | are | do | is
chọn: Listen! Someone ___ the door. | is knocking | knocks | knock
chọn: I ___ a cup of tea, please. | want | am wanting | wanting
điền: They ___ (play) in the garden now. | are playing | 're playing
điền: She ___ (not watch) TV at the moment. | isn't watching | is not watching
xếp: Hana is drawing a picture.
nghe: It's raining outside. | It rained outside. | It's raining inside.`,
  }),

  G("a1-prepositions-place", "a1", ["Prepositions of place", "Giới từ chỉ nơi chốn", "場所の前置詞"], {
    s: `in (trong) · on (trên, chạm mặt) · under (dưới)
next to (bên cạnh) · between A and B (giữa) · behind (phía sau) · in front of (phía trước)
near (gần) · opposite (đối diện)
at + điểm cụ thể: at home, at school, at the station`,
    vi: `in = bên trong một không gian (in the box, in Tokyo). on = trên bề mặt (on the table, on the wall). at = tại một điểm, một địa điểm (at the door, at work).
Lưu ý: at home, at work, at school không có "the".`,
    ja: `in は「中」（in the box, in Tokyo）、on は「接して上」（on the table, on the wall）、at は「地点」（at the door, at work）。
at home / at work / at school には the を付けません。`,
    ex: `The keys are on the table. | Chìa khóa ở trên bàn. | 鍵はテーブルの上にあります。
The cat is under the bed. | Con mèo ở dưới gầm giường. | 猫はベッドの下にいます。
There's a bakery next to the station. | Cạnh nhà ga có một tiệm bánh. | 駅の隣にパン屋があります。
Hana is sitting between Mom and Dad. | Hana ngồi giữa bố và mẹ. | ハナはママとパパの間に座っています。
I'm at home today. | Hôm nay tôi ở nhà. | 今日は家にいます。`,
    mvi: `Nhầm in/on: ✗ in the wall → ✓ on the wall (bức tranh trên tường)
Thêm the: ✗ at the home → ✓ at home
between đi với "and": ✗ between Mom with Dad → ✓ between Mom and Dad`,
    mja: `壁の絵は on the wall（壁の中ではない）。
「バスで」は on the bus、「車で」は in the car。`,
    q: `The picture is ___ the wall. | on | in | under
chọn: My phone is ___ my bag. | in | on | at
chọn: I'm ___ work now. | at | in | on
chọn: The shop is ___ the bank and the café. | between | next | opposite
điền: The dog is sleeping ___ the table. (dưới) | under
xếp: The keys are next to the phone.
nghe: The cat is under the bed. | The cat is on the bed. | The cat is under the bag.`,
  }),

  G("a1-time-prepositions", "a1", ["in / on / at for time", "in / on / at chỉ thời gian", "時を表す in / on / at"], {
    s: `at + giờ: at 7 o'clock, at noon, at night, at the weekend (Anh-Anh)
on + ngày: on Monday, on May 5th, on my birthday, on the weekend (Anh-Mỹ)
in + tháng / năm / mùa / buổi: in July, in 2025, in summer, in the morning
Không giới từ: today, tomorrow, every day, next week, last year`,
    vi: `Mẹo nhớ: at = điểm thời gian nhỏ (giờ), on = ngày, in = khoảng dài (tháng, năm, mùa, buổi).
in the morning / in the afternoon / in the evening, nhưng at night.
Không dùng giới từ trước next, last, this, every, today, tomorrow.`,
    ja: `at は時刻、on は日・曜日、in は月・年・季節・午前午後。
in the morning / in the evening だが at night。
next, last, this, every, today, tomorrow の前には前置詞を付けません。`,
    ex: `I get up at six o'clock. | Tôi dậy lúc sáu giờ. | 6時に起きます。
We go to the park on Sundays. | Chủ nhật chúng tôi đi công viên. | 日曜日は公園に行きます。
Hana's birthday is in October. | Sinh nhật Hana vào tháng Mười. | ハナの誕生日は10月です。
I study English in the evening. | Tôi học tiếng Anh vào buổi tối. | 夜に英語を勉強します。
See you next week! | Hẹn gặp tuần sau! | また来週！`,
    mvi: `✗ in Monday → ✓ on Monday
✗ on the night → ✓ at night
✗ in next week → ✓ next week`,
    mja: `曜日は on：✗ in Sunday → ✓ on Sunday
特定の日の朝は on：on Monday morning`,
    q: `The class starts ___ 9 a.m. | at | on | in
chọn: My birthday is ___ June. | in | on | at
chọn: I don't work ___ Saturdays. | on | in | at
chọn: She drinks milk ___ night. | at | in | on
điền: We met ___ 2019. | in
xếp: I go swimming on Friday mornings.
nghe: See you on Monday. | See you in May. | See you on Sunday.`,
  }),

  G("a1-was-were", "a1", ["was / were", "was / were (quá khứ của be)", "was / were（be動詞の過去形）"], {
    s: `I / he / she / it + was
you / we / they + were
Phủ định: wasn't / weren't
Câu hỏi: Was / Were + S …?
Dấu hiệu: yesterday, last night, last week, ago, in 2020`,
    vi: `Là dạng quá khứ của am / is / are: "đã là", "đã ở", "đã (như thế nào)".
I was tired yesterday. (Hôm qua tôi mệt.) We were in Hanoi last year. (Năm ngoái chúng tôi ở Hà Nội.)
Tiếng Việt không đổi động từ theo thời gian, tiếng Anh phải đổi.`,
    ja: `am / is / are の過去形。「〜だった」「〜にいた」。
I was tired yesterday. / We were in Hanoi last year.`,
    ex: `I was tired yesterday. | Hôm qua tôi mệt. | 昨日は疲れていました。
We were in Hanoi last summer. | Hè năm ngoái chúng tôi ở Hà Nội. | 去年の夏はハノイにいました。
The movie wasn't very good. | Bộ phim không hay lắm. | 映画はあまり良くなかった。
Were you at home last night? | Tối qua bạn có ở nhà không? | 昨夜は家にいましたか？
Hana was a tiny baby three years ago. | Ba năm trước Hana còn là em bé xíu. | 3年前、ハナは小さな赤ちゃんでした。`,
    mvi: `Dùng is/are cho quá khứ: ✗ Yesterday I am tired. → ✓ Yesterday I was tired.
Nhầm was/were: ✗ They was … → ✓ They were …`,
    mja: `you は単数でも were：✗ You was … → ✓ You were …`,
    q: `I ___ at the office yesterday. | was | were | am
chọn: They ___ very happy last night. | were | was | are
chọn: ___ you busy yesterday? | Were | Was | Did
chọn: The weather ___ nice last weekend. | wasn't | weren't | didn't
điền: We ___ (be) in Kyoto two days ago. | were
xếp: Where were you last night?
nghe: She was tired. | She is tired. | She was tiny.`,
  }),
];
