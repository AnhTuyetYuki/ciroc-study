/** Ngữ pháp B2–C1 (cho bố). Bài "b2-inversion" nằm trong lessons-sample.ts. */
import { G } from "./lesson-make";

export const GRAMMAR_B2C1 = [
  G("b2-third-mixed-conditionals", "b2", ["Third and mixed conditionals", "Câu điều kiện loại 3 và hỗn hợp", "仮定法過去完了と混合条件文"], {
    s: `Loại 3 (trái với quá khứ): If + had + V3, would have + V3
If we had left earlier, we would have caught the train.
Hỗn hợp (quá khứ → hiện tại): If + had + V3, would + V
If I had studied medicine, I would be a doctor now.
Hỗn hợp (hiện tại → quá khứ): If + quá khứ đơn, would have + V3
If I weren't so shy, I would have spoken to her.
Đảo ngữ trang trọng: Had I known, I would have …`,
    vi: `Loại 3 dùng để tiếc nuối hoặc nói về điều đã không xảy ra trong quá khứ.
Câu hỗn hợp nối một điều kiện ở thời điểm này với kết quả ở thời điểm khác.
Khi nói nhanh: would have → "would've" /ˈwʊdəv/, nghe gần như "wouda".
Có thể thay would bằng could / might: we might have won.`,
    ja: `第3条件文は過去の事実に反する仮定（後悔・振り返り）。
混合条件文は「過去の条件 → 今の結果」「今の性質 → 過去の結果」をつなぎます。
会話では would have を would've と弱く発音します。`,
    ex: `If we had left earlier, we would have caught the train. | Nếu đi sớm hơn thì chúng ta đã kịp tàu. | もっと早く出ていれば電車に間に合ったのに。
If I had known you were coming, I would have cooked more. | Biết bạn đến thì tôi đã nấu thêm rồi. | 来ると知っていたら、もっと料理を作ったのに。
If I had taken that job, I would be living in London now. | Nếu hồi đó nhận việc ấy thì giờ tôi đang sống ở London. | あの仕事を受けていたら、今ごろロンドンに住んでいるだろう。
If she weren't so careful, she would have made a mistake. | Nếu cô ấy không cẩn thận như vậy thì đã mắc lỗi rồi. | 彼女があれほど慎重でなければ、ミスをしていただろう。
Had I known about the traffic, I would have taken the subway. | Giá mà biết tắc đường thì tôi đã đi tàu điện ngầm. | 渋滞を知っていたら地下鉄で行ったのに。`,
    mvi: `✗ If I would have known … → ✓ If I had known …
Thiếu have: ✗ I would went … → ✓ I would have gone …`,
    mja: `if 節に would を入れない：✗ If I would have known → ✓ If I had known
過去分詞を正しく：would have gone（✗ would have went）。`,
    q: `If I had seen you, I ___ hello. | would have said | would say | had said
chọn: If she ___ harder, she would have passed. | had studied | studied | would have studied
chọn: If I had saved more money, I ___ a house now. | would own | would have owned | owned
chọn: ___ I known, I would have called you. | Had | If | Would
điền: We would have won if we ___ (play) better. | had played
xếp: If we had left earlier, we would have caught the train.
nghe: I would've helped you. | I would help you. | I would've held you.`,
  }),

  G("b2-causative", "b2", ["Causative: have / get something done", "Thể nhờ bảo: have / get something done", "使役：have / get + 物 + 過去分詞"], {
    s: `have + vật + V3: nhờ / thuê người khác làm
get + vật + V3: tương tự, thân mật hơn
I had my hair cut. · We're getting the car repaired.
have + người + V (gốc): bảo ai làm gì · get + người + to V
Cũng dùng cho việc không mong muốn: She had her bag stolen.`,
    vi: `Dùng khi việc được làm cho mình bởi người khác (thợ, dịch vụ). Tiếng Việt: "Tôi đi cắt tóc" → I had my hair cut (không phải I cut my hair, nghĩa là tự cắt).
Chia thì ở động từ have/get: I'm having the kitchen painted next week.`,
    ja: `業者などに「〜してもらう」ときに使います。I cut my hair は「自分で切った」、I had my hair cut は「切ってもらった」。
時制は have / get の部分で表します。被害の「〜される」にも使います：She had her bag stolen.`,
    ex: `I had my hair cut yesterday. | Hôm qua tôi đi cắt tóc. | 昨日髪を切ってもらいました。
We need to get the air conditioner fixed. | Chúng ta cần gọi người sửa điều hòa. | エアコンを修理してもらわないと。
Kenji is having his eyes tested tomorrow. | Mai Kenji đi kiểm tra mắt. | ケンジは明日目の検査を受けます。
She had her bag stolen on the train. | Cô ấy bị lấy mất túi trên tàu. | 彼女は電車でかばんを盗まれた。
I'll have the report sent to you by Friday. | Tôi sẽ cho gửi báo cáo cho anh trước thứ Sáu. | 金曜までにレポートをお送りするよう手配します。`,
    mvi: `✗ I cut my hair at the salon. → ✓ I had my hair cut at the salon.
Sai trật tự: ✗ I had cut my hair. (nghĩa khác: tôi đã tự cắt) → ✓ I had my hair cut.`,
    mja: `語順に注意：have + 目的語 + 過去分詞。✗ I had cut my hair → ✓ I had my hair cut.`,
    q: `I ___ my car washed every month. | have | make | am
chọn: We had the house ___ last year. | painted | paint | painting
chọn: She's getting her nails ___ tomorrow. | done | do | did
chọn: He had his phone ___ at the concert. | stolen | stole | steal
điền: I need to get my watch ___ (repair). | repaired
xếp: I had my hair cut yesterday.
nghe: We had the kitchen painted. | We painted the kitchen. | We had the kitchen planted.`,
  }),

  G("b2-wish", "b2", ["wish / if only", "wish / if only (ước gì)", "wish / if only（〜ならいいのに）"], {
    s: `Ước cho hiện tại: wish + quá khứ đơn → I wish I had more time.
Ước cho quá khứ: wish + had + V3 → I wish I had studied harder.
Phàn nàn, muốn người khác thay đổi: wish + would + V → I wish you would stop.
if only = wish nhưng mạnh hơn: If only I knew!
would rather + S + quá khứ đơn: I'd rather you didn't smoke here.`,
    vi: `Giống câu điều kiện: lùi một thì để chỉ điều không có thật.
I wish I spoke Japanese fluently. (bây giờ chưa nói giỏi)
I wish I hadn't said that. (đã lỡ nói rồi, tiếc)
"wish … would" dùng khi khó chịu với hành động của người khác, không dùng với chính mình: ✗ I wish I would …`,
    ja: `仮定法と同じく時制を一つ過去へ：I wish I spoke Japanese fluently.（今は話せない）／I wish I hadn't said that.（言ってしまった）
wish … would は他人の行動への不満：I wish it would stop raining. 自分には使いません。`,
    ex: `I wish I had more time with my kids. | Ước gì tôi có nhiều thời gian bên con hơn. | 子どもともっと過ごせたらいいのに。
I wish I had learned English earlier. | Giá mà tôi học tiếng Anh sớm hơn. | もっと早く英語を勉強していればよかった。
I wish it would stop raining. | Ước gì trời tạnh mưa. | 雨がやんでくれたらなあ。
If only we lived closer to my parents! | Giá mà chúng tôi sống gần bố mẹ hơn! | 両親の近くに住んでいたらなあ！
I'd rather you didn't tell anyone. | Tôi mong bạn đừng kể với ai. | 誰にも言わないでほしいな。`,
    mvi: `Dùng hiện tại: ✗ I wish I have a car. → ✓ I wish I had a car.
✗ I wish I would be taller. → ✓ I wish I were taller.`,
    mja: `✗ I wish I can … → ✓ I wish I could …
過去の後悔は had + 過去分詞：I wish I had gone.`,
    q: `I wish I ___ how to swim. | knew | know | will know
chọn: I wish I ___ that cake. Now I feel sick. | hadn't eaten | didn't eat | wouldn't eat
chọn: I wish you ___ leaving your socks on the floor! | would stop | stopped | had stopped
chọn: If only I ___ a bit taller! | were | am | would be
điền: I wish I ___ (can) speak Korean. | could
xếp: I wish I had more free time.
nghe: I wish I had studied harder. | I wish I studied harder. | I wish I had started harder.`,
  }),

  G("b2-modal-perfect", "b2", ["must have / should have / could have done", "Động từ khuyết thiếu + have V3", "助動詞 + have + 過去分詞"], {
    s: `must have + V3: chắc chắn đã (suy luận về quá khứ)
can't / couldn't have + V3: chắc chắn đã không
might / may / could have + V3: có lẽ đã
should have + V3: lẽ ra nên (nhưng đã không)
shouldn't have + V3: lẽ ra không nên (nhưng đã làm)
could have + V3: lẽ ra đã có thể`,
    vi: `Cấu trúc này giúp nói về quá khứ một cách tinh tế: đoán, trách, tiếc.
The ground is wet. It must have rained. (chắc đã mưa)
You should have told me. (lẽ ra anh nên nói với em)
Khi nói: should've /ˈʃʊdəv/, could've, must've. Không viết "should of".`,
    ja: `過去についての推量・後悔・非難を表します。
It must have rained.（雨が降ったに違いない）／You should have told me.（言ってくれればよかったのに）
発音は should've, could've, must've（書くときに should of としない）。`,
    ex: `The streets are wet. It must have rained last night. | Đường ướt. Chắc tối qua trời mưa. | 道がぬれている。昨夜雨が降ったに違いない。
She can't have forgotten. I reminded her twice. | Cô ấy không thể quên được. Tôi nhắc hai lần rồi. | 彼女が忘れたはずはない。2回も言ったから。
I should have brought an umbrella. | Lẽ ra tôi nên mang ô. | 傘を持ってくればよかった。
You shouldn't have bought such an expensive gift. | Bạn không nên mua quà đắt thế. | そんな高いプレゼントを買わなくてよかったのに。
We could have taken a taxi, but we walked. | Chúng tôi có thể đi taxi nhưng lại đi bộ. | タクシーに乗れたけど、歩いた。`,
    mvi: `✗ must have went → ✓ must have gone
Nhầm nghĩa: should have = lẽ ra nên (nhưng không làm), không phải "phải làm".`,
    mja: `✗ He must had left. → ✓ He must have left.
「〜したはずがない」は can't have（mustn't have ではない）。`,
    q: `He isn't answering. He ___ asleep. | must have fallen | must fall | should have fallen
chọn: I failed the test. I ___ more. | should have studied | must have studied | can't have studied
chọn: She ___ the email. She was on holiday. | can't have read | must have read | should have read
chọn: You ___ me! I would have helped. | could have asked | must have asked | can't have asked
điền: I'm so full. I ___ (shouldn't / eat) so much. | shouldn't have eaten
xếp: You should have told me earlier.
nghe: It must have rained. | It must have rain. | It might have rained.`,
  }),

  G("c1-participle-clauses", "c1", ["Participle clauses", "Mệnh đề phân từ", "分詞構文"], {
    s: `V-ing (chủ động, cùng lúc): Walking home, I saw an old friend.
Having + V3 (xảy ra trước): Having finished the report, she went home.
V3 (bị động): Built in 1400, the temple is a national treasure.
Rút gọn mệnh đề quan hệ: The man sitting next to me … / The car parked outside …
Chủ ngữ hai vế phải giống nhau.`,
    vi: `Dùng trong văn viết và cách nói trang trọng để câu gọn hơn, thay cho when, because, after, which…
Walking home (= While I was walking home), I saw …
Lỗi thường gặp nhất là "phân từ treo": chủ ngữ của vế chính không phải người làm hành động.
✗ Walking into the room, the lights turned on. (đèn đi vào phòng?) → ✓ Walking into the room, I turned on the lights.`,
    ja: `接続詞＋主語＋動詞を分詞で短くまとめる、主に書き言葉の表現です。
完了を強調するなら Having + 過去分詞、受け身なら過去分詞から始めます。
分詞の意味上の主語と主節の主語が一致しないと誤り（懸垂分詞）。`,
    ex: `Walking along the river, we saw a family of ducks. | Đang đi dạo dọc bờ sông, chúng tôi thấy một gia đình vịt. | 川沿いを歩いていると、カモの親子を見かけた。
Having finished dinner, the kids went to bed. | Ăn tối xong, bọn trẻ đi ngủ. | 夕食を済ませて、子どもたちは寝た。
Built in the 1400s, the temple attracts many visitors. | Được xây từ thế kỷ 15, ngôi chùa thu hút nhiều du khách. | 15世紀に建てられたその寺には多くの人が訪れる。
Not knowing what to say, I just smiled. | Không biết nói gì, tôi chỉ mỉm cười. | 何と言えばいいか分からず、ただ微笑んだ。
The woman sitting next to me was a famous writer. | Người phụ nữ ngồi cạnh tôi là một nhà văn nổi tiếng. | 隣に座っていた女性は有名な作家だった。`,
    mvi: `Phân từ treo: ✗ Looking out the window, the mountains were beautiful. → ✓ Looking out the window, I saw beautiful mountains.
Nhầm V-ing và V3: ✗ Writing in 1990, the book … → ✓ Written in 1990, the book …`,
    mja: `懸垂分詞に注意：✗ Arriving at the station, the train had left. → ✓ Arriving at the station, I found the train had left.`,
    q: `___ the news, she started to cry. | Hearing | Heard | To hear
chọn: ___ in 1889, the tower is very famous. | Built | Building | Having building
chọn: ___ my homework, I went out to play. | Having finished | Finished | Finish
chọn: The boy ___ in the corner is my nephew. | standing | stood | stands
chọn: ___ what to do, he called his father. | Not knowing | Knowing not | Not known
xếp: Having finished dinner, we went for a walk.
nghe: Not knowing what to say, I smiled. | Knowing what to say, I smiled. | Not knowing what to do, I smiled.`,
  }),

  G("c1-cleft-sentences", "c1", ["Cleft sentences for emphasis", "Câu chẻ để nhấn mạnh", "強調構文（分裂文）"], {
    s: `It is / was + phần nhấn mạnh + that / who …
It was Kenji who found the keys. (chính Kenji)
What + S + V + is / was …
What I need is a long holiday.
All I want is … · The thing that … is … · The reason why … is …`,
    vi: `Câu chẻ giúp nhấn mạnh một phần thông tin, giống "chính… mới…", "điều tôi cần là…".
Trong nói, đây là cách tự nhiên để sửa hiểu lầm: It wasn't me who broke it — it was the cat!
What-cleft rất hay dùng khi nói chuyện, thuyết trình: What we need to do is focus on quality.`,
    ja: `一部の情報を強調する表現。「〜したのは…だ」。
誤解を正すときに自然：It wasn't me who broke it – it was the cat!
What で始まる形はプレゼンや会話で頻出：What we need to do is focus on quality.`,
    ex: `It was Hana who drew this picture. | Chính Hana đã vẽ bức tranh này. | この絵を描いたのはハナです。
It wasn't the price that worried me, it was the quality. | Điều làm tôi lo không phải giá mà là chất lượng. | 心配だったのは値段ではなく品質だった。
What I really need is a good night's sleep. | Điều tôi thực sự cần là một giấc ngủ ngon. | 本当に必要なのはぐっすり眠ることだ。
All I want for my birthday is a quiet dinner. | Sinh nhật tôi chỉ muốn một bữa tối yên tĩnh. | 誕生日に欲しいのは静かなディナーだけ。
The reason why I called is to invite you to the party. | Lý do tôi gọi là để mời bạn dự tiệc. | 電話したのはパーティーに誘うためです。`,
    mvi: `Thiếu "that/who": ✗ It was Kenji found it. → ✓ It was Kenji who found it.
What-cleft: ✗ What I need it is … → ✓ What I need is …`,
    mja: `It is … that の間に強調したい語句だけを入れる。
What I want is … の is を忘れない。`,
    q: `It was my wife ___ suggested this restaurant. | who | which | what
chọn: ___ I need right now is a cup of coffee. | What | That | It
chọn: It ___ in Kyoto that we first met. | was | is being | were
chọn: ___ I want is some peace and quiet. | All | Everything what | That
điền: It was the noise ___ kept me awake, not the heat. | that
xếp: What I really need is a holiday.
nghe: It was Hana who drew this. | It was Hana who threw this. | It was Hana's drawing.`,
  }),

  G("c1-discourse-markers", "c1", ["Linking ideas: discourse markers", "Từ nối ý trong văn nói và viết", "談話標識（つなぎの表現）"], {
    s: `Thêm ý: moreover, furthermore, in addition, what's more
Đối lập: however, nevertheless, on the other hand, whereas, although, despite + N/V-ing
Kết quả: therefore, as a result, consequently
Nhượng bộ trong nói: admittedly, mind you, having said that
Tóm lại: overall, all in all, to sum up`,
    vi: `Những từ này giúp người nghe theo kịp mạch ý và làm bài viết, email, bài nói chuyên nghiệp hơn.
Lưu ý ngữ pháp: however đứng đầu câu (sau dấu chấm), có dấu phẩy theo sau. although + mệnh đề; despite + danh từ hoặc V-ing.
✓ Although it was raining, we went out. / ✓ Despite the rain, we went out.
Trong hội thoại, người bản xứ hay dùng: "Having said that, …", "Mind you, …", "To be fair, …".`,
    ja: `論理の流れを示し、メールやプレゼンを分かりやすくします。
however は文頭でコンマを伴う。although の後は節、despite の後は名詞・動名詞。
会話では Having said that, … / To be fair, … などがよく使われます。`,
    ex: `The plan is ambitious. However, I think it's achievable. | Kế hoạch đầy tham vọng. Tuy vậy, tôi nghĩ có thể làm được. | 計画は野心的だ。しかし、達成可能だと思う。
Despite the heavy traffic, we arrived on time. | Dù tắc đường nặng, chúng tôi vẫn đến kịp. | ひどい渋滞にもかかわらず、時間通りに着いた。
The project is over budget. As a result, we need to cut costs. | Dự án vượt ngân sách. Vì vậy, chúng ta cần cắt giảm chi phí. | プロジェクトは予算超過だ。その結果、コスト削減が必要だ。
I love living in Tokyo. Having said that, I miss the food in Hanoi. | Tôi thích sống ở Tokyo. Dù vậy, tôi nhớ đồ ăn Hà Nội. | 東京暮らしは好き。とはいえ、ハノイの料理が恋しい。
Overall, it was a very successful year. | Nhìn chung, đó là một năm rất thành công. | 全体として、とても成功した一年だった。`,
    mvi: `✗ Despite it was raining … → ✓ Although it was raining … / Despite the rain …
Dùng however như but giữa câu không có dấu chấm phẩy: ✗ It's good however expensive. → ✓ It's good. However, it's expensive.`,
    mja: `✗ Although …, but … → but は不要。
however は接続詞ではないので文と文をつなげない（ピリオドかセミコロン）。`,
    q: `___ the bad weather, the event was a success. | Despite | Although | However
chọn: ___ she was tired, she finished the report. | Although | Despite | However
chọn: Sales fell by 20%. ___, the company cut costs. | As a result | Although | Despite
chọn: The hotel was expensive. ___, the service was excellent. | On the other hand | Because | Despite
điền: ___ said that, I still think we should try. (Dù vậy) | Having
xếp: Overall, it was a very good year.
nghe: Having said that, I still agree. | Having said that, I still disagree. | Having heard that, I still agree.`,
  }),
];
