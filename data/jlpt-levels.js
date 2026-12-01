// 嚴格分級資料庫：零基礎入門（五十音） → JLPT N5 → N4 → N3 → N2 → N1
// 每個等級皆為獨立純淨內容，不混雜其他等級，並附專屬晉級考試題庫

export const LEVEL_ORDER = ['starter', 'N5', 'N4', 'N3', 'N2', 'N1'];

export const LEVEL_META = {
  starter: {
    id: 'starter',
    index: 0,
    label: '五十音入門',
    badge: '入門',
    nextId: 'N5',
    nextLabel: 'JLPT N5',
    tagline: '打好發音與讀寫地基（平假名・片假名・濁音・拗音・促音）',
    goal: '熟練 46 個清音與基礎發音規則，通過五十音晉級考即可解鎖 JLPT N5！',
    passScore: 4, // 5題答對4題(80%)
    totalQuestions: 5
  },
  N5: {
    id: 'N5',
    index: 1,
    label: 'JLPT N5',
    badge: 'JLPT N5',
    nextId: 'N4',
    nextLabel: 'JLPT N4',
    tagline: '初級入門：日常打招呼、基本名詞句、動詞ます形與旅遊點餐',
    goal: '能看懂平假名與基本漢字，聽懂緩慢的日常生活基本會話。',
    passScore: 4,
    totalQuestions: 5
  },
  N4: {
    id: 'N4',
    index: 2,
    label: 'JLPT N4',
    badge: 'JLPT N4',
    nextId: 'N3',
    nextLabel: 'JLPT N3',
    tagline: '初級進階：動詞變化（て形・ない形・可能形）、條件句與基礎敬語',
    goal: '能處理一般日常對話、表達原因與請求，並理解店員常用敬語。',
    passScore: 4,
    totalQuestions: 5
  },
  N3: {
    id: 'N3',
    index: 3,
    label: 'JLPT N3',
    badge: 'JLPT N3',
    nextId: 'N2',
    nextLabel: 'JLPT N2',
    tagline: '中級橋樑：日常深度表達、被動/使役、推測與文章主旨閱讀',
    goal: '能理解日常生活較自然的語速對話，閱讀一般報導摘要與日常書信。',
    passScore: 4,
    totalQuestions: 5
  },
  N2: {
    id: 'N2',
    index: 4,
    label: 'JLPT N2',
    badge: 'JLPT N2',
    nextId: 'N1',
    nextLabel: 'JLPT N1',
    tagline: '中高級實務：商務職場、新聞評論、書面語法與邏輯連接詞',
    goal: '能閱讀報紙雜誌與商業文件，聽懂正常語速的新聞與職場討論。',
    passScore: 4,
    totalQuestions: 5
  },
  N1: {
    id: 'N1',
    index: 5,
    label: 'JLPT N1',
    badge: 'JLPT N1',
    nextId: null,
    nextLabel: '日文 N1 大師',
    tagline: '最高級精通：抽象論述、精密書面語法、高階慣用語與嚴謹敬語',
    goal: '能深度理解複雜論理文章、文學評論與高度語境化的母語者對話。',
    passScore: 4,
    totalQuestions: 5
  }
};

export const JLPT_CURRICULUM = {
  N5: {
    vocab: [
      { jp: 'おはようございます', kana: 'おはようございます', romaji: 'ohayou gozaimasu', zh: '早安（禮貌）', accent: 7 },
      { jp: 'こんにちは', kana: 'こんにちは', romaji: 'konnichiwa', zh: '你好／午安', accent: 5 },
      { jp: 'ありがとうございます', kana: 'ありがとうございます', romaji: 'arigatou gozaimasu', zh: '非常謝謝', accent: 2 },
      { jp: 'すみません', kana: 'すみません', romaji: 'sumimasen', zh: '不好意思／請問', accent: 4 },
      { jp: '水', kana: 'みず', romaji: 'mizu', zh: '水', accent: 0 },
      { jp: 'お茶', kana: 'おちゃ', romaji: 'ocha', zh: '茶', accent: 0 },
      { jp: '駅', kana: 'えき', romaji: 'eki', zh: '車站', accent: 1 },
      { jp: '今日', kana: 'きょう', romaji: 'kyou', zh: '今天', accent: 1 },
      { jp: '明日', kana: 'あした', romaji: 'ashita', zh: '明天', accent: 3 },
      { jp: '食べる', kana: 'たべる', romaji: 'taberu', zh: '吃', accent: 2 },
      { jp: '飲む', kana: 'のむ', romaji: 'nomu', zh: '喝', accent: 1 },
      { jp: '美味しい', kana: 'おいしい', romaji: 'oishii', zh: '好吃的', accent: 3 }
    ],
    grammar: [
      {
        title: 'A は B です（肯定名詞句）',
        pattern: '主詞 + は + 名詞 + です',
        explanation: '「は」當主題助詞時唸作 wa，「です」放在句尾表示禮貌的「是」。',
        examples: [
          { jp: 'わたしは たいわんじん です。', romaji: 'watashi wa taiwanjin desu.', zh: '我是台灣人。' },
          { jp: 'これは わたしの ほん です。', romaji: 'kore wa watashi no hon desu.', zh: '這是我的書。' }
        ]
      },
      {
        title: '〜ですか（疑問句）',
        pattern: '句子 + か',
        explanation: '在「です」後面加上「か」，語調微揚即成為疑問句。',
        examples: [
          { jp: 'トイレは どこ ですか。', romaji: 'toire wa doko desu ka.', zh: '請問廁所在哪裡？' },
          { jp: 'これは いくら ですか。', romaji: 'kore wa ikura desu ka.', zh: '請問這個多少錢？' }
        ]
      },
      {
        title: '〜を ください（禮貌點餐／請求物品）',
        pattern: '名詞 + を + ください',
        explanation: '向對方索取具體物品時使用，「を」唸作 o。',
        examples: [
          { jp: 'みずを ください。', romaji: 'mizu o kudasai.', zh: '請給我水。' },
          { jp: 'メニューを ください。', romaji: 'menyuu o kudasai.', zh: '請給我菜單。' }
        ]
      },
      {
        title: '〜を [動詞]ます（動作與受詞）',
        pattern: '受詞 + を + 動詞ます形',
        explanation: '日文動詞放在句尾，「を」標示動作作用的對象。',
        examples: [
          { jp: 'すしを たべます。', romaji: 'sushi o tabemasu.', zh: '吃壽司。' },
          { jp: 'にほんごを べんきょうします。', romaji: 'nihongo o benkyoushimasu.', zh: '學日文。' }
        ]
      }
    ],
    dialogue: {
      title: 'N5 實戰會話：初次見面自我介紹',
      desc: '完全使用 N5 基礎句型的初次見面招呼。',
      lines: [
        { speaker: 'A（你）', jp: 'はじめまして。わたしは たいわんじん です。', romaji: 'hajimemashite. watashi wa taiwanjin desu.', zh: '初次見面。我是台灣人。' },
        { speaker: 'B（日本朋友）', jp: 'はじめまして。にほんごが じょうず ですね。', romaji: 'hajimemashite. nihongo ga jouzu desu ne.', zh: '初次見面。你的日文很好呢。' },
        { speaker: 'A（你）', jp: 'いいえ、まだ べんきょうちゅう です。よろしく おねがいします。', romaji: 'iie, mada benkyouchuu desu. yoroshiku onegaishimasu.', zh: '沒有啦，還在學習中。請多多指教。' }
      ]
    },
    exam: [
      {
        q: '請問「我是學生」的日文助詞空格應填入？\nわたし（　）がくせい です。',
        speak: 'わたしは がくせい です',
        options: ['は', 'を', 'に', 'で'],
        answerIndex: 0,
        explain: '「は」當作主題助詞唸作 wa，用來標示主詞「わたし（我）」。'
      },
      {
        q: '請聽發音，選出正確的中文意思：',
        speak: 'みずを ください',
        options: ['請給我水', '這是車站', '明天見', '請問多少錢'],
        answerIndex: 0,
        explain: '「みずを ください (mizu o kudasai)」意思是「請給我水」。'
      },
      {
        q: '日文「いくら ですか」是什麼意思？',
        speak: 'いくら ですか',
        options: ['在哪裡？', '多少錢？', '現在幾點？', '你是誰？'],
        answerIndex: 1,
        explain: '「いくら (ikura)」詢問價格，整句是「請問多少錢？」。'
      },
      {
        q: '「吃壽司」的正確助詞是哪一個？\nすし（　）たべます。',
        speak: 'すしを たべます',
        options: ['の', 'か', 'を', 'は'],
        answerIndex: 2,
        explain: '受詞後面搭配他動詞「たべます（吃）」時使用助詞「を」。'
      },
      {
        q: '請聽發音「あした」，選出正確的意思：',
        speak: 'あした',
        options: ['昨天', '今天', '明天', '每天'],
        answerIndex: 2,
        explain: '「あした（明日）」的意思是「明天」。'
      },
      {
        q: '日文「わたしの なまえ」中的「の」代表什麼？',
        speak: 'わたしの なまえ',
        options: ['的（所有格）', '嗎（疑問）', '在（地點）', '和（並列）'],
        answerIndex: 0,
        explain: '「の」連接兩個名詞，相當於中文的「的」，整句為「我的名字」。'
      }
    ]
  },

  N4: {
    vocab: [
      { jp: '空港', kana: 'くうこう', romaji: 'kuukou', zh: '機場', accent: 0 },
      { jp: '約束', kana: 'やくそく', romaji: 'yakusoku', zh: '約定', accent: 0 },
      { jp: '準備', kana: 'じゅんび', romaji: 'junbi', zh: '準備', accent: 1 },
      { jp: '経験', kana: 'けいけん', romaji: 'keiken', zh: '經驗', accent: 0 },
      { jp: '説明', kana: 'せつめい', romaji: 'setsumei', zh: '說明', accent: 0 },
      { jp: 'お会計', kana: 'おかいけい', romaji: 'okaikei', zh: '結帳', accent: 0 },
      { jp: 'お疲れ様です', kana: 'おつかれさまです', romaji: 'otsukaresama desu', zh: '辛苦了', accent: 0 },
      { jp: 'かしこまりました', kana: 'かしこまりました', romaji: 'kashikomarimashita', zh: '好的，明白了（敬語）', accent: 6 },
      { jp: '間に合う', kana: 'まにあう', romaji: 'maniau', zh: '趕得上／來得及', accent: 3 },
      { jp: '調べる', kana: 'しらべる', romaji: 'shiraberu', zh: '調查／查詢', accent: 3 },
      { jp: '安心する', kana: 'あんしんする', romaji: 'anshin suru', zh: '放心／安心', accent: 0 },
      { jp: '特別', kana: 'とくべつ', romaji: 'tokubetsu', zh: '特別的', accent: 0 }
    ],
    grammar: [
      {
        title: '〜ても いいですか（徵求許可）',
        pattern: '動詞て形 + も いいですか',
        explanation: '禮貌地詢問對方「可以做……嗎？」，N4 必考句型！',
        examples: [
          { jp: 'ここで しゃしんを とっても いいですか。', romaji: 'koko de shashin o tottemo ii desu ka.', zh: '請問可以在這裡拍照嗎？' },
          { jp: 'すこし やすんでも いいですか。', romaji: 'sukoshi yasundemo ii desu ka.', zh: '請問可以稍微休息一下嗎？' }
        ]
      },
      {
        title: '〜なければ なりません（必須……）',
        pattern: '動詞ない形去い + ければ なりません',
        explanation: '表達義務或必要性「不得不做……、必須做……」。',
        examples: [
          { jp: 'あした はやく おきなければ なりません。', romaji: 'ashita hayaku okinakereba narimasen.', zh: '明天必須早起。' },
          { jp: 'くすりを のまなければ なりません。', romaji: 'kusuri o nomanakereba narimasen.', zh: '必須吃藥。' }
        ]
      },
      {
        title: '〜ことが できます（可能表達：會／能夠）',
        pattern: '動詞辭書形 + ことが できます',
        explanation: '表達具備某種能力或在某條件下能夠做到某事。',
        examples: [
          { jp: 'わたしは にほんごを はなすことが できます。', romaji: 'watashi wa nihongo o hanasu koto ga dekimasu.', zh: '我會說日文。' },
          { jp: 'カードで はらうことが できますか。', romaji: 'kaado de harau koto ga dekimasu ka.', zh: '請問可以刷卡付款嗎？' }
        ]
      },
      {
        title: '〜たら（假設條件：如果……的話）',
        pattern: '動詞た形 + ら',
        explanation: '最常用的假設句型，表示「如果發生前項條件，就會……」。',
        examples: [
          { jp: 'あめが ふったら、いえに います。', romaji: 'ame ga futtara, ie ni imasu.', zh: '如果下雨的話，就待在家裡。' },
          { jp: 'にほんへ いったら、ラーメンを たべたいです。', romaji: 'nihon e ittara, raamen o tabetai desu.', zh: '如果去日本的話，想吃拉麵。' }
        ]
      }
    ],
    dialogue: {
      title: 'N4 實戰會話：超商與餐廳禮貌應對',
      desc: '練習聽懂店員敬語以及使用「〜てもいいですか」詢問。',
      lines: [
        { speaker: '店員', jp: 'いらっしゃいませ。ふくろは ごりよう ですか。', romaji: 'irasshaimase. fukuro wa goriyou desu ka.', zh: '歡迎光臨。請問需要塑膠袋嗎？' },
        { speaker: '你', jp: 'いいえ、だいじょうぶです。カードで はらっても いいですか。', romaji: 'iie, daijoubu desu. kaado de harattemo ii desu ka.', zh: '不用了沒關係。請問可以刷卡嗎？' },
        { speaker: '店員', jp: 'かしこまりました。こちらに タッチを おねがいいたします。', romaji: 'kashikomarimashita. kochira ni tacchi o onegai itashimasu.', zh: '好的明白了。請在這裡感應付款。' }
      ]
    },
    exam: [
      {
        q: '「請問可以在這裡拍照嗎？」空格應選哪一個？\nここで しゃしんを（　）いいですか。',
        speak: 'ここで しゃしんを とっても いいですか',
        options: ['とっても', 'とるから', 'とったら', 'とらない'],
        answerIndex: 0,
        explain: '「動詞て形 + もいいですか」表示徵求許可「可以……嗎？」。'
      },
      {
        q: '請聽發音，選出正確的意思：',
        speak: 'くうこう',
        options: ['公園', '機場', '醫院', '圖書館'],
        answerIndex: 1,
        explain: '「空港（くうこう / kuukou）」是 N4 必背單字「機場」。'
      },
      {
        q: '「如果下雨的話就不出門」應使用哪個假設形？\nあめが（　）、でかけません。',
        speak: 'あめが ふったら、でかけません',
        options: ['ふって', 'ふったら', 'ふりながら', 'ふりたい'],
        answerIndex: 1,
        explain: '「動詞た形 + ら」表示假設條件「如果……的話」。'
      },
      {
        q: '店員說「かしこまりました」是什麼意思？',
        speak: 'かしこまりました',
        options: ['不好意思賣完了', '好的，明白了（敬語）', '請再說一次', '謝謝光臨'],
        answerIndex: 1,
        explain: '「かしこまりました」是服務業最常用的謙讓敬語「好的，明白了」。'
      },
      {
        q: '「明天必須早起」正確的文法接續是？\nあした はやく（　）なりません。',
        speak: 'あした はやく おきなければ なりません',
        options: ['おきても', 'おきなければ', 'おきたら', 'おきることに'],
        answerIndex: 1,
        explain: '「〜なければなりません」表示「必須……」。'
      }
    ]
  },

  N3: {
    vocab: [
      { jp: '影響', kana: 'えいきょう', romaji: 'eikyou', zh: '影響', accent: 0 },
      { jp: '解決', kana: 'かいけつ', romaji: 'kaiketsu', zh: '解決', accent: 0 },
      { jp: '確認', kana: 'かくにん', romaji: 'kakunin', zh: '確認', accent: 0 },
      { jp: '印象', kana: 'いんしょう', romaji: 'inshou', zh: '印象', accent: 0 },
      { jp: '習慣', kana: 'しゅうかん', romaji: 'shuukan', zh: '習慣', accent: 0 },
      { jp: '表現', kana: 'ひょうげん', romaji: 'hyougen', zh: '表現／表達方式', accent: 3 },
      { jp: '断る', kana: 'ことわる', romaji: 'kotowaru', zh: '拒絕', accent: 3 },
      { jp: '諦める', kana: 'あきらめる', romaji: 'akirameru', zh: '放棄', accent: 4 },
      { jp: '増える', kana: 'ふえる', romaji: 'fueru', zh: '增加', accent: 2 },
      { jp: '減る', kana: 'へる', romaji: 'heru', zh: '減少', accent: 0 },
      { jp: '意外', kana: 'いがい', romaji: 'igai', zh: '意外的', accent: 0 },
      { jp: '実際', kana: 'じっさい', romaji: 'jissai', zh: '實際上', accent: 0 }
    ],
    grammar: [
      {
        title: '〜おかげで / 〜せいで（多虧…… / 都怪……）',
        pattern: '普通形 / 名詞の + おかげで（正向）／ せいで（負向）',
        explanation: '「おかげで」表達感謝的好結果；「せいで」表達抱怨的壞結果，N3 超高頻考點！',
        examples: [
          { jp: 'せんせいの おかげで、ごうかく できました。', romaji: 'sensei no okage de, goukaku dekimashita.', zh: '多虧老師的幫忙，才能合格。' },
          { jp: 'あめの せいで、しあいが ちゅうしに なりました。', romaji: 'ame no sei de, shiai ga chuushi ni narimashita.', zh: '都怪下雨，比賽中止了。' }
        ]
      },
      {
        title: '〜ことにする（個人決定……）',
        pattern: '動詞辭書形 / ない形 + ことにする',
        explanation: '表達出於自己的意志所做的決定。',
        examples: [
          { jp: 'まいにち 15ふん にほんごを べんきょうする ことにします。', romaji: 'mainichi juugofun nihongo o benkyou suru koto ni shimasu.', zh: '我決定每天學習 15 分鐘日文。' },
          { jp: 'きょうは おさけを のまない ことにしました。', romaji: 'kyou wa osake o nomanai koto ni shimashita.', zh: '我決定今天不喝酒。' }
        ]
      },
      {
        title: '〜はずだ（理應……／照理說……）',
        pattern: '普通形 / 名詞の + はずだ',
        explanation: '根據客觀根據或常識所做出的高度確信推測。',
        examples: [
          { jp: 'かれは もう えきに ついた はずです。', romaji: 'kare wa mou eki ni tsuita hazu desu.', zh: '他照理說應該已經到車站了。' },
          { jp: 'きのう メールを おくったので、しっている はずです。', romaji: 'kinou meeru o okutta node, shitte iru hazu desu.', zh: '昨天寄了信，所以他應該知道才對。' }
        ]
      },
      {
        title: '〜ようにする（盡量做到……）',
        pattern: '動詞辭書形 / ない形 + ようにする',
        explanation: '表達為了養成好習慣或達成目標而持續努力做到某事。',
        examples: [
          { jp: 'できるだけ やさいを たべる ようにしています。', romaji: 'dekiru dake yasai o taberu you ni shite imasu.', zh: '我盡量保持多吃蔬菜。' },
          { jp: 'ちこく しない ようにします。', romaji: 'chikoku shinai you ni shimasu.', zh: '我會盡量不遲到。' }
        ]
      }
    ],
    dialogue: {
      title: 'N3 實戰會話：討論學習習慣與目標',
      desc: '練習運用「〜ようにしている」、「〜おかげで」自然表達想法。',
      lines: [
        { speaker: '朋友', jp: 'さいきん、にほんごが すごく うまく なりましたね！', romaji: 'saikin, nihongo ga sugoku umaku narimashita ne!', zh: '你最近日文進步好多喔！' },
        { speaker: '你', jp: 'ありがとう！まいにち こえに だして れんしゅうする ようにしているんです。', romaji: 'arigatou! mainichi koe ni dashite renshuu suru you ni shite iru ndesu.', zh: '謝謝！我每天都盡量保持大聲唸出來練習。' },
        { speaker: '朋友', jp: 'その しゅうかんの おかげで、はつおんも とても しぜん ですね。', romaji: 'sono shuukan no okage de, hatsuon mo totemo shizen desu ne.', zh: '多虧這個習慣，你的發音也非常自然呢。' }
      ]
    },
    exam: [
      {
        q: '「多虧了大家的幫忙，工作順利完成了」應填入？\nみんなの（　）、しごとが ぶじに おわりました。',
        speak: 'みんなの おかげで、しごとが ぶじに おわりました',
        options: ['せいで', 'おかげで', 'わりに', 'かわりに'],
        answerIndex: 1,
        explain: '正向的好結果表示感謝時用「おかげで」；負面結果才用「せいで」。'
      },
      {
        q: '請聽發音「あきらめる」，選出正確的中文意思：',
        speak: 'あきらめる',
        options: ['拒絕', '確認', '放棄', '解決'],
        answerIndex: 2,
        explain: '「諦める（あきらめる）」意思是「放棄」。'
      },
      {
        q: '「他昨天說會來，照理說應該快到了」應選？\nかれは もうすぐ くる（　）です。',
        speak: 'かれは もうすぐ くる はずです',
        options: ['はず', 'せいで', 'ばかり', 'ほど'],
        answerIndex: 0,
        explain: '「〜はずだ」表示根據客觀線索推論「照理說應該……」。'
      },
      {
        q: '「為了健康，我盡量每天走路」空格應選？\nけんこうのために、まいにち あるく（　）います。',
        speak: 'けんこうのために、まいにち あるく ようにして います',
        options: ['ことに されて', 'ように して', 'はず に', 'おかげ で'],
        answerIndex: 1,
        explain: '「〜ようにしている」表示平常盡量養成某個好習慣。'
      },
      {
        q: '「斷る（ことわる）」的意思是？',
        speak: 'ことわる',
        options: ['增加', '減少', '拒絕', '影響'],
        answerIndex: 2,
        explain: '「断る（ことわる）」為 N3 核心動詞「拒絕」。'
      }
    ]
  },

  N2: {
    vocab: [
      { jp: '傾向', kana: 'けいこう', romaji: 'keikou', zh: '傾向／趨勢', accent: 0 },
      { jp: '検討', kana: 'けんとう', romaji: 'kentou', zh: '研討／仔細評估', accent: 0 },
      { jp: '把握', kana: 'はあく', romaji: 'haaku', zh: '掌握／了解透徹', accent: 0 },
      { jp: '貢献', kana: 'こうけん', romaji: 'kouken', zh: '貢獻', accent: 0 },
      { jp: '対象', kana: 'たいしょう', romaji: 'taishou', zh: '對象', accent: 0 },
      { jp: '効率', kana: 'こうりつ', romaji: 'kouritsu', zh: '效率', accent: 0 },
      { jp: '維持', kana: 'いじ', romaji: 'iji', zh: '維持', accent: 1 },
      { jp: '前提', kana: 'ぜんてい', romaji: 'zentei', zh: '前提', accent: 0 },
      { jp: '実施する', kana: 'じっしする', romaji: 'jisshi suru', zh: '實施／執行', accent: 0 },
      { jp: '指摘する', kana: 'してきする', romaji: 'shiteki suru', zh: '指出（問題等）', accent: 0 },
      { jp: '不可欠', kana: 'ふかけつ', romaji: 'fukaketsu', zh: '不可或缺的', accent: 2 },
      { jp: '次第に', kana: 'しだいに', romaji: 'shidai ni', zh: '漸漸地', accent: 0 }
    ],
    grammar: [
      {
        title: '〜にもかかわらず（儘管……卻……）',
        pattern: '名詞・な形容詞語幹 / 普通形 + にもかかわらず',
        explanation: '書面或正式場合常用的逆接句型，相當於「雖然……但是卻……」。',
        examples: [
          { jp: 'おおあめ にもかかわらず、おおぜいの ひとが あつまった。', romaji: 'ooame ni mo kakawarazu, oozei no hito ga atsumatta.', zh: '儘管下著大雨，還是聚集了很多人。' },
          { jp: 'いそがしい にもかかわらず、きてくださり ありがとうございます。', romaji: 'isogashii ni mo kakawarazu, kite kudasari arigatou gozaimasu.', zh: '感謝您在百忙之中抽空前來。' }
        ]
      },
      {
        title: '〜にしたがって（隨著……）',
        pattern: '動詞辭書形 / 名詞 + にしたがって',
        explanation: '表示隨著前項的變化，後項也跟著產生相應變化。',
        examples: [
          { jp: 'としを とる にしたがって、けんこうへの いしきが たかまる。', romaji: 'toshi o toru ni shitagatte, kenkou e no ishiki ga takamaru.', zh: '隨著年齡增長，對健康的意識也跟著提高。' },
          { jp: 'AIの はってん にしたがって、はたらきかたも かわってきた。', romaji: 'AI no hatten ni shitagatte, hatarakikata mo kawatte kita.', zh: '隨著 AI 的發展，工作型態也隨之改變。' }
        ]
      },
      {
        title: '〜わけではない（並非……）',
        pattern: '普通形（な形+な / 名詞+の）+ わけではない',
        explanation: '用來部分否定，澄清對方可能的誤解：「並不是說完全……」。',
        examples: [
          { jp: 'にほんごが きらいな わけではありません。', romaji: 'nihongo ga kirai na wake dewa arimasen.', zh: '我並不是討厭日文。' },
          { jp: 'たかいものが かならず いい わけではない。', romaji: 'takai mono ga kanarazu ii wake dewa nai.', zh: '貴的東西並非一定就是好的。' }
        ]
      },
      {
        title: '〜ざるをえない（不得不……）',
        pattern: '動詞ない形去ない + ざるをえない（する→せざるをえない）',
        explanation: '雖然內心不願意，但因為客觀情勢所逼而「不得不……」。',
        examples: [
          { jp: 'たいふうのため、イベントを ちゅうし せざるをえない。', romaji: 'taifuu no tame, ibento o chuushi sezaru o enai.', zh: '因為颱風的關係，活動不得不中止。' },
          { jp: 'じょうきょうを みると、けいかくを へんこう せざるをえない。', romaji: 'joukyou o miru to, keikaku o henkou sezaru o enai.', zh: '看這個狀況，不得不修改計畫。' }
        ]
      }
    ],
    dialogue: {
      title: 'N2 實戰會話：職場專案進度檢討',
      desc: '真實日本職場與新聞中常見的 N2 表達方式。',
      lines: [
        { speaker: '主管', jp: 'あたらしい システムの どうにゅうに ついて、けんとうは すすんでいますか。', romaji: 'atarashii shisutemu no dounyuu ni tsuite, kentou wa susunde imasu ka.', zh: '關於新系統的導入，評估進行得如何了？' },
        { speaker: '你', jp: 'はい。コストが かかる にもかかわらず、こうりつが おおきく かいぜんされる けいこうが あります。', romaji: 'hai. kosuto ga kakaru ni mo kakawarazu, kouritsu ga ookiku kaizen sareru keikou ga arimasu.', zh: '是的。儘管需要花費成本，但效率呈現大幅改善的趨勢。' },
        { speaker: '主管', jp: 'なるほど。では、リスクを はあくした うえで、じっしを すすめましょう。', romaji: 'naruhodo. dewa, risuku o haaku shita ue de, jisshi o susumemashou.', zh: '原來如此。那麼在充分掌握風險之後，就推進實施吧。' }
      ]
    },
    exam: [
      {
        q: '「儘管下大雨，他還是準時來了」最正式的連接詞是？\nおおあめ（　）、かれは じかんどおりに きた。',
        speak: 'おおあめ にもかかわらず、かれは じかんどおりに きた',
        options: ['にしたがって', 'にもかかわらず', 'わけではない', 'おかげで'],
        answerIndex: 1,
        explain: '「〜にもかかわらず」為 N2 必考正式逆接「儘管……卻……」。'
      },
      {
        q: '請聽發音「はあく」，選出正確的漢字與意思：',
        speak: 'はあく',
        options: ['把握（掌握了解）', '傾向（趨勢）', '貢獻（貢獻）', '維持（維持）'],
        answerIndex: 0,
        explain: '「把握（はあく）」意思是「充分掌握、理解」。'
      },
      {
        q: '「貴的東西並非一定比較好」空格應選？\nたかいものが かならずしも いい（　）。',
        speak: 'たかいものが かならずしも いい わけではない',
        options: ['ざるをえない', 'わけではない', 'にしたがって', 'にすぎない'],
        answerIndex: 1,
        explain: '「かならずしも〜わけではない」是 N2 經典固定搭配「未必……、並非一定……」。'
      },
      {
        q: '「因為預算不足，不得不中止計畫」應選？\nよさんぶそくのため、けいかくを ちゅうし（　）。',
        speak: 'よさんぶそくのため、けいかくを ちゅうし せざるをえない',
        options: ['せざるをえない', 'するわけではない', 'するおかげだ', 'してもいい'],
        answerIndex: 0,
        explain: '「せざるをえない」為「する」接「ざるをえない」的特殊變化，意為「不得不……」。'
      },
      {
        q: '「隨著時代變化，價值觀也跟著改變」應選？\nじだいが かわる（　）、かちかんも かわっていく。',
        speak: 'じだいが かわる にしたがって、かちかんも かわっていく',
        options: ['にもかかわらず', 'にしたがって', 'せいで', 'わけではない'],
        answerIndex: 1,
        explain: '「〜にしたがって」表示「隨著前項變化，後項也隨之變化」。'
      }
    ]
  },

  N1: {
    vocab: [
      { jp: '網羅', kana: 'もうら', romaji: 'moura', zh: '網羅／全面涵蓋', accent: 1 },
      { jp: '懸念', kana: 'けねん', romaji: 'kenen', zh: '擔憂／顧慮', accent: 1 },
      { jp: '顕著', kana: 'けんちょ', romaji: 'kencho', zh: '顯著的／明顯的', accent: 1 },
      { jp: '妥当', kana: 'だとう', romaji: 'datou', zh: '妥當／合情合理', accent: 0 },
      { jp: '模索', kana: 'もさく', romaji: 'mosaku', zh: '摸索／探尋出路', accent: 0 },
      { jp: '翻弄', kana: 'ほんろう', romaji: 'honrou', zh: '擺布／玩弄', accent: 0 },
      { jp: '培う', kana: 'つちかう', romaji: 'tsuchikau', zh: '培養／累積（實力・信賴）', accent: 3 },
      { jp: '講じる', kana: 'こうじる', romaji: 'koujiru', zh: '採取（對策・措施）', accent: 0 },
      { jp: '鑑みる', kana: 'かんがみる', romaji: 'kangamiru', zh: '鑑於／借鏡', accent: 3 },
      { jp: '余儀なくされる', kana: 'よぎなくされる', romaji: 'yoginaku sareru', zh: '被迫（不得不）', accent: 5 },
      { jp: 'あえて', kana: 'あえて', romaji: 'aete', zh: '刻意／敢於', accent: 1 },
      { jp: '一概に', kana: 'いちがいに', romaji: 'ichigai ni', zh: '一概而論地（常接否定）', accent: 3 }
    ],
    grammar: [
      {
        title: '〜を余儀なくされる（被迫不得不……）',
        pattern: '名詞 + を余儀なくされる',
        explanation: '比 N2「ざるをえない」更正式的新聞／書面語，表示因外部不可抗力而被迫採取某行動。',
        examples: [
          { jp: 'さいがいにより、おおきな けいかくの みなおしを よぎなくされた。', romaji: 'saigai ni yori, ookina keikaku no minaoshio yoginaku sareta.', zh: '因災害之故，被迫大幅重新檢視計畫。' },
          { jp: 'しじょうの きゅうへんで、てったいを よぎなくされた。', romaji: 'shijou no kyuuhen de, tettai o yoginaku sareta.', zh: '因市場劇變，被迫撤出。' }
        ]
      },
      {
        title: '〜に鑑みて（鑑於……）',
        pattern: '名詞 + に鑑みて / に鑑み',
        explanation: '考量過去的先例、現狀或嚴重性而做出判斷，N1 閱讀與公文高頻句型。',
        examples: [
          { jp: 'かこの じれいに かんがみて、たいさくを こうじる ひつようが ある。', romaji: 'kako no jirei ni kangamite, taisaku o koujiru hitsuyou ga aru.', zh: '鑑於過去的案例，有必要採取對策。' },
          { jp: 'こんかいの けっかに かんがみ、ほうしんを あらためる。', romaji: 'konkai no kekka ni kangami, houshin o aratameru.', zh: '鑑於本次結果，調整方針。' }
        ]
      },
      {
        title: '〜ないとも限らない（未必不會……／說不定會……）',
        pattern: '動詞・形容詞ない形 + とも限らない',
        explanation: '雙重否定表達「不能斷言絕對不會發生」，常用於提醒潛在風險。',
        examples: [
          { jp: 'どんなに じゅんびしても、しっぱい しないとも かぎらない。', romaji: 'donna ni junbi shitemo, shippai shinai to mo kagiranai.', zh: '無論準備得多充分，也未必不會失敗。' },
          { jp: 'おなじ もんだいが ふたたび おきないとも かぎらない。', romaji: 'onaji mondai ga futatabi okinai to mo kagiranai.', zh: '同樣的問題難保不會再度發生。' }
        ]
      },
      {
        title: '〜に至っては（至於……更是……）',
        pattern: '名詞 + に至っては',
        explanation: '舉出一個極端的例子加以強調，多半帶有驚訝或批評語氣。',
        examples: [
          { jp: 'さいきんの ぶっかじょうしょうは ひどく、しょくりょうひんに いたっては 2ばいに なった。', romaji: 'saikin no bukka joushou wa hidoku, shokuryouhin ni itatte wa nibai ni natta.', zh: '最近的物價上漲很嚴重，至於食品類更是漲到兩倍。' },
          { jp: 'かれに いたっては、かいぎに いちども しゅっせき していない。', romaji: 'kare ni itatte wa, kaigi ni ichido mo shusseki shite inai.', zh: '至於他，連一次會議都沒有出席過。' }
        ]
      }
    ],
    dialogue: {
      title: 'N1 實戰會話：高階策略與風險評估會議',
      desc: '精準運用 N1 詞彙與書面級論理句型的專業討論。',
      lines: [
        { speaker: '顧問', jp: 'こんかいの ぎじゅつかくしんは、さんぎょうぜんたいに けんちょな へんかを もたらしています。', romaji: 'konkai no gijutsu kakushin wa, sangyou zentai ni kencho na henka o motarashite imasu.', zh: '本次的技術革新，為整個產業帶來了顯著的變化。' },
        { speaker: '你', jp: 'たしかに そうですね。かこの じれいに かんがみて、あらたな たいさくを こうじる ひつようが あります。', romaji: 'tashika ni sou desu ne. kako no jirei ni kangamite, aratana taisaku o koujiru hitsuyou ga arimasu.', zh: '確實如此。鑑於過去的案例，我們有必要採取新的對策。' },
        { speaker: '顧問', jp: 'ええ。よそうがいの リスクが おきないとも かぎりませんから、しんちょうに もさく しましょう。', romaji: 'ee. yosougai no risuku ga okinai to mo kagirimasen kara, shinchou ni mosaku shimashou.', zh: '沒錯。因為難保不會發生意料之外的風險，讓我們審慎摸索出路吧。' }
      ]
    },
    exam: [
      {
        q: '「鑑於過去的事故，我們制定了新對策」空格應選？\nかこの じこ（　）、あらたな たいさくを こうじた。',
        speak: 'かこの じこに かんがみて、あらたな たいさくを こうじた',
        options: ['にいたっては', 'にかんがみて', 'ともかぎらない', 'をよぎなくされ'],
        answerIndex: 1,
        explain: '「〜に鑑みて（かんがみて）」表示「鑑於……、考量……」。'
      },
      {
        q: '請聽發音「つちかう」，選出正確的意思：',
        speak: 'つちかう',
        options: ['放棄', '培養／累積（實力・信賴）', '擔憂', '擺布'],
        answerIndex: 1,
        explain: '「培う（つちかう）」是 N1 高頻動詞，意為長期培養、累積實力或信賴。'
      },
      {
        q: '「因為經營惡化，被迫關閉店面」應填入？\nけいえいあっかにより、へいてん（　）。',
        speak: 'けいえいあっかにより、へいてんを よぎなくされた',
        options: ['をよぎなくされた', 'にかんがみた', 'にいたっては', 'ないともかぎらない'],
        answerIndex: 0,
        explain: '「〜を余儀なくされる」表示「因情勢所迫而不得不……」。'
      },
      {
        q: '「就算經驗豐富，也難保不會出錯」應選？\nどんな ベテランでも、ミスを し（　）。',
        speak: 'どんな ベテランでも、ミスを しないとも かぎらない',
        options: ['ないともかぎらない', 'をよぎなくされる', 'にかんがみて', 'にいたっては'],
        answerIndex: 0,
        explain: '「〜ないとも限らない」表示「未必不會……、說不定會……」。'
      },
      {
        q: '日文「懸念（けねん）」的意思是？',
        speak: 'けねん',
        options: ['全面網羅', '顯著成果', '擔憂／顧慮', '妥當合理'],
        answerIndex: 2,
        explain: '「懸念（けねん）」在新聞與商業日文中極常出現，意為「擔憂、顧慮」。'
      }
    ]
  }
};
