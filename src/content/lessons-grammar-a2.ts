/** Ngữ pháp A2 */
import { G } from "./lesson-make";

export const GRAMMAR_A2 = [
  G("a2-past-simple", "a2", ["Past simple (regular verbs)", "Thì quá khứ đơn (động từ có quy tắc)", "過去形（規則動詞）"], {
    s: `S + V-ed (worked, played, stopped, studied)
Phủ định: S + didn't + V (gốc)
Câu hỏi: Did + S + V …?
Dấu hiệu: yesterday, last week, two days ago, in 2020, when I was a child
Chính tả: live → lived, stop → stopped, study → studied`,
    vi: `Dùng cho việc đã xảy ra và đã kết thúc ở một thời điểm trong quá khứ.
Mọi ngôi đều giống nhau (I worked, she worked).
Khi có did / didn't, động từ trở về dạng gốc: Did you watch …? / I didn't watch …
Cách đọc -ed: /t/ sau p, k, s, ʃ, tʃ (walked); /ɪd/ sau t, d (wanted); /d/ còn lại (played).`,
    ja: `過去に終わった出来事に使います。主語による変化はありません。
did / didn't の後は原形：Did you watch …? / I didn't watch …
-ed の発音：/t/（walked）、/ɪd/（wanted）、/d/（played）。`,
    ex: `I watched a movie last night. | Tối qua tôi xem một bộ phim. | 昨夜映画を見ました。
We visited my parents in Vietnam last summer. | Hè năm ngoái chúng tôi về thăm bố mẹ ở Việt Nam. | 去年の夏、ベトナムの両親を訪ねました。
Hana didn't want to sleep. | Hana không chịu đi ngủ. | ハナは寝たがらなかった。
Did you call the doctor? | Bạn đã gọi bác sĩ chưa? | 医者に電話した？
She studied English for two hours. | Cô ấy học tiếng Anh hai tiếng. | 彼女は2時間英語を勉強しました。`,
    mvi: `Quên -ed: ✗ Yesterday I watch TV. → ✓ Yesterday I watched TV.
Giữ -ed sau did: ✗ Did you watched …? → ✓ Did you watch …?
Đọc thừa âm: walked đọc /wɔkt/, không phải "wo-ked".`,
    mja: `-ed を独立した音節で読まない：played /pleɪd/（✗ プレイエド）。
didn't の後は原形：✗ I didn't went. → ✓ I didn't go.`,
    q: `We ___ TV last night. | watched | watch | watching
chọn: ___ you call your mom yesterday? | Did | Do | Were
chọn: She didn't ___ the email. | open | opened | opens
điền: I ___ (study) for the test yesterday. | studied
điền: They ___ (stop) at a café. | stopped
xếp: Did you enjoy the party?
nghe: I walked to work. | I work to walk. | I worked at home.`,
  }),

  G("a2-irregular-verbs", "a2", ["Past simple (irregular verbs)", "Quá khứ đơn: động từ bất quy tắc", "過去形（不規則動詞）"], {
    s: `go → went · have → had · do → did · make → made · get → got
see → saw · eat → ate · drink → drank · buy → bought · take → took
come → came · give → gave · say → said · tell → told · know → knew
Phủ định và câu hỏi vẫn dùng did + V gốc: I didn't go. / Did you buy …?`,
    vi: `Nhiều động từ thường dùng nhất không thêm -ed mà đổi hẳn hình thức. Cách học hiệu quả: học theo nhóm âm (buy–bought, bring–brought, think–thought) và đặt câu về chính mình.
Chỉ câu khẳng định mới dùng dạng bất quy tắc; khi có did thì dùng dạng gốc.`,
    ja: `よく使う動詞ほど不規則に変化します。音のグループで覚えると効率的（buy–bought, bring–brought, think–thought）。
疑問文・否定文では did + 原形。`,
    ex: `I went to the supermarket yesterday. | Hôm qua tôi đi siêu thị. | 昨日スーパーに行きました。
Kenji bought a new bike for Hana. | Kenji mua xe đạp mới cho Hana. | ケンジはハナに新しい自転車を買った。
We ate pho for lunch. | Trưa nay chúng tôi ăn phở. | お昼にフォーを食べました。
Did you see the rainbow? | Bạn có thấy cầu vồng không? | 虹を見た？
She told me a funny story. | Cô ấy kể tôi nghe một chuyện vui. | 彼女は面白い話をしてくれた。`,
    mvi: `Thêm -ed cho động từ bất quy tắc: ✗ goed, buyed → ✓ went, bought
Dùng dạng quá khứ sau did: ✗ Did you went? → ✓ Did you go?`,
    mja: `bought /bɔt/ と brought /brɔt/ の聞き分けに注意。
read の過去形は綴りが同じで発音 /rɛd/。`,
    q: `Yesterday we ___ to the zoo. | went | goed | go
chọn: I ___ a new phone last week. | bought | buyed | buy
chọn: Did she ___ breakfast? | have | had | has
điền: He ___ (take) a lot of photos. | took
điền: We ___ (eat) sushi last night. | ate
điền: I ___ (see) Mai at the station. | saw
xếp: Where did you go last weekend?
nghe: She told me a story. | She told me a secret. | She sold me a story.`,
  }),

  G("a2-future", "a2", ["will and be going to", "Tương lai: will và be going to", "未来：will と be going to"], {
    s: `will + V: quyết định ngay lúc nói, dự đoán, hứa, đề nghị
be going to + V: kế hoạch đã định, dự đoán có dấu hiệu rõ
Phủ định: won't + V / am not going to + V
Rút gọn: I'll, you'll, she'll`,
    vi: `"will" dùng khi vừa quyết định: The phone's ringing. I'll get it. Hoặc hứa, đề nghị: I'll help you.
"going to" dùng cho kế hoạch đã có từ trước: We're going to visit Vietnam in August. Hoặc khi nhìn thấy dấu hiệu: Look at the clouds. It's going to rain.
Trong nhiều trường hợp cả hai đều đúng; người bản xứ nói "gonna" thay cho going to.`,
    ja: `will：その場で決めたこと、予想、約束、申し出（I'll get it. / I'll help you.）。
be going to：前から決めている予定、明らかな兆候がある予想（It's going to rain.）。
会話では going to を gonna と発音することがよくあります。`,
    ex: `The phone's ringing. I'll answer it. | Điện thoại reo kìa. Để tôi nghe. | 電話が鳴ってる。私が出るね。
We're going to visit Vietnam in August. | Tháng Tám chúng tôi sẽ về Việt Nam. | 8月にベトナムへ行く予定です。
Look at those clouds. It's going to rain. | Nhìn đám mây kìa. Trời sắp mưa. | あの雲を見て。雨が降りそう。
I think Hana will love this book. | Tôi nghĩ Hana sẽ thích cuốn sách này. | ハナはこの本を気に入ると思う。
I won't be late, I promise. | Anh hứa sẽ không về muộn. | 遅れないよ、約束する。`,
    mvi: `Thêm to sau will: ✗ I will to go. → ✓ I will go.
Quên be trong going to: ✗ I going to … → ✓ I'm going to …`,
    mja: `will の後に to を付けない。
「〜するつもり」（予定）は be going to の方が自然。`,
    q: `It's cold. I ___ close the window. | will | going to | will to
chọn: We ___ move to Osaka next year. We bought a house there. | are going to | will | going to
chọn: Look! That boy ___ fall! | is going to | will to | goes to
chọn: I ___ tell anyone. I promise. | won't | don't | am not
điền: She ___ (be going to) study medicine. | is going to | 's going to
xếp: What are you going to do this weekend?
nghe: I'll call you tomorrow. | I called you tomorrow. | I'll call you today.`,
  }),

  G("a2-comparatives", "a2", ["Comparatives and superlatives", "So sánh hơn và so sánh nhất", "比較級と最上級"], {
    s: `Tính từ ngắn: tall → taller (than) → the tallest
big → bigger → the biggest · happy → happier → the happiest
Tính từ dài: expensive → more expensive (than) → the most expensive
Bất quy tắc: good → better → the best · bad → worse → the worst · far → farther → the farthest
So sánh bằng: as + adj + as`,
    vi: `So sánh hơn dùng "than": Tokyo is bigger than Osaka.
So sánh nhất có "the": Mount Fuji is the highest mountain in Japan.
Tính từ 1 âm tiết thêm -er/-est; tính từ 3 âm tiết trở lên dùng more/most; tính từ 2 âm tiết tận cùng -y đổi thành -ier/-iest.`,
    ja: `比較級は than と一緒に：Tokyo is bigger than Osaka.
最上級は the を付ける：Mount Fuji is the highest mountain in Japan.
短い形容詞は -er/-est、長い形容詞は more/most。`,
    ex: `Kenji is taller than me. | Kenji cao hơn tôi. | ケンジは私より背が高い。
This bag is more expensive than that one. | Cái túi này đắt hơn cái kia. | このかばんはあれより高い。
Summer in Hanoi is hotter than in Tokyo. | Mùa hè ở Hà Nội nóng hơn ở Tokyo. | ハノイの夏は東京より暑い。
This is the best ramen in town. | Đây là món ramen ngon nhất phố. | ここが町で一番おいしいラーメンです。
Hana is as tall as her friend. | Hana cao bằng bạn của bé. | ハナは友達と同じくらいの背です。`,
    mvi: `Dùng cả more và -er: ✗ more bigger → ✓ bigger
Quên "the" ở so sánh nhất: ✗ She is best student. → ✓ She is the best student.
✗ gooder → ✓ better`,
    mja: `than の後の代名詞は会話では me / him が自然：taller than me。
✗ more easy → ✓ easier`,
    q: `An elephant is ___ than a dog. | bigger | more big | biggest
chọn: This is ___ day of my life! | the happiest | happier | the most happy
chọn: Your English is ___ than mine. | better | gooder | more good
chọn: Gold is ___ than silver. | more expensive | expensiver | most expensive
điền: Today is ___ (hot) than yesterday. | hotter
điền: She is the ___ (smart) girl in the class. | smartest
xếp: Tokyo is bigger than Osaka.
nghe: This is the best ramen in town. | This is the best room in town. | This is better ramen.`,
  }),

  G("a2-quantifiers", "a2", ["some / any / much / many / a lot of", "some / any / much / many / a lot of", "some / any / much / many / a lot of"], {
    s: `Đếm được (eggs, apples): many · a few · How many …?
Không đếm được (milk, water, money, time): much · a little · How much …?
Cả hai: some (câu khẳng định, lời mời) · any (câu phủ định, câu hỏi) · a lot of / lots of`,
    vi: `Danh từ không đếm được không có số nhiều và không đi với a/an: water, rice, information, advice, furniture.
"much" và "many" chủ yếu dùng trong câu hỏi và phủ định; câu khẳng định thường dùng "a lot of".
Mời hoặc nhờ thì dùng some cả trong câu hỏi: Would you like some tea?`,
    ja: `数えられない名詞（water, rice, information, advice など）は複数形にならず、a/an も付きません。
much / many は主に疑問文・否定文。肯定文では a lot of が自然。
勧めるときは疑問文でも some：Would you like some tea?`,
    ex: `We need some eggs and some milk. | Chúng ta cần ít trứng và ít sữa. | 卵と牛乳が少し必要です。
There isn't any bread left. | Không còn tí bánh mì nào. | パンがもう残っていない。
How many children do you have? | Bạn có mấy con? | お子さんは何人ですか？
I don't have much time today. | Hôm nay tôi không có nhiều thời gian. | 今日はあまり時間がありません。
Would you like some coffee? | Bạn uống chút cà phê nhé? | コーヒーはいかがですか？`,
    mvi: `Dùng many với danh từ không đếm được: ✗ many money → ✓ much money / a lot of money
Thêm s cho danh từ không đếm được: ✗ informations, advices → ✓ information, advice`,
    mja: `✗ a advice → ✓ some advice / a piece of advice
✗ How much people …? → ✓ How many people …?`,
    q: `How ___ water do you drink? | much | many | a few
chọn: I have ___ friends in Osaka. | a few | a little | much
chọn: Are there ___ apples? | any | some | much
chọn: Would you like ___ cake? | some | any | many
chọn: She gave me some good ___. | advice | advices | an advice
điền: How ___ people are coming? | many
xếp: There isn't any milk in the fridge.
nghe: How many eggs do we need? | How much eggs do we need? | How many legs do we need?`,
  }),

  G("a2-frequency", "a2", ["Adverbs of frequency", "Trạng từ chỉ tần suất", "頻度の副詞"], {
    s: `always (100%) · usually · often · sometimes · rarely · never (0%)
Vị trí: trước động từ thường (I often cook.) · sau be (She is always late.)
How often …? – once a week, twice a month, every day`,
    vi: `Trạng từ tần suất đứng TRƯỚC động từ thường nhưng SAU động từ be.
sometimes có thể đứng đầu câu: Sometimes we eat out.
"never" đã mang nghĩa phủ định, không dùng thêm not.`,
    ja: `頻度の副詞は一般動詞の前、be動詞の後ろ。
sometimes は文頭にも置けます。never は否定なので not と一緒に使いません。`,
    ex: `I always drink coffee in the morning. | Sáng nào tôi cũng uống cà phê. | 朝はいつもコーヒーを飲みます。
Kenji is usually home by seven. | Kenji thường về nhà trước bảy giờ. | ケンジはたいてい7時までに帰宅します。
We sometimes eat out on Fridays. | Thỉnh thoảng thứ Sáu chúng tôi ăn ngoài. | 金曜日はときどき外食します。
Hana never sleeps in the afternoon. | Hana không bao giờ ngủ trưa. | ハナは昼寝を全然しません。
How often do you go to the gym? – Twice a week. | Bạn đi tập bao lâu một lần? – Tuần hai lần. | ジムにはどのくらい行く？– 週2回。`,
    mvi: `Sai vị trí: ✗ I go always to work by bus. → ✓ I always go to work by bus.
✗ She always is late. → ✓ She is always late.
✗ I don't never … → ✓ I never …`,
    mja: `位置に注意：✗ I go often to the park. → ✓ I often go to the park.`,
    q: `I ___ breakfast. | always eat | eat always | always eats
chọn: She is ___ tired after work. | often | often is | is often
chọn: How ___ do you clean the house? | often | many | much
chọn: He ___ smokes. He hates it. | never | always | often
điền: I go to the dentist ___ a year. (hai lần) | twice
xếp: We sometimes eat out on Fridays.
nghe: I usually walk to work. | I usually work at home. | I rarely walk to work.`,
  }),

  G("a2-obligation", "a2", ["have to / must / should", "have to / must / should (phải, nên)", "have to / must / should（〜しなければ／〜すべき）"], {
    s: `have to / has to + V: phải (do quy định, hoàn cảnh)
must + V: phải (người nói thấy cần thiết; biển báo, luật)
should + V: nên (lời khuyên)
don't have to: không cần · mustn't: cấm · shouldn't: không nên`,
    vi: `have to và must gần nghĩa nhau, nhưng nghĩa PHỦ ĐỊNH khác hẳn:
You don't have to come. = Bạn không cần đến (đến cũng được).
You mustn't come. = Bạn không được đến.
"should" nhẹ hơn, là lời khuyên: You should see a doctor.
Quá khứ của have to và must là had to.`,
    ja: `have to と must は似ていますが否定で意味が大きく変わります：
don't have to ＝「〜しなくてよい」、mustn't ＝「〜してはいけない」。
should は助言：You should see a doctor.
過去形は had to。`,
    ex: `I have to work on Saturday. | Thứ Bảy tôi phải đi làm. | 土曜日は仕事しなければなりません。
You must wear a seat belt. | Bạn phải thắt dây an toàn. | シートベルトを着用しなければなりません。
You don't have to bring anything. | Bạn không cần mang gì cả. | 何も持ってこなくていいですよ。
You mustn't touch the stove, Hana! | Hana, không được chạm vào bếp! | ハナ、コンロに触っちゃだめ！
You should drink more water. | Bạn nên uống nhiều nước hơn. | もっと水を飲んだ方がいいよ。`,
    mvi: `Thêm to sau must/should: ✗ You must to go. → ✓ You must go.
Quên -s: ✗ She have to … → ✓ She has to …
Hiểu nhầm don't have to là "không được".`,
    mja: `mustn't は「禁止」、don't have to は「不要」。混同しないように。
✗ You should to rest. → ✓ You should rest.`,
    q: `It's a rule. You ___ smoke here. | mustn't | don't have to | should
chọn: Tomorrow is a holiday. I ___ get up early. | don't have to | mustn't | must
chọn: You look tired. You ___ go to bed early. | should | mustn't | have
chọn: She ___ wear a uniform at work. | has to | have to | must to
điền: Yesterday I ___ (have to) stay late at the office. | had to
xếp: You should drink more water.
nghe: You don't have to come. | You mustn't come. | You have to come.`,
  }),

  G("a2-present-perfect", "a2", ["Present perfect: basics", "Thì hiện tại hoàn thành: cơ bản", "現在完了形：基本"], {
    s: `S + have / has + V3 (past participle)
Phủ định: haven't / hasn't + V3
Câu hỏi: Have / Has + S + V3 …?
ever / never · already / yet / just
V3: go → gone/been, eat → eaten, see → seen, do → done, write → written`,
    vi: `Dùng khi nói về trải nghiệm (không nói lúc nào): Have you ever been to Japan?
Việc vừa xong, ảnh hưởng tới bây giờ: I've just finished dinner. / I've lost my keys. (bây giờ vẫn chưa tìm thấy)
already (rồi) trong câu khẳng định, yet (chưa) trong câu phủ định và câu hỏi.
been to = đã từng đến (và đã về); gone to = đã đi đến (và còn ở đó).`,
    ja: `経験（Have you ever been to Japan?）、完了・結果（I've just finished. / I've lost my keys.）に使います。
具体的な過去の時（yesterday など）とは一緒に使いません。
been to は「行ったことがある」、gone to は「行ってしまった（今はいない）」。`,
    ex: `Have you ever eaten natto? | Bạn đã bao giờ ăn natto chưa? | 納豆を食べたことある？
I've never been to Hokkaido. | Tôi chưa bao giờ đến Hokkaido. | 北海道には行ったことがありません。
Hana has just fallen asleep. | Hana vừa mới ngủ. | ハナはちょうど寝たところです。
I've already done the dishes. | Tôi rửa bát xong rồi. | 皿洗いはもう済ませたよ。
Has Kenji come home yet? | Kenji đã về chưa? | ケンジはもう帰ってきた？`,
    mvi: `Dùng V2 thay V3: ✗ I have went. → ✓ I have gone / been.
Đi kèm thời điểm cụ thể: ✗ I have seen him yesterday. → ✓ I saw him yesterday.`,
    mja: `「〜したことがある」は have + 過去分詞：I have visited Kyoto.
yesterday, last week などとは過去形を使う。`,
    q: `Have you ever ___ to Vietnam? | been | went | go
chọn: I ___ my homework already. | have done | did | have did
chọn: She hasn't called me ___. | yet | already | just
chọn: I ___ him last week. | saw | have seen | have saw
điền: We have ___ (eat) here before. | eaten
điền: Kenji ___ (just / arrive). | has just arrived | 's just arrived
xếp: Have you finished your lunch yet?
nghe: I've lost my keys. | I lost my keys. | I've lost my kids.`,
  }),

  G("a2-to-ing", "a2", ["to + V and V-ing", "Động từ + to V hay V-ing", "to 不定詞と動名詞"], {
    s: `+ to V: want, need, would like, hope, decide, plan, learn, forget, promise
+ V-ing: enjoy, like, love, hate, finish, stop, mind, practice, keep, go (shopping)
Sau giới từ luôn là V-ing: good at cooking, interested in learning, before eating`,
    vi: `Không có quy tắc tuyệt đối, cần học theo từng động từ. Mẹo: to V thường hướng về tương lai (want to, plan to, hope to); V-ing thường nói về hoạt động nói chung (enjoy cooking).
like / love / hate đi được với cả hai: I like swimming = I like to swim.
stop + V-ing (ngừng làm) khác stop + to V (dừng lại để làm).`,
    ja: `動詞ごとに決まっています。to 不定詞は「これから」（want to, plan to）、動名詞は「活動そのもの」（enjoy cooking）の傾向があります。
前置詞の後は必ず -ing：good at cooking。
stop smoking（タバコをやめる）と stop to smoke（タバコを吸うために立ち止まる）は意味が違います。`,
    ex: `I want to learn English. | Tôi muốn học tiếng Anh. | 英語を学びたい。
Hana enjoys drawing pictures. | Hana thích vẽ tranh. | ハナは絵を描くのが好きです。
We decided to buy a new car. | Chúng tôi quyết định mua xe mới. | 新しい車を買うことにしました。
Have you finished cleaning? | Bạn dọn xong chưa? | 掃除は終わった？
Kenji is good at cooking. | Kenji nấu ăn giỏi. | ケンジは料理が得意です。`,
    mvi: `✗ I enjoy to cook. → ✓ I enjoy cooking.
✗ I want going. → ✓ I want to go.
Sau giới từ dùng V gốc: ✗ interested in learn → ✓ interested in learning`,
    mja: `✗ I'm looking forward to see you. → ✓ … to seeing you.（to は前置詞）`,
    q: `I enjoy ___ to music. | listening | to listen | listen
chọn: We plan ___ Kyoto next spring. | to visit | visiting | visit
chọn: She is good at ___. | dancing | dance | to dance
chọn: Would you like ___ some tea? | to have | having | have
điền: Please stop ___ (talk). The baby is sleeping. | talking
điền: I forgot ___ (buy) milk. | to buy
xếp: Hana loves playing in the park.
nghe: I want to learn English. | I want to earn money. | I went to learn English.`,
  }),

  G("a2-conjunctions", "a2", ["and / but / because / so", "Liên từ: and / but / because / so", "接続詞：and / but / because / so"], {
    s: `and: và (thêm ý)
but: nhưng (ý trái ngược)
or: hoặc
because + lý do: vì
so + kết quả: nên`,
    vi: `Nối hai câu ngắn để nói tự nhiên hơn.
Tiếng Việt hay dùng cặp "vì… nên…", nhưng tiếng Anh chỉ dùng MỘT từ: because HOẶC so.
✓ I was tired, so I went to bed. / ✓ I went to bed because I was tired.`,
    ja: `短い文をつないで自然に話せます。
日本語の「〜だから…」は because か so のどちらか一方だけを使います：
✓ I was tired, so I went to bed. / ✓ I went to bed because I was tired.`,
    ex: `I like coffee, but Kenji likes tea. | Tôi thích cà phê nhưng Kenji thích trà. | 私はコーヒーが好きだけど、ケンジはお茶が好き。
It was raining, so we stayed home. | Trời mưa nên chúng tôi ở nhà. | 雨だったので家にいました。
Hana is happy because it's her birthday. | Hana vui vì hôm nay là sinh nhật bé. | 誕生日なのでハナはうれしそう。
Do you want rice or noodles? | Bạn muốn ăn cơm hay mì? | ご飯がいい？それとも麺？
I'm tired and hungry. | Tôi vừa mệt vừa đói. | 疲れたしお腹もすいた。`,
    mvi: `Dùng cả hai: ✗ Because it rained, so we stayed home. → ✓ Because it rained, we stayed home.
Nhầm so và because: so đứng trước KẾT QUẢ, because đứng trước NGUYÊN NHÂN.`,
    mja: `because 節だけを1文にしない（書き言葉）：✗ Because I was busy. → ✓ I didn't call because I was busy.`,
    q: `I was hungry, ___ I made a sandwich. | so | because | but
chọn: She stayed home ___ she was sick. | because | so | and
chọn: I like dogs, ___ I don't like cats. | but | so | because
chọn: Would you like tea ___ coffee? | or | but | so
điền: It was late, ___ we took a taxi. | so
xếp: We stayed home because it was raining.
nghe: It was raining, so we stayed home. | It was raining, but we went out. | It was snowing, so we stayed home.`,
  }),
];
