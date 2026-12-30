/** Hội thoại nghe B2, C1 (5 bài mỗi cấp). Cách viết: xem lessons-dialogues-a1a2.ts */
import { DL } from "./lesson-make";

export const DIALOGUES_B2 = [
  DL("b2-dl-deadline", "b2", ["Moving a deadline", "Lùi hạn chót dự án", "締め切りの延期"], "📅", "Sarah=f, Kenji=m", `
Sarah: Kenji, have you got a minute? I wanted to talk about the Osaka project. | Kenji, anh có rảnh một phút không? Tôi muốn bàn về dự án Osaka. | 健二さん、ちょっといい？大阪のプロジェクトについて話したいの。
Kenji: Sure. I was actually going to come and see you about it. We're running a bit behind. | Được chị. Thật ra tôi cũng định đến gặp chị về chuyện này. Chúng ta đang hơi chậm tiến độ. | もちろん。実はその件で相談に行こうと思っていました。少し遅れているんです。
Sarah: How far behind are we talking? | Chậm khoảng bao nhiêu? | どのくらい遅れているの？
Kenji: About two weeks. The supplier delivered the parts late, and two of the engineers have been off sick. | Khoảng hai tuần. Nhà cung cấp giao linh kiện trễ, và có hai kỹ sư nghỉ ốm. | 2週間ほどです。部品の納品が遅れたうえに、エンジニアが2人病欠しているので。
Sarah: I see. The client is expecting the first version by the end of the month. | Tôi hiểu. Khách hàng đang chờ bản đầu tiên vào cuối tháng. | なるほど。お客様は月末までに最初のバージョンを期待しているのよね。
Kenji: I know. I'd suggest we deliver the main features on time and push the reporting tools back to mid-March. | Tôi biết. Tôi đề xuất mình giao các tính năng chính đúng hạn, còn phần công cụ báo cáo thì lùi đến giữa tháng Ba. | わかっています。主要機能は期限どおりに納品して、レポート機能は3月中旬に延ばすのはどうでしょう。
Sarah: That sounds reasonable, as long as the client agrees. Can you put together a revised schedule? | Nghe hợp lý đấy, miễn là khách hàng đồng ý. Anh có thể lập một lịch trình mới không? | お客様が了承すれば妥当ね。修正したスケジュールをまとめてくれる？
Kenji: I'll have it on your desk by tomorrow morning. | Sáng mai tôi sẽ đặt nó lên bàn chị. | 明日の朝までにお持ちします。
`, `
How far behind is the project? | About two weeks | About two days | About a month | It isn't behind.
What does Kenji suggest delivering on time? | The main features | The reporting tools | The whole project | Nothing until March
What will Kenji prepare by tomorrow morning? | A revised schedule | A report for the supplier | A presentation for the client | A list of new engineers
`),
  DL("b2-dl-landlord", "b2", ["A problem with the flat", "Sự cố ở căn hộ", "部屋のトラブル"], "🏠", "Lan=f, Landlord=m", `
Lan: Hello, Mr Clarke. I'm calling because there's a leak in the bathroom ceiling. | Chào ông Clarke. Tôi gọi vì trần nhà tắm bị dột. | もしもし、クラークさん。浴室の天井から水漏れしているのでお電話しました。
Landlord: Oh dear. When did you first notice it? | Ôi trời. Chị phát hiện ra lần đầu khi nào? | それは困りましたね。最初に気づいたのはいつですか？
Lan: Two days ago. At first it was just a small stain, but now water is dripping onto the floor. | Hai ngày trước. Lúc đầu chỉ là một vết ố nhỏ, nhưng giờ nước đang nhỏ xuống sàn. | 2日前です。最初は小さなしみだったのですが、今は床に水がしたたっています。
Landlord: It might be coming from the flat upstairs. Have you spoken to the neighbours? | Có thể nước rò từ căn hộ tầng trên. Chị đã nói chuyện với hàng xóm chưa? | 上の階の部屋から来ているのかもしれません。お隣さんとは話しましたか？
Lan: I knocked on their door, but nobody was in. | Tôi đã gõ cửa nhà họ nhưng không có ai ở nhà. | ドアをノックしましたが、留守でした。
Landlord: Right. I'll send a plumber round as soon as possible. Would tomorrow morning suit you? | Được rồi. Tôi sẽ cho thợ sửa ống nước đến càng sớm càng tốt. Sáng mai có tiện cho chị không? | わかりました。できるだけ早く配管工を行かせます。明日の朝はご都合いかがですか？
Lan: I have to take my daughter to kindergarten, but I'll be back by nine. | Tôi phải đưa con gái đi nhà trẻ, nhưng chín giờ tôi sẽ về. | 娘を幼稚園に送らないといけませんが、9時には戻ります。
Landlord: I'll tell him to come at half past nine, then. In the meantime, put a bucket under the leak. | Vậy tôi sẽ bảo anh ấy đến lúc chín rưỡi. Trong lúc chờ, chị đặt một cái xô ngay dưới chỗ dột nhé. | では9時半に来るよう伝えます。それまで水漏れの下にバケツを置いておいてください。
`, `
What is the problem? | Water is leaking from the bathroom ceiling. | The heating doesn't work. | The front door is broken. | The neighbours are too noisy.
Why didn't Lan talk to the neighbours? | They weren't at home. | She doesn't know them. | They refused to listen. | The landlord told her not to.
When will the plumber come? | At half past nine tomorrow | At nine tomorrow | This afternoon | Next week
`),
  DL("b2-dl-negotiation", "b2", ["Negotiating a contract", "Đàm phán hợp đồng", "契約の交渉"], "🤝", "Emma=f, Kenji=m", `
Emma: We've looked at your proposal, and to be honest, the price is a little higher than we expected. | Chúng tôi đã xem đề xuất của anh, và thành thật mà nói, giá hơi cao hơn chúng tôi dự tính. | ご提案を拝見しましたが、正直なところ、価格が想定より少し高いです。
Kenji: I understand. Our price includes installation and two years of maintenance, which many competitors charge extra for. | Tôi hiểu. Giá của chúng tôi đã bao gồm lắp đặt và hai năm bảo trì, những thứ mà nhiều đối thủ tính thêm phí. | わかります。当社の価格には設置費と2年間の保守が含まれています。多くの競合他社では別料金です。
Emma: That's true, but our budget is limited this year. Is there any flexibility? | Đúng vậy, nhưng năm nay ngân sách của chúng tôi có hạn. Có thể linh động được không? | それはそうですが、今年は予算が限られていて。何か調整の余地はありますか？
Kenji: If you could sign a three-year contract instead of two, we could offer a ten percent discount. | Nếu chị ký hợp đồng ba năm thay vì hai năm, chúng tôi có thể giảm mười phần trăm. | 2年ではなく3年契約にしていただければ、10%値引きできます。
Emma: Ten percent is a good start. What about the delivery time? We'd need everything in place by June. | Mười phần trăm là một khởi đầu tốt. Còn thời gian giao hàng thì sao? Chúng tôi cần mọi thứ sẵn sàng trước tháng Sáu. | 10%は良いスタートですね。納期はどうですか？6月までにすべて整えたいのですが。
Kenji: June is tight, but if we receive the signed contract by the end of this month, it's achievable. | Tháng Sáu thì hơi gấp, nhưng nếu chúng tôi nhận được hợp đồng đã ký trước cuối tháng này thì có thể làm được. | 6月は厳しいですが、今月末までに署名済みの契約書をいただければ可能です。
Emma: All right. Let me run this past my manager, and I'll get back to you by Friday. | Được rồi. Để tôi trình lên quản lý, rồi trước thứ Sáu tôi sẽ trả lời anh. | わかりました。上司に確認して、金曜日までにご連絡します。
`, `
What does Kenji's price include? | Installation and two years of maintenance | Free delivery only | Three years of training | Nothing extra
How can Emma get a ten percent discount? | By signing a three-year contract | By paying in cash | By ordering before Friday | By cancelling the maintenance
What will Emma do next? | Talk to her manager | Sign the contract today | Look for another supplier | Cancel the order
`),
  DL("b2-dl-podcast", "b2", ["Raising bilingual children", "Nuôi dạy con song ngữ", "バイリンガル子育て"], "🎙️", "Anna=f, Dr Lee=m", `
Anna: Welcome back to the show. Today I'm talking to Dr Lee, who researches how children learn languages. Dr Lee, many parents worry that two languages will confuse their child. Is that true? | Chào mừng các bạn quay lại chương trình. Hôm nay tôi trò chuyện với tiến sĩ Lee, người nghiên cứu cách trẻ học ngôn ngữ. Thưa tiến sĩ, nhiều phụ huynh lo hai ngôn ngữ sẽ làm con bị rối. Điều đó có đúng không? | 番組へようこそ。今日は子どもの言語習得を研究しているリー博士にお話を伺います。博士、2つの言語で子どもが混乱するのではと心配する親が多いのですが、本当ですか？
Dr Lee: It's a very common worry, but research shows that children are perfectly capable of learning two or even three languages at the same time. | Đó là nỗi lo rất phổ biến, nhưng nghiên cứu cho thấy trẻ hoàn toàn có thể học hai, thậm chí ba ngôn ngữ cùng lúc. | よくある心配ですが、研究では子どもは2つ、あるいは3つの言語を同時に十分に身につけられることがわかっています。
Anna: But don't bilingual children start speaking later? | Nhưng trẻ song ngữ chẳng phải biết nói muộn hơn sao? | でも、バイリンガルの子は話し始めるのが遅いのでは？
Dr Lee: Some might mix words from both languages at first, but that's a normal stage, not a sign of a problem. | Lúc đầu một số trẻ có thể trộn từ của cả hai ngôn ngữ, nhưng đó là giai đoạn bình thường, không phải dấu hiệu có vấn đề. | 最初は両方の言語の単語を混ぜることがありますが、それは自然な段階で、問題のサインではありません。
Anna: What's your main advice for parents? | Lời khuyên chính của ông cho phụ huynh là gì? | 親へのいちばんのアドバイスは何ですか？
Dr Lee: Consistency. For example, one parent always speaks Japanese and the other always speaks Vietnamese. And make it fun: songs, stories and games work much better than drills. | Sự nhất quán. Ví dụ, bố luôn nói tiếng Nhật còn mẹ luôn nói tiếng Việt. Và hãy biến nó thành niềm vui: bài hát, truyện và trò chơi hiệu quả hơn nhiều so với luyện tập máy móc. | 一貫性です。たとえば、片方の親はいつも日本語、もう片方はいつもベトナム語で話す。そして楽しくすること。歌やお話、ゲームのほうが反復練習よりずっと効果的です。
`, `
What does Dr Lee research? | How children learn languages | Children's sleep | School exams | Teaching methods for adults
According to Dr Lee, mixing words from two languages is... | a normal stage | a serious problem | a sign of confusion | something to stop immediately
What is Dr Lee's main advice? | Be consistent and make it fun. | Use only one language at home. | Start with grammar drills. | Wait until the child goes to school.
`),
  DL("b2-dl-delivery", "b2", ["Complaining about a delivery", "Khiếu nại đơn hàng", "配送へのクレーム"], "📦", "Customer service=f, Kenji=m", `
Customer service: Thank you for calling Home Direct. How can I help? | Cảm ơn anh đã gọi đến Home Direct. Tôi có thể giúp gì ạ? | ホーム・ダイレクトにお電話ありがとうございます。ご用件をどうぞ。
Kenji: I ordered a bookshelf two weeks ago. It was supposed to arrive last Tuesday, but it still hasn't come. | Tôi đặt một kệ sách hai tuần trước. Đáng lẽ nó phải đến vào thứ Ba tuần trước, nhưng đến giờ vẫn chưa thấy. | 2週間前に本棚を注文しました。先週の火曜日に届く予定だったのに、まだ届いていません。
Customer service: I'm very sorry. Could you give me your order number? | Tôi rất xin lỗi. Anh có thể cho tôi số đơn hàng không ạ? | 大変申し訳ございません。注文番号を教えていただけますか？
Kenji: It's B as in bravo, four, seven, two, nine. | Là B trong "bravo", bốn, bảy, hai, chín. | B（ブラボーのB）、4、7、2、9です。
Customer service: Thank you. It looks like the item was sent to the wrong warehouse. I apologise for the inconvenience. | Cảm ơn anh. Có vẻ món hàng đã bị gửi nhầm kho. Tôi xin lỗi vì sự bất tiện này. | ありがとうございます。商品が別の倉庫に送られてしまったようです。ご迷惑をおかけして申し訳ございません。
Kenji: I took a day off work to wait for it. That's quite frustrating. | Tôi đã xin nghỉ làm một ngày để chờ nhận hàng. Thật là bực mình. | 受け取るために仕事を1日休んだんですよ。かなり困っています。
Customer service: I completely understand. We can deliver it this Saturday free of charge, and I'll refund the delivery fee you paid. | Tôi hoàn toàn hiểu. Chúng tôi có thể giao hàng vào thứ Bảy này miễn phí, và tôi sẽ hoàn lại phí giao hàng anh đã trả. | ごもっともです。今週の土曜日に無料でお届けし、お支払いいただいた配送料も返金いたします。
Kenji: Saturday is fine. Could I get a two-hour delivery window, please? | Thứ Bảy được. Cho tôi xin khung giờ giao hàng trong hai tiếng được không? | 土曜日で大丈夫です。配達時間を2時間の枠で指定できますか？
Customer service: Certainly. We'll text you the exact time on Friday evening. | Chắc chắn rồi ạ. Tối thứ Sáu chúng tôi sẽ nhắn tin cho anh giờ chính xác. | もちろんです。金曜日の夜に正確な時間をメッセージでお送りします。
`, `
What did Kenji order? | A bookshelf | A sofa | A desk | A bed
Why hasn't it arrived? | It was sent to the wrong warehouse. | It is out of stock. | Kenji gave the wrong address. | The driver was ill.
What will the company do? | Deliver on Saturday and refund the delivery fee | Cancel the order | Give Kenji a new bookshelf next month | Send a discount voucher only
`),
];

export const DIALOGUES_C1 = [
  DL("c1-dl-feedback", "c1", ["Giving difficult feedback", "Góp ý thẳng thắn", "言いにくいフィードバック"], "🗣️", "Helen=f, Kenji=m", `
Helen: Kenji, I wanted to touch base about the presentation you gave to the board on Monday. | Kenji, tôi muốn trao đổi nhanh về bài thuyết trình anh trình bày trước ban giám đốc hôm thứ Hai. | 健二さん、月曜日に取締役会で行ったプレゼンについて少し話したいの。
Kenji: Of course. I had a feeling it didn't land as well as I'd hoped. | Vâng. Tôi cũng có cảm giác nó không được đón nhận tốt như tôi mong đợi. | はい。期待したほど響かなかった気がしていました。
Helen: The analysis itself was excellent, and nobody questioned your figures. But the board struggled to see the bottom line. | Bản thân phần phân tích rất xuất sắc, và không ai nghi ngờ số liệu của anh. Nhưng ban giám đốc khó nắm được điểm mấu chốt. | 分析自体はすばらしかったし、数字を疑う人は誰もいなかった。でも、取締役たちは結論をつかみにくかったようね。
Kenji: You mean I went into too much detail? | Ý chị là tôi đi vào chi tiết quá nhiều? | 細かすぎたということですか？
Helen: Partly. With senior people, it's usually best to lead with your recommendation and then back it up, rather than building up to it slowly. | Một phần là vậy. Với cấp lãnh đạo, tốt nhất thường là nêu khuyến nghị trước rồi mới chứng minh, thay vì dẫn dắt chậm rãi đến kết luận. | それもあるわね。上の人たちには、ゆっくり結論に持っていくより、まず提言を示してから裏付けるのが一番よ。
Kenji: That makes sense. In Japan we often explain the background first, so it's a habit I'll need to break. | Hợp lý ạ. Ở Nhật chúng tôi thường giải thích bối cảnh trước, nên đó là thói quen tôi cần bỏ. | なるほど。日本では背景から説明することが多いので、その癖を直さないといけませんね。
Helen: It's a cultural thing, and it's certainly not a weakness. Why don't we run through your next deck together before the quarterly meeting? | Đó là khác biệt văn hóa, và chắc chắn không phải điểm yếu. Hay là mình cùng xem qua bộ slide tiếp theo của anh trước cuộc họp quý? | 文化の違いだし、決して弱点ではないわ。四半期会議の前に、次の資料を一緒に見直しましょうか。
Kenji: I'd really appreciate that. Thanks for being so direct about it. | Tôi rất cảm kích. Cảm ơn chị đã nói thẳng như vậy. | ぜひお願いします。率直に言ってくださってありがとうございます。
`, `
What was Helen's main criticism? | The board couldn't see the main point. | The figures were wrong. | The presentation was too short. | Kenji spoke too fast.
What does Helen recommend? | Start with the recommendation, then support it | Add more background information | Use more slides | Avoid giving recommendations
How does Helen describe Kenji's habit? | As a cultural difference, not a weakness | As a serious problem | As unprofessional | As something only Japanese managers like
`),
  DL("c1-dl-remote", "c1", ["The future of remote work", "Tương lai của làm việc từ xa", "リモートワークの未来"], "💻", "Claire=f, James=m", `
Claire: I'd argue that remote work is here to stay. Productivity hasn't dropped, and people save hours every week on commuting. | Tôi cho rằng làm việc từ xa sẽ tồn tại lâu dài. Năng suất không giảm, và mọi người tiết kiệm được hàng giờ mỗi tuần nhờ không phải đi lại. | リモートワークは定着すると思います。生産性は落ちていないし、通勤で毎週何時間も節約できますから。
James: I don't dispute the convenience, but I think we're underestimating the hidden costs, particularly for younger staff. | Tôi không phủ nhận sự tiện lợi, nhưng tôi nghĩ chúng ta đang đánh giá thấp những cái giá ngầm, nhất là với nhân viên trẻ. | 便利さは否定しませんが、特に若手社員にとっての見えないコストを過小評価していると思います。
Claire: What kind of costs do you have in mind? | Anh đang nghĩ đến những cái giá nào? | どんなコストを考えているのですか？
James: A lot of learning happens informally, by overhearing how experienced colleagues handle a difficult call, for instance. You can't really replicate that on a video call. | Rất nhiều điều được học một cách không chính thức, chẳng hạn bằng cách nghe đồng nghiệp giàu kinh nghiệm xử lý một cuộc gọi khó. Điều đó khó tái hiện qua cuộc gọi video. | 多くの学びは非公式に起きるんです。たとえば、ベテランの同僚が難しい電話にどう対応するかを横で聞くとか。ビデオ通話ではそれは再現できません。
Claire: That's a fair point. But surely the answer is better mentoring, not forcing everyone back into the office five days a week. | Đó là một ý đúng. Nhưng chắc chắn giải pháp là kèm cặp tốt hơn, chứ không phải bắt mọi người quay lại văn phòng năm ngày một tuần. | それはもっともですね。でも、答えはより良いメンタリングであって、全員を週5日オフィスに戻すことではないはずです。
James: I'm not suggesting that. A hybrid model, with two or three anchor days when teams are in together, seems like a sensible compromise. | Tôi không đề nghị như vậy. Mô hình kết hợp, với hai hoặc ba ngày cố định cả nhóm cùng lên văn phòng, có vẻ là một sự thỏa hiệp hợp lý. | そうは言っていません。チームが一緒に出社する固定日を週2〜3日設けたハイブリッド型が、妥当な妥協案だと思います。
Claire: On that, I think we're largely in agreement. | Về điểm đó thì tôi nghĩ chúng ta phần lớn đồng ý với nhau. | その点については、ほぼ意見が一致していると思います。
`, `
What is James mainly worried about? | Younger staff missing informal learning | Higher office costs | Lower productivity | Poor internet connections
What does Claire suggest instead of returning to the office full-time? | Better mentoring | Higher salaries | More video calls | Longer working hours
What do they finally agree on? | A hybrid model | Full-time remote work | Five days in the office | No change at all
`),
  DL("c1-dl-pitch", "c1", ["Pitching an idea", "Thuyết trình ý tưởng kinh doanh", "アイデアの売り込み"], "💡", "Rachel=f, Kenji=m", `
Kenji: Thank you for your time, Rachel. In a nutshell, our app connects families who want their children to grow up bilingual with native-speaking students living nearby. | Cảm ơn chị Rachel đã dành thời gian. Tóm lại, ứng dụng của chúng tôi kết nối những gia đình muốn con lớn lên song ngữ với các sinh viên bản xứ sống gần đó. | レイチェルさん、お時間をいただきありがとうございます。一言で言うと、このアプリは子どもをバイリンガルに育てたい家庭と、近くに住むネイティブの学生をつなぎます。
Rachel: It's an appealing idea, but there are already plenty of tutoring platforms out there. What sets yours apart? | Ý tưởng hấp dẫn đấy, nhưng hiện đã có rất nhiều nền tảng gia sư. Ứng dụng của anh khác biệt ở điểm nào? | 魅力的なアイデアですが、家庭教師のプラットフォームはすでにたくさんあります。何が違うのですか？
Kenji: Most platforms focus on lessons. We focus on play. Our students join families for activities like cooking or visiting the park, so the language comes naturally. | Hầu hết các nền tảng tập trung vào bài học. Chúng tôi tập trung vào vui chơi. Sinh viên của chúng tôi tham gia cùng gia đình trong các hoạt động như nấu ăn hay đi công viên, nên ngôn ngữ đến một cách tự nhiên. | 多くのプラットフォームは授業が中心ですが、私たちは遊びが中心です。学生が料理や公園に行くといった活動に家族と参加するので、言葉が自然に身につきます。
Rachel: How do you deal with safety? Parents will understandably be cautious. | Anh xử lý vấn đề an toàn thế nào? Phụ huynh tất nhiên sẽ thận trọng. | 安全面はどうしていますか？親が慎重になるのは当然です。
Kenji: Every student goes through an ID check and an interview, and the first two sessions always take place with a parent present. | Mọi sinh viên đều phải qua kiểm tra giấy tờ và phỏng vấn, và hai buổi đầu tiên luôn có phụ huynh ở bên. | すべての学生が本人確認と面接を受け、最初の2回は必ず親が同席します。
Rachel: And what kind of traction have you had so far? | Đến nay các anh đã đạt được kết quả ban đầu thế nào? | これまでの実績はどうですか？
Kenji: We ran a three-month pilot in Yokohama with sixty families, and over eighty percent signed up again afterwards. | Chúng tôi đã chạy thử ba tháng ở Yokohama với sáu mươi gia đình, và hơn tám mươi phần trăm đăng ký tiếp sau đó. | 横浜で60家族を対象に3か月の試験運用を行い、その後8割以上が継続を申し込みました。
Rachel: That's encouraging. Send me your financial projections and let's set up a second meeting. | Thật đáng khích lệ. Hãy gửi cho tôi dự báo tài chính, rồi chúng ta sắp xếp một buổi gặp thứ hai. | 心強いですね。財務予測を送ってください。2回目の打ち合わせを設定しましょう。
`, `
What makes Kenji's app different? | It focuses on play and everyday activities. | It is cheaper than other apps. | It only offers online lessons. | It is designed for adult learners.
How does the app deal with safety? | ID checks, interviews and a parent at the first sessions | It only allows female students | Lessons happen only at school | It uses video calls only
What did the pilot show? | Over 80% of families signed up again. | Most families stopped using it. | Students preferred online lessons. | Sixty students left the programme.
`),
  DL("c1-dl-doctor", "c1", ["A frank talk with a doctor", "Trao đổi thẳng thắn với bác sĩ", "医師との率直な話"], "🩺", "Dr Patel=f, Kenji=m", `
Dr Patel: Your blood test results are back, Mr Mori. Nothing alarming, but your cholesterol is on the high side, and your blood pressure is borderline. | Kết quả xét nghiệm máu của anh Mori đã có. Không có gì đáng lo, nhưng cholesterol hơi cao, và huyết áp ở mức ranh giới. | 森さん、血液検査の結果が出ました。心配するほどではありませんが、コレステロールが高めで、血圧も境界域です。
Kenji: I suppose that doesn't come as a huge surprise. Work has been hectic, and I've let exercise slide. | Tôi đoán điều đó cũng không quá bất ngờ. Công việc bận rộn, và tôi đã lơ là việc tập thể dục. | まあ、驚きはしません。仕事が忙しくて、運動をさぼっていましたから。
Dr Patel: Many people in your situation are in the same boat. The good news is that small, consistent changes can make a real difference. | Rất nhiều người trong hoàn cảnh của anh cũng vậy. Tin tốt là những thay đổi nhỏ nhưng đều đặn có thể tạo ra khác biệt thực sự. | 同じような状況の方はたくさんいます。良い知らせは、小さな変化でも続ければ確かな効果があるということです。
Kenji: Such as? I'd rather avoid medication if I can. | Chẳng hạn như gì ạ? Nếu được, tôi muốn tránh dùng thuốc. | たとえば？できれば薬は避けたいのですが。
Dr Patel: At this stage, medication isn't necessary. I'd recommend thirty minutes of brisk walking most days, cutting back on salty and processed food, and drinking less alcohol. | Ở giai đoạn này thì chưa cần dùng thuốc. Tôi khuyên anh đi bộ nhanh ba mươi phút hầu hết các ngày, giảm đồ ăn mặn và đồ chế biến sẵn, và uống ít rượu bia hơn. | 今の段階では薬は必要ありません。ほぼ毎日30分の早歩き、塩分の多い食品や加工食品を減らすこと、お酒を控えることをおすすめします。
Kenji: Walking I can manage. I could get off the train a stop early on my way to work. | Đi bộ thì tôi làm được. Tôi có thể xuống tàu sớm hơn một ga trên đường đi làm. | 歩くのならできそうです。通勤のときに一駅手前で降りればいいですね。
Dr Patel: That's exactly the kind of change that sticks. Let's repeat the tests in three months and see where we are. | Đó chính là kiểu thay đổi dễ duy trì. Ba tháng nữa mình xét nghiệm lại để xem tình hình thế nào. | まさに続けやすい変化ですね。3か月後にもう一度検査して、様子を見ましょう。
`, `
What do the test results show? | Slightly high cholesterol and borderline blood pressure | A serious heart problem | Everything is perfect | Low blood sugar
Does Kenji need medication now? | No, not at this stage | Yes, starting today | Only if he stops exercising | Yes, for three months
How will Kenji add walking to his day? | Get off the train one stop early | Walk at lunchtime with colleagues | Join a gym | Walk his daughter to school
`),
  DL("c1-dl-neighbour-dispute", "c1", ["Settling a disagreement", "Giải quyết bất đồng với hàng xóm", "近所とのもめごとを解決する"], "🏘️", "Lan=f, Mr Hughes=m", `
Mr Hughes: Mrs Mori, I hope you don't mind me raising this, but the noise from your flat in the early mornings has been rather difficult. | Chị Mori, mong chị không phiền khi tôi nhắc chuyện này, nhưng tiếng ồn từ căn hộ nhà chị vào sáng sớm khá là khó chịu. | 森さん、こんなことを言って申し訳ないのですが、朝早くのお宅からの物音が少しつらくて。
Lan: Oh, I'm so sorry. I had no idea it carried that far. Is it the children running around? | Ôi, tôi rất xin lỗi. Tôi không biết tiếng lại vọng xa như vậy. Có phải do bọn trẻ chạy nhảy không ạ? | まあ、本当にすみません。そんなに響いているとは知りませんでした。子どもが走り回る音ですか？
Mr Hughes: Mostly, yes, from about six o'clock. I work night shifts, so I usually get home at five and try to sleep. | Phần lớn là vậy, từ khoảng sáu giờ. Tôi làm ca đêm, nên thường năm giờ mới về và cố gắng ngủ. | ええ、主に6時ごろからです。夜勤なので、5時ごろ帰って寝ようとしているんです。
Lan: That must be exhausting. Our daughter wakes up early, and to be honest, it's hard to keep her still. | Chắc hẳn anh mệt lắm. Con gái tôi dậy sớm, và thành thật mà nói, rất khó bắt cháu ngồi yên. | それはお疲れでしょう。娘は早起きで、正直なところ、じっとさせておくのが難しくて。
Mr Hughes: I completely understand; children will be children. I was wondering if there's anything that might soften the sound a little. | Tôi hoàn toàn hiểu, trẻ con thì vẫn là trẻ con. Tôi chỉ đang nghĩ liệu có cách nào giảm bớt tiếng ồn một chút không. | よくわかります。子どもは子どもですから。少しでも音を和らげる方法はないかと思いまして。
Lan: We could put a thick rug in the living room, and I'll try to keep her in her bedroom with quiet toys until eight. | Chúng tôi có thể trải một tấm thảm dày ở phòng khách, và tôi sẽ cố cho cháu chơi đồ chơi yên tĩnh trong phòng ngủ đến tám giờ. | リビングに厚いラグを敷けますし、8時までは静かなおもちゃで寝室で遊ばせるようにします。
Mr Hughes: That would be wonderful. And please let me know if anything from my side ever bothers you. | Như vậy thì tuyệt quá. Và nếu có điều gì từ phía tôi làm phiền chị, xin cứ cho tôi biết. | それはありがたいです。私のほうで何か気になることがあれば、遠慮なく言ってください。
Lan: Thank you for being so understanding. I'm glad you came to talk to me directly. | Cảm ơn anh đã thông cảm. Tôi mừng vì anh đã đến nói chuyện trực tiếp với tôi. | ご理解いただいてありがとうございます。直接話しに来てくださってよかったです。
`, `
Why is the noise a problem for Mr Hughes? | He works nights and sleeps in the morning. | He works from home. | He has a new baby. | He is studying for an exam.
What will Lan do? | Put down a rug and keep her daughter in the bedroom until eight | Move to another flat | Send her daughter to bed earlier | Ask the landlord for help
How does Lan feel about the conversation? | Glad he talked to her directly | Angry and upset | Embarrassed and unwilling to change | Surprised that he complained to the landlord
`),
];
