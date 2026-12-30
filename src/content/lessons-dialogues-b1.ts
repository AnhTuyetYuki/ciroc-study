/** Hội thoại nghe B1 (5 bài). Cách viết: xem lessons-dialogues-a1a2.ts */
import { DL } from "./lesson-make";

export const DIALOGUES_B1 = [
  DL("b1-dl-hotel", "b1", ["Checking into a hotel", "Nhận phòng khách sạn", "ホテルのチェックイン"], "🏨", "Receptionist=f, Kenji=m", `
Receptionist: Good evening. Welcome to the Harbour Hotel. Do you have a reservation? | Chào buổi tối. Chào mừng anh đến khách sạn Harbour. Anh đã đặt phòng chưa ạ? | こんばんは。ハーバーホテルへようこそ。ご予約はございますか？
Kenji: Yes, I booked a family room for three nights. The name is Kenji Mori. | Có, tôi đã đặt một phòng gia đình ba đêm. Tên tôi là Kenji Mori. | はい、ファミリールームを3泊で予約しました。森健二です。
Receptionist: Let me check... Yes, here it is. Could I see your passport, please? | Để tôi kiểm tra... Vâng, có đây rồi. Cho tôi xem hộ chiếu của anh được không ạ? | 確認いたします…はい、ございました。パスポートを拝見できますか？
Kenji: Here you are. Is breakfast included? | Đây ạ. Phòng có kèm bữa sáng không? | どうぞ。朝食は含まれていますか？
Receptionist: Yes, it's served from half past six to ten in the restaurant on the first floor. | Có ạ, bữa sáng phục vụ từ sáu rưỡi đến mười giờ ở nhà hàng tầng một. | はい、1階のレストランで6時半から10時までご用意しております。
Kenji: Great. We've got a small child. Is there a cot in the room? | Tuyệt. Chúng tôi có con nhỏ. Trong phòng có cũi cho em bé không? | よかった。小さい子どもがいるのですが、部屋にベビーベッドはありますか？
Receptionist: I'm afraid not, but I can have one brought up in about twenty minutes. | Rất tiếc là chưa có, nhưng tôi có thể cho người mang lên trong khoảng hai mươi phút. | あいにくございませんが、20分ほどでお部屋にお持ちいたします。
Kenji: That would be perfect. And what time is check-out? | Vậy thì tốt quá. Còn mấy giờ phải trả phòng? | それは助かります。チェックアウトは何時ですか？
Receptionist: Eleven o'clock. If you need a late check-out, just let us know the day before. | Mười một giờ ạ. Nếu anh cần trả phòng muộn, chỉ cần báo trước một ngày. | 11時です。レイトチェックアウトをご希望の場合は前日までにお知らせください。
`, `
How long are they staying? | Three nights | Two nights | One week | Four nights
Where is breakfast served? | In the restaurant on the first floor | In their room | In the café next door | On the top floor
What will the hotel bring to the room? | A cot | Extra towels | A map | A second key
`),
  DL("b1-dl-return", "b1", ["Returning a jacket", "Đổi trả áo khoác", "ジャケットの返品"], "🧥", "Lan=f, Shop assistant=m", `
Lan: Hi. I bought this jacket last week, but I'd like to return it. | Chào anh. Tuần trước tôi mua chiếc áo khoác này, nhưng tôi muốn trả lại. | こんにちは。先週このジャケットを買ったのですが、返品したいです。
Shop assistant: Of course. Is there a problem with it? | Vâng ạ. Áo có vấn đề gì không chị? | かしこまりました。何か問題がありましたか？
Lan: Yes, the zip doesn't work properly. It gets stuck halfway. | Có, khóa kéo không hoạt động tốt. Nó bị kẹt ở giữa. | はい、ファスナーの調子が悪くて、途中で引っかかるんです。
Shop assistant: I'm sorry about that. Have you got the receipt? | Tôi rất tiếc. Chị có hóa đơn không ạ? | 申し訳ございません。レシートはお持ちですか？
Lan: Yes, here it is. | Có, đây ạ. | はい、これです。
Shop assistant: Would you like to exchange it for a new one, or would you prefer a refund? | Chị muốn đổi sang một chiếc mới hay muốn được hoàn tiền ạ? | 新しいものと交換されますか、それとも返金をご希望ですか？
Lan: Do you have the same jacket in blue? | Anh có chiếc áo giống thế này màu xanh dương không? | 同じジャケットで青はありますか？
Shop assistant: Let me check. Yes, we've got one in your size. | Để tôi kiểm tra. Có ạ, có đúng cỡ của chị. | 確認いたします。はい、お客様のサイズがございます。
Lan: Great, I'll exchange it, then. | Tuyệt, vậy tôi đổi nhé. | よかった、じゃあ交換でお願いします。
`, `
What is wrong with the jacket? | The zip gets stuck. | It is too small. | A button is missing. | The colour is wrong.
When did Lan buy the jacket? | Last week | Yesterday | Last month | Two days ago
What does Lan decide to do? | Exchange it for a blue one | Get a refund | Keep the jacket | Buy a second jacket
`),
  DL("b1-dl-parents-evening", "b1", ["Parents' meeting", "Họp phụ huynh", "保護者面談"], "🏫", "Ms Brown=f, Kenji=m", `
Ms Brown: Thank you for coming, Mr Mori. Hana is doing really well this term. | Cảm ơn anh Mori đã đến. Học kỳ này Hana tiến bộ rất tốt. | 森さん、お越しいただきありがとうございます。ハナちゃんは今学期とても頑張っていますよ。
Kenji: That's good to hear. Does she get on well with the other children? | Nghe vậy tôi mừng quá. Cháu có hòa đồng với các bạn không ạ? | それはうれしいです。ほかの子どもたちとは仲良くできていますか？
Ms Brown: Yes, she's very friendly. She often helps the younger children at lunchtime. | Có ạ, cháu rất thân thiện. Giờ ăn trưa cháu hay giúp các bạn nhỏ hơn. | はい、とても人なつっこいです。お昼ごはんのとき、よく年下の子を手伝っています。
Kenji: Is there anything she needs to work on? | Có điều gì cháu cần cố gắng thêm không ạ? | 何か頑張ったほうがいいことはありますか？
Ms Brown: Sometimes she's a bit shy about speaking in front of the group. | Đôi khi cháu hơi ngại nói trước cả nhóm. | 時々、みんなの前で話すのが少し恥ずかしいようです。
Kenji: I see. What can we do at home to help? | Tôi hiểu rồi. Ở nhà chúng tôi có thể làm gì để giúp cháu? | なるほど。家で何かできることはありますか？
Ms Brown: You could ask her to tell you about her day, or let her read a short story to you. | Anh chị có thể bảo cháu kể về một ngày của cháu, hoặc để cháu đọc một câu chuyện ngắn cho anh chị nghe. | 一日の出来事を話してもらったり、短いお話を読んでもらったりするといいですよ。
Kenji: That's a great idea. We'll try that. | Ý hay quá. Chúng tôi sẽ thử. | いい考えですね。やってみます。
`, `
What does Hana often do at lunchtime? | She helps the younger children. | She plays alone. | She reads books. | She sleeps.
What does Hana need to work on? | Speaking in front of the group | Eating vegetables | Sharing toys | Arriving on time
What does the teacher suggest? | Asking Hana to talk about her day | Buying more toys | Sending her to extra lessons | Watching more TV
`),
  DL("b1-dl-trip", "b1", ["Planning a trip to Vietnam", "Lên kế hoạch về Việt Nam", "ベトナム旅行の計画"], "✈️", "Lan=f, Kenji=m", `
Lan: My mum called. She's asking when we're coming to Hanoi. | Mẹ em vừa gọi. Mẹ hỏi bao giờ mình về Hà Nội. | 母から電話があって、いつハノイに来るのかって。
Kenji: How about the spring holiday? I can take ten days off in April. | Kỳ nghỉ xuân thì sao? Tháng Tư anh có thể nghỉ mười ngày. | 春休みはどう？4月に10日間休めるよ。
Lan: April is a good time. It isn't too hot yet. | Tháng Tư là thời điểm tốt. Trời chưa nóng lắm. | 4月はいいね。まだそんなに暑くないし。
Kenji: Should we stay with your parents the whole time? | Mình ở nhà bố mẹ em suốt cả chuyến à? | ずっとご両親の家に泊まる？
Lan: Let's stay with them for a week, and then spend three days in Ha Long Bay. | Mình ở với bố mẹ một tuần, rồi đi vịnh Hạ Long ba ngày nhé. | 1週間は両親の家に泊まって、そのあとハロン湾で3日過ごそうよ。
Kenji: I've always wanted to see Ha Long Bay. Is it easy to get there from Hanoi? | Anh luôn muốn được ngắm vịnh Hạ Long. Từ Hà Nội đi đến đó có dễ không? | ハロン湾にはずっと行ってみたかったんだ。ハノイから行きやすいの？
Lan: Yes, it's about two and a half hours by bus. | Dễ mà, đi xe buýt khoảng hai tiếng rưỡi. | うん、バスで2時間半くらいよ。
Kenji: Perfect. I'll look for flights tonight. They get expensive if we wait too long. | Tuyệt. Tối nay anh sẽ tìm vé máy bay. Nếu đợi lâu quá vé sẽ đắt lên. | 完璧。今夜飛行機を探してみるよ。待ちすぎると高くなるからね。
`, `
When are they going to Vietnam? | In April | In August | In December | In January
How long will they stay with Lan's parents? | A week | Three days | Ten days | Two weeks
How long is the bus to Ha Long Bay? | About two and a half hours | About half an hour | About five hours | About one hour
`),
  DL("b1-dl-interview", "b1", ["A part-time job interview", "Phỏng vấn việc làm bán thời gian", "アルバイトの面接"], "💼", "Lan=f, Manager=m", `
Manager: Thanks for coming in, Lan. Can you tell me a little about yourself? | Cảm ơn chị Lan đã đến. Chị có thể giới thiệu một chút về bản thân không? | ランさん、来てくれてありがとう。少し自己紹介をしてもらえますか？
Lan: Sure. I'm from Vietnam and I've lived in Japan for five years. I speak Vietnamese, Japanese and some English. | Vâng. Tôi đến từ Việt Nam và đã sống ở Nhật năm năm. Tôi nói được tiếng Việt, tiếng Nhật và một chút tiếng Anh. | はい。ベトナム出身で、日本に住んで5年になります。ベトナム語と日本語、それに英語も少し話せます。
Manager: That's great. We have a lot of tourists here. Have you ever worked in a shop? | Tốt quá. Ở đây có nhiều khách du lịch. Chị đã từng làm ở cửa hàng chưa? | いいですね。ここは観光客が多いんです。お店で働いたことはありますか？
Lan: Yes, I worked in a gift shop in Hanoi for two years before I moved here. | Có ạ, tôi đã làm ở một cửa hàng quà lưu niệm ở Hà Nội hai năm trước khi chuyển sang đây. | はい、こちらに来る前にハノイのお土産屋で2年間働いていました。
Manager: Which days are you available? | Chị có thể làm vào những ngày nào? | 何曜日に働けますか？
Lan: I can work on weekday mornings, from nine to two, because I pick up my daughter in the afternoon. | Tôi có thể làm các buổi sáng ngày thường, từ chín giờ đến hai giờ, vì buổi chiều tôi đón con gái. | 平日の午前中、9時から2時まで働けます。午後は娘のお迎えがあるので。
Manager: That works for us. Could you start next Monday? | Như vậy là phù hợp với chúng tôi. Thứ Hai tuần sau chị bắt đầu được không? | それで大丈夫です。来週の月曜日から始められますか？
Lan: Yes, I'd love to. Thank you! | Vâng, tôi rất sẵn lòng. Cảm ơn anh! | はい、ぜひ。ありがとうございます！
`, `
How long has Lan lived in Japan? | Five years | Two years | Ten years | One year
Where did Lan work before? | In a gift shop in Hanoi | In a hotel in Tokyo | In a school | In a restaurant in Osaka
Why can't Lan work in the afternoon? | She picks up her daughter. | She studies English. | She has another job. | She goes to the gym.
`),
];
