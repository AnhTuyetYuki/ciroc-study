/**
 * Hội thoại nghe A1, A2 (5 bài mỗi cấp). Mỗi dòng: Tên: câu tiếng Anh | dịch Việt | dịch Nhật.
 * Giọng: "Tên=f" (nữ) / "Tên=m" (nam). Câu hỏi: đáp án đúng đứng đầu.
 */
import { DL } from "./lesson-make";

export const DIALOGUES_A1 = [
  DL("a1-dl-neighbour", "a1", ["Meeting a neighbour", "Gặp hàng xóm", "近所の人に会う"], "👋", "Lan=f, Mr Tanaka=m", `
Mr Tanaka: Good morning! Are you my new neighbour? | Chào buổi sáng! Chị là hàng xóm mới của tôi à? | おはようございます！新しいお隣さんですか？
Lan: Yes, I am. My name is Lan. Nice to meet you. | Vâng, đúng rồi. Tôi tên là Lan. Rất vui được gặp anh. | はい、そうです。ランといいます。はじめまして。
Mr Tanaka: Nice to meet you too. I'm Tanaka. Where are you from? | Tôi cũng rất vui được gặp chị. Tôi là Tanaka. Chị từ đâu đến? | こちらこそ。田中です。どちらのご出身ですか？
Lan: I'm from Vietnam. I live here with my husband and my daughter. | Tôi đến từ Việt Nam. Tôi sống ở đây với chồng và con gái. | ベトナムです。夫と娘と一緒にここに住んでいます。
Mr Tanaka: How old is your daughter? | Con gái chị mấy tuổi rồi? | 娘さんはおいくつですか？
Lan: She is three. Her name is Hana. | Cháu ba tuổi. Cháu tên là Hana. | 3歳です。名前はハナです。
Mr Tanaka: That's a lovely name. Have a nice day! | Tên đẹp quá. Chúc chị một ngày vui vẻ! | すてきな名前ですね。良い一日を！
Lan: Thank you. You too! | Cảm ơn anh. Anh cũng vậy nhé! | ありがとうございます。あなたも！
`, `
Where is Lan from? | Vietnam | Japan | China | Thailand
How old is Lan's daughter? | Three | Two | Four | Five
nghe: She is three. Her name is Hana. | She is free. Her name is Hana. | She is three. Her name is Anna. | He is three. His name is Hana.
`),
  DL("a1-dl-cafe", "a1", ["At the café", "Ở quán cà phê", "カフェで"], "☕", "Lan=f, Waiter=m", `
Waiter: Hello! What would you like? | Xin chào! Chị muốn dùng gì ạ? | いらっしゃいませ！ご注文は？
Lan: A coffee, please. | Cho tôi một cà phê. | コーヒーをお願いします。
Waiter: Hot or iced? | Nóng hay đá ạ? | ホットですか、アイスですか？
Lan: Iced, please. And a piece of chocolate cake. | Đá nhé. Và một miếng bánh sô-cô-la. | アイスでお願いします。それとチョコレートケーキを一つ。
Waiter: Small, medium or large coffee? | Cà phê cỡ nhỏ, vừa hay lớn ạ? | コーヒーはS、M、Lのどれにしますか？
Lan: Medium, please. How much is it? | Cỡ vừa. Hết bao nhiêu tiền? | Mでお願いします。おいくらですか？
Waiter: That's eight hundred yen. | Tất cả là tám trăm yên ạ. | 800円です。
Lan: Here you are. Thank you! | Gửi anh. Cảm ơn nhé! | はい、どうぞ。ありがとう！
`, `
What does Lan drink? | An iced coffee | A hot coffee | An iced tea | A hot chocolate
What size is her drink? | Medium | Small | Large | Extra large
How much does Lan pay? | 800 yen | 180 yen | 900 yen | 1,800 yen
`),
  DL("a1-dl-fruit", "a1", ["Buying fruit", "Mua hoa quả", "果物を買う"], "🍎", "Lan=f, Shop assistant=m", `
Lan: Excuse me. How much are these apples? | Xin lỗi. Mấy quả táo này bao nhiêu tiền? | すみません。このリンゴはいくらですか？
Shop assistant: They are one hundred yen each. | Một trăm yên một quả ạ. | 1個100円です。
Lan: OK. Four apples, please. Do you have bananas? | Vâng. Cho tôi bốn quả. Anh có chuối không? | じゃあ、4個ください。バナナはありますか？
Shop assistant: Sorry, we don't have bananas today. We have oranges. | Xin lỗi, hôm nay hết chuối rồi. Chúng tôi có cam. | すみません、今日はバナナがないんです。オレンジならあります。
Lan: Are they sweet? | Cam có ngọt không? | 甘いですか？
Shop assistant: Yes, very sweet. | Có, ngọt lắm. | はい、とても甘いですよ。
Lan: Then two oranges too, please. | Vậy cho tôi thêm hai quả cam. | じゃあ、オレンジも2個ください。
Shop assistant: Six hundred yen, please. | Của chị sáu trăm yên ạ. | 600円になります。
`, `
How many apples does Lan buy? | Four | Two | Six | One
Why doesn't Lan buy bananas? | The shop doesn't have bananas today. | They are too expensive. | Her daughter doesn't like bananas. | They are not sweet.
How much does Lan pay? | 600 yen | 400 yen | 200 yen | 100 yen
`),
  DL("a1-dl-time", "a1", ["What time is it?", "Mấy giờ rồi?", "今何時？"], "⏰", "Lan=f, Kenji=m", `
Kenji: Lan, what time is it? | Lan ơi, mấy giờ rồi? | ラン、今何時？
Lan: It's seven fifteen. | Bảy giờ mười lăm. | 7時15分よ。
Kenji: Oh no! My train is at seven thirty. | Thôi chết! Tàu của anh lúc bảy rưỡi. | まずい！電車は7時半なんだ。
Lan: Here is your bag. Don't forget your lunch. | Túi của anh đây. Đừng quên hộp cơm nhé. | はい、かばん。お弁当を忘れないでね。
Kenji: Thanks. What time do you take Hana to kindergarten? | Cảm ơn em. Mấy giờ em đưa Hana đi nhà trẻ? | ありがとう。ハナを何時に幼稚園に連れて行くの？
Lan: At eight thirty. | Lúc tám rưỡi. | 8時半よ。
Kenji: OK. I come home at six today. See you! | Được rồi. Hôm nay anh về nhà lúc sáu giờ. Gặp lại em sau! | わかった。今日は6時に帰るよ。行ってきます！
Lan: Bye! Have a good day. | Tạm biệt! Chúc anh một ngày tốt lành. | いってらっしゃい！
`, `
What time is it now? | 7:15 | 7:30 | 7:50 | 8:30
What time is Kenji's train? | 7:30 | 7:15 | 8:30 | 6:00
What time does Kenji come home today? | At six | At seven | At eight thirty | At five
`),
  DL("a1-dl-weekend", "a1", ["Weekend plans", "Kế hoạch cuối tuần", "週末の予定"], "🌳", "Lan=f, Kenji=m", `
Lan: What do you want to do on Saturday? | Thứ Bảy anh muốn làm gì? | 土曜日は何をしたい？
Kenji: Let's go to the park with Hana. | Mình đưa Hana đi công viên đi. | ハナと公園に行こうよ。
Lan: Good idea. What is the weather like on Saturday? | Ý hay đấy. Thứ Bảy thời tiết thế nào? | いいね。土曜日の天気はどう？
Kenji: It's sunny and warm. | Trời nắng và ấm. | 晴れて暖かいって。
Lan: Great! I can make sandwiches. | Tuyệt! Em sẽ làm bánh mì kẹp. | よかった！サンドイッチを作るね。
Kenji: And on Sunday, let's visit my parents. | Còn Chủ nhật thì mình về thăm bố mẹ anh nhé. | それから日曜日は僕の両親に会いに行こう。
Lan: OK. Hana loves her grandma. | Được. Hana rất thích bà. | うん。ハナはおばあちゃんが大好きだもんね。
`, `
Where do they go on Saturday? | To the park | To the beach | To the zoo | To a restaurant
What is the weather like on Saturday? | Sunny and warm | Rainy and cold | Cloudy and windy | Snowy
What do they do on Sunday? | They visit Kenji's parents. | They go shopping. | They stay at home. | They go to the park again.
`),
];

export const DIALOGUES_A2 = [
  DL("a2-dl-clinic", "a2", ["At the clinic", "Ở phòng khám", "クリニックで"], "🩺", "Lan=f, Doctor=m", `
Doctor: Hello. What's the problem today? | Xin chào. Hôm nay cháu bị sao vậy? | こんにちは。今日はどうされましたか？
Lan: My daughter has a fever. It started last night. | Con gái tôi bị sốt. Cháu bắt đầu sốt từ tối qua. | 娘が熱を出しました。昨日の夜からです。
Doctor: How high is her temperature? | Cháu sốt bao nhiêu độ? | 熱は何度ですか？
Lan: It was thirty-eight point five this morning. | Sáng nay là ba mươi tám độ rưỡi. | 今朝は38度5分でした。
Doctor: Does she have a cough or a sore throat? | Cháu có ho hay đau họng không? | 咳やのどの痛みはありますか？
Lan: She has a cough, but her throat is fine. | Cháu có ho, nhưng họng thì không sao. | 咳はありますが、のどは大丈夫です。
Doctor: I think it's a cold. Give her this medicine three times a day, after meals. | Tôi nghĩ cháu bị cảm. Chị cho cháu uống thuốc này ba lần một ngày, sau bữa ăn. | 風邪だと思います。この薬を1日3回、食後に飲ませてください。
Lan: Can she go to kindergarten tomorrow? | Ngày mai cháu đi nhà trẻ được không ạ? | 明日は幼稚園に行けますか？
Doctor: No, she should stay at home for two days and drink lots of water. | Không, cháu nên ở nhà hai ngày và uống nhiều nước. | いいえ、2日間は家で休んで、水分をたくさんとってください。
`, `
When did the fever start? | Last night | This morning | Two days ago | Last week
How often should Hana take the medicine? | Three times a day | Once a day | Twice a day | Four times a day
What should Hana do? | Stay at home for two days | Go to kindergarten tomorrow | Stop drinking water | Come back to the clinic tonight
`),
  DL("a2-dl-kindergarten", "a2", ["Calling the kindergarten", "Gọi điện cho nhà trẻ", "幼稚園への電話"], "📞", "Ms Sato=f, Kenji=m", `
Ms Sato: Good morning, Sakura Kindergarten. This is Sato speaking. | Chào buổi sáng, nhà trẻ Sakura xin nghe. Tôi là Sato. | おはようございます、さくら幼稚園の佐藤です。
Kenji: Good morning. This is Kenji, Hana's father. | Chào cô. Tôi là Kenji, bố của Hana. | おはようございます。ハナの父の健二です。
Ms Sato: Oh, hello. How can I help you? | À, chào anh. Tôi có thể giúp gì ạ? | あ、こんにちは。どうされましたか？
Kenji: Hana has a cold, so she can't come today. | Hana bị cảm nên hôm nay cháu không đi học được. | ハナが風邪をひいたので、今日はお休みします。
Ms Sato: I'm sorry to hear that. Does she have a fever? | Tiếc quá. Cháu có sốt không ạ? | それは心配ですね。熱はありますか？
Kenji: Yes, a little. We went to the doctor yesterday. | Có, hơi sốt. Hôm qua chúng tôi đã đưa cháu đi khám. | はい、少し。昨日病院に行きました。
Ms Sato: Please take care. Will she come on Friday? | Anh chị giữ gìn sức khỏe nhé. Thứ Sáu cháu có đi học không ạ? | お大事に。金曜日は来られそうですか？
Kenji: I hope so. I'll call you again on Thursday evening. | Tôi hy vọng là có. Tối thứ Năm tôi sẽ gọi lại cho cô. | そうだといいのですが。木曜日の夜にまた電話します。
`, `
Why is Kenji calling? | Hana can't come to kindergarten today. | Hana lost her bag. | He wants to meet the teacher. | Hana will be late.
When did they see the doctor? | Yesterday | Today | On Friday | Last week
When will Kenji call again? | On Thursday evening | On Friday morning | Tomorrow morning | Next week
`),
  DL("a2-dl-directions", "a2", ["Asking the way", "Hỏi đường", "道をたずねる"], "🗺️", "Lan=f, Man=m", `
Lan: Excuse me. Is there a post office near here? | Xin lỗi anh. Gần đây có bưu điện không ạ? | すみません。この近くに郵便局はありますか？
Man: Yes, there is. Go straight on and turn left at the traffic lights. | Có đấy. Chị đi thẳng rồi rẽ trái ở chỗ đèn giao thông. | ありますよ。まっすぐ行って、信号を左に曲がってください。
Lan: Turn left at the traffic lights. And then? | Rẽ trái ở đèn giao thông. Rồi sau đó ạ? | 信号を左ですね。それから？
Man: Walk past the bank. The post office is next to the supermarket. | Chị đi qua ngân hàng. Bưu điện ở cạnh siêu thị. | 銀行を通り過ぎてください。郵便局はスーパーの隣です。
Lan: Is it far? | Có xa không ạ? | 遠いですか？
Man: No, it's about five minutes on foot. | Không, đi bộ khoảng năm phút thôi. | いいえ、歩いて5分くらいです。
Lan: Thank you very much. | Cảm ơn anh nhiều. | どうもありがとうございます。
Man: You're welcome. | Không có gì. | どういたしまして。
`, `
Where does Lan want to go? | To the post office | To the bank | To the supermarket | To the station
Where should she turn left? | At the traffic lights | At the bank | At the supermarket | At the corner shop
How long does it take on foot? | About five minutes | About fifteen minutes | About one minute | About thirty minutes
`),
  DL("a2-dl-booking", "a2", ["Booking a table", "Đặt bàn", "テーブルの予約"], "🍽️", "Staff=f, Kenji=m", `
Staff: Good afternoon, Bella Italia. How can I help you? | Chào anh, nhà hàng Bella Italia xin nghe. Tôi có thể giúp gì ạ? | こんにちは、ベラ・イタリアです。ご用件をどうぞ。
Kenji: Hi. I'd like to book a table for Saturday evening, please. | Chào chị. Tôi muốn đặt bàn vào tối thứ Bảy. | こんにちは。土曜日の夜にテーブルを予約したいのですが。
Staff: Of course. For how many people? | Vâng ạ. Cho mấy người ạ? | かしこまりました。何名様ですか？
Kenji: Two adults and one child. | Hai người lớn và một trẻ em. | 大人2人と子ども1人です。
Staff: What time would you like? | Anh muốn đặt lúc mấy giờ ạ? | 何時がよろしいですか？
Kenji: Seven o'clock, if possible. | Bảy giờ, nếu được ạ. | できれば7時で。
Staff: I'm sorry, seven is full. We have a table at six thirty. | Xin lỗi anh, bảy giờ kín chỗ rồi. Chúng tôi còn một bàn lúc sáu rưỡi. | 申し訳ありません、7時は満席です。6時半なら空いています。
Kenji: Six thirty is fine. Can we have a high chair for our daughter? | Sáu rưỡi cũng được. Cho tôi xin một ghế cao cho con gái nhé? | 6時半で大丈夫です。娘用に子ども用の椅子をお願いできますか？
Staff: Yes, no problem. Can I have your name, please? | Vâng, không vấn đề gì. Cho tôi xin tên anh ạ? | はい、もちろんです。お名前をお願いします。
`, `
How many people is the table for? | Three | Two | Four | Five
What time is the booking? | 6:30 | 7:00 | 6:00 | 7:30
What does Kenji ask for? | A high chair | A window table | A birthday cake | A children's menu
`),
  DL("a2-dl-station", "a2", ["At the station", "Ở nhà ga", "駅で"], "🚉", "Lan=f, Station staff=m", `
Lan: Excuse me. Which platform is the train to Kamakura? | Xin lỗi anh. Tàu đi Kamakura ở sân ga số mấy ạ? | すみません。鎌倉行きの電車は何番線ですか？
Station staff: It leaves from platform three. | Tàu chạy từ sân ga số ba. | 3番線から出ます。
Lan: When is the next train? | Chuyến tiếp theo là khi nào ạ? | 次の電車はいつですか？
Station staff: At ten twenty. But it's a slow train. The express leaves at ten forty. | Lúc mười giờ hai mươi. Nhưng đó là tàu chậm. Tàu nhanh chạy lúc mười giờ bốn mươi. | 10時20分です。でも各駅停車です。急行は10時40分発です。
Lan: Which one arrives first? | Chuyến nào đến trước ạ? | どちらが先に着きますか？
Station staff: The express. It arrives at eleven thirty. The slow train arrives at eleven forty-five. | Tàu nhanh. Tàu đó đến lúc mười một rưỡi. Tàu chậm đến lúc mười một giờ bốn mươi lăm. | 急行です。11時半に着きます。各駅停車は11時45分着です。
Lan: Then I'll take the express. Thank you. | Vậy tôi sẽ đi tàu nhanh. Cảm ơn anh. | じゃあ急行に乗ります。ありがとうございます。
`, `
Which platform does the train leave from? | Platform three | Platform two | Platform ten | Platform four
What time does the express leave? | 10:40 | 10:20 | 11:30 | 11:45
Why does Lan take the express? | It arrives first. | It is cheaper. | It leaves first. | It is less crowded.
`),
];
