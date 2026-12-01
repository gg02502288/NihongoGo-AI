// 零基礎五十音完整資料庫（清音、濁音、半濁音、拗音、促音與長音規則）

export const KANA_ROWS = [
  { id: 'a', label: 'あ行', desc: '最基礎的 5 個母音，日文發音的基石' },
  { id: 'ka', label: 'か行', desc: '子音 k + 母音，發音清脆不送氣過度' },
  { id: 'sa', label: 'さ行', desc: '子音 s + 母音，注意 し 唸作 shi' },
  { id: 'ta', label: 'た行', desc: '子音 t + 母音，注意 ち(chi)、つ(tsu)' },
  { id: 'na', label: 'な行', desc: '子音 n + 母音，帶有輕微鼻音' },
  { id: 'ha', label: 'は行', desc: '子音 h + 母音，注意 ふ(fu) 不咬下唇' },
  { id: 'ma', label: 'ま行', desc: '子音 m + 母音，雙唇閉合後發出' },
  { id: 'ya', label: 'や行', desc: '只有 3 個音：や、ゆ、よ' },
  { id: 'ra', label: 'ら行', desc: '舌尖輕彈上顎，介於中文 L 與 R 之間' },
  { id: 'wa', label: 'わ行', desc: 'わ、を(助詞用) 以及鼻音 ん' }
];

export const SEION_KANA = [
  // あ行
  { hira: 'あ', kata: 'ア', romaji: 'a', row: 'a', tip: '嘴巴自然張開唸「ㄚ」，平假名「あ」來自漢字「安」的草書。', word: { jp: 'あさ', kana: 'あさ', romaji: 'asa', zh: '早上' } },
  { hira: 'い', kata: 'イ', romaji: 'i', row: 'a', tip: '嘴角向兩側微拉唸「ㄧ」，像兩個「い」並列；片假名「イ」像單人旁。', word: { jp: 'いぬ', kana: 'いぬ', romaji: 'inu', zh: '狗' } },
  { hira: 'う', kata: 'ウ', romaji: 'u', row: 'a', tip: '嘴唇微攏不要太圓唸「ㄨ」，比中文的「烏」更放鬆。', word: { jp: 'うみ', kana: 'うみ', romaji: 'umi', zh: '海' } },
  { hira: 'え', kata: 'エ', romaji: 'e', row: 'a', tip: '發音接近英文 egg 的 e（輕短的「ㄝ」），片假名「エ」像漢字「工」。', word: { jp: 'えき', kana: 'えき', romaji: 'eki', zh: '車站' } },
  { hira: 'お', kata: 'オ', romaji: 'o', row: 'a', tip: '嘴唇微圓唸「ㄛ」，注意結尾不要滑成「ㄡ」。', word: { jp: 'おちゃ', kana: 'おちゃ', romaji: 'ocha', zh: '茶' } },

  // か行
  { hira: 'か', kata: 'カ', romaji: 'ka', row: 'ka', tip: '唸「ㄎㄚ」，字形來自漢字「加」的草書，右邊像「力」加一點。', word: { jp: 'かさ', kana: 'かさ', romaji: 'kasa', zh: '雨傘' } },
  { hira: 'き', kata: 'キ', romaji: 'ki', row: 'ka', tip: '唸「ㄎㄧ」，像一把鑰匙（Key）的形狀，非常好記！', word: { jp: 'きって', kana: 'きって', romaji: 'kitte', zh: '郵票' } },
  { hira: 'く', kata: 'ク', romaji: 'ku', row: 'ka', tip: '唸「ㄎㄨ」，平假名「く」像小於符號，聯想「哭（ku）」的嘴角。', word: { jp: 'くつ', kana: 'くつ', romaji: 'kutsu', zh: '鞋子' } },
  { hira: 'け', kata: 'ケ', romaji: 'ke', row: 'ka', tip: '唸「ㄎㄝ」，來自漢字「計」的草書。', word: { jp: 'けさ', kana: 'けさ', romaji: 'kesa', zh: '今天早上' } },
  { hira: 'こ', kata: 'コ', romaji: 'ko', row: 'ka', tip: '唸「ㄎㄛ」，上下兩筆像兩個括號，來自漢字「己」。', word: { jp: 'こえ', kana: 'こえ', romaji: 'koe', zh: '聲音' } },

  // さ行
  { hira: 'さ', kata: 'サ', romaji: 'sa', row: 'sa', tip: '唸「ㄙㄚ」，平假名長得像「き」少一橫，片假名「サ」像草字頭。', word: { jp: 'さくら', kana: 'さくら', romaji: 'sakura', zh: '櫻花' } },
  { hira: 'し', kata: 'シ', romaji: 'shi', row: 'sa', tip: '唸「ㄒㄧ」（不捲舌），平假名像魚鉤，片假名「シ」三點由下往上挑。', word: { jp: 'しろ', kana: 'しろ', romaji: 'shiro', zh: '白色' } },
  { hira: 'す', kata: 'ス', romaji: 'su', row: 'sa', tip: '唸「ㄙㄨ」（接近「絲」微圓唇），像打結的繩子。', word: { jp: 'すし', kana: 'すし', romaji: 'sushi', zh: '壽司' } },
  { hira: 'せ', kata: 'セ', romaji: 'se', row: 'sa', tip: '唸「ㄙㄝ」，來自漢字「世」，很容易辨認！', word: { jp: 'せかい', kana: 'せかい', romaji: 'sekai', zh: '世界' } },
  { hira: 'そ', kata: 'ソ', romaji: 'so', row: 'sa', tip: '唸「ㄙㄛ」，平假名一筆到底像閃電，片假名像兩筆斜撇。', word: { jp: 'そら', kana: 'そら', romaji: 'sora', zh: '天空' } },

  // た行
  { hira: 'た', kata: 'タ', romaji: 'ta', row: 'ta', tip: '唸「ㄊㄚ」，平假名像英文「ta」的變形，片假名「タ」像「夕」。', word: { jp: 'たべる', kana: 'たべる', romaji: 'taberu', zh: '吃' } },
  { hira: 'ち', kata: 'チ', romaji: 'chi', row: 'ta', tip: '唸「ㄑㄧ」（不捲舌），平假名像數字 5，片假名像漢字「千」。', word: { jp: 'ちず', kana: 'ちず', romaji: 'chizu', zh: '地圖' } },
  { hira: 'つ', kata: 'ツ', romaji: 'tsu', row: 'ta', tip: '唸「ㄘㄨ」（舌尖頂齒背送出氣流），平假名像海浪（tsunami）。', word: { jp: 'つき', kana: 'つき', romaji: 'tsuki', zh: '月亮' } },
  { hira: 'て', kata: 'テ', romaji: 'te', row: 'ta', tip: '唸「ㄊㄝ」，平假名像一隻張開的手（te 在日文就是手）。', word: { jp: 'てがみ', kana: 'てがみ', romaji: 'tegami', zh: '信件' } },
  { hira: 'と', kata: 'ト', romaji: 'to', row: 'ta', tip: '唸「ㄊㄛ」，平假名像腳趾頭（toe），片假名「ト」像「卜」。', word: { jp: 'とけい', kana: 'とけい', romaji: 'tokei', zh: '時鐘／手錶' } },

  // な行
  { hira: 'な', kata: 'ナ', romaji: 'na', row: 'na', tip: '唸「ㄋㄚ」，來自漢字「奈」，片假名像十字架「ナ」。', word: { jp: 'なつ', kana: 'なつ', romaji: 'natsu', zh: '夏天' } },
  { hira: 'に', kata: 'ニ', romaji: 'ni', row: 'na', tip: '唸「ㄋㄧ」，片假名「ニ」就是漢字的「二」（日文的 2 也唸 ni）。', word: { jp: 'にほん', kana: 'にほん', romaji: 'nihon', zh: '日本' } },
  { hira: 'ぬ', kata: 'ヌ', romaji: 'nu', row: 'na', tip: '唸「ㄋㄨ」，來自漢字「奴」，尾端有一個小圈圈，像捲曲的麵條（noodles）。', word: { jp: 'ぬの', kana: 'ぬの', romaji: 'nuno', zh: '布' } },
  { hira: 'ね', kata: 'ネ', romaji: 'ne', row: 'na', tip: '唸「ㄋㄝ」，尾端也有小圈圈，像捲著尾巴的貓（neko）。', word: { jp: 'ねこ', kana: 'ねこ', romaji: 'neko', zh: '貓' } },
  { hira: 'の', kata: 'ノ', romaji: 'no', row: 'na', tip: '唸「ㄋㄛ」，最常見的日文助詞「的」，像禁止符號 NO。', word: { jp: 'のむ', kana: 'のむ', romaji: 'nomu', zh: '喝' } },

  // は行
  { hira: 'は', kata: 'ハ', romaji: 'ha', row: 'ha', tip: '唸「ㄏㄚ」（當助詞使用時唸作 wa），片假名「ハ」像漢字「八」。', word: { jp: 'はな', kana: 'はな', romaji: 'hana', zh: '花' } },
  { hira: 'ひ', kata: 'ヒ', romaji: 'hi', row: 'ha', tip: '唸「ㄏㄧ」，平假名像咧嘴笑（hee-hee）的形狀。', word: { jp: 'ひと', kana: 'ひと', romaji: 'hito', zh: '人' } },
  { hira: 'ふ', kata: 'フ', romaji: 'fu', row: 'ha', tip: '雙唇微開吹氣唸「ㄈㄨ / ㄏㄨ」之間，上齒不要咬下唇！平假名像富士山。', word: { jp: 'ふゆ', kana: 'ふゆ', romaji: 'fuyu', zh: '冬天' } },
  { hira: 'へ', kata: 'ヘ', romaji: 'he', row: 'ha', tip: '唸「ㄏㄝ」（當助詞時唸 e），平假名與片假名幾乎長一樣，像一座小山。', word: { jp: 'へや', kana: 'へや', romaji: 'heya', zh: '房間' } },
  { hira: 'ほ', kata: 'ホ', romaji: 'ho', row: 'ha', tip: '唸「ㄏㄛ」，像「は」多了一橫屋頂，來自漢字「保」。', word: { jp: 'ほし', kana: 'ほし', romaji: 'hoshi', zh: '星星' } },

  // ま行
  { hira: 'ま', kata: 'マ', romaji: 'ma', row: 'ma', tip: '唸「ㄇㄚ」，來自漢字「末」，兩橫加一個結。', word: { jp: 'まち', kana: 'まち', romaji: 'machi', zh: '城鎮／街道' } },
  { hira: 'み', kata: 'ミ', romaji: 'mi', row: 'ma', tip: '唸「ㄇㄧ」，平假名像連寫的「21」，片假名像三條斜線「ミ」。', word: { jp: 'みず', kana: 'みず', romaji: 'mizu', zh: '水' } },
  { hira: 'む', kata: 'ム', romaji: 'mu', row: 'ma', tip: '唸「ㄇㄨ」，來自漢字「武」，記得右上角有一小點。', word: { jp: 'むし', kana: 'むし', romaji: 'mushi', zh: '昆蟲' } },
  { hira: 'め', kata: 'メ', romaji: 'me', row: 'ma', tip: '唸「ㄇㄝ」，長得像「ぬ」但沒有尾端小圈，像一隻眼睛（me 就是眼睛）。', word: { jp: 'めがね', kana: 'めがね', romaji: 'megane', zh: '眼鏡' } },
  { hira: 'も', kata: 'モ', romaji: 'mo', row: 'ma', tip: '唸「ㄇㄛ」，來自漢字「毛」，片假名「モ」就像「毛」去掉彎鉤。', word: { jp: 'もり', kana: 'もり', romaji: 'mori', zh: '森林' } },

  // や行（3個）
  { hira: 'や', kata: 'ヤ', romaji: 'ya', row: 'ya', tip: '唸「ㄧㄚ」，來自漢字「也」，平假名與片假名都保留了「也」的骨架。', word: { jp: 'やま', kana: 'やま', romaji: 'yama', zh: '山' } },
  { hira: 'ゆ', kata: 'ユ', romaji: 'yu', row: 'ya', tip: '唸「ㄧㄨ」，平假名像一條游動的魚，常出現在溫泉暖簾（湯=ゆ）。', word: { jp: 'ゆき', kana: 'ゆき', romaji: 'yuki', zh: '雪' } },
  { hira: 'よ', kata: 'ヨ', romaji: 'yo', row: 'ya', tip: '唸「ㄧㄛ」，來自漢字「與」，片假名「ヨ」像倒過來的 E。', word: { jp: 'よる', kana: 'よる', romaji: 'yoru', zh: '夜晚' } },

  // ら行
  { hira: 'ら', kata: 'ラ', romaji: 'ra', row: 'ra', tip: '舌尖輕彈上顎唸「ㄌㄚ」，像數字 5 戴了一頂小帽子。', word: { jp: 'らーめん', kana: 'らーめん', romaji: 'raamen', zh: '拉麵' } },
  { hira: 'り', kata: 'リ', romaji: 'ri', row: 'ra', tip: '唸「ㄌㄧ」，來自漢字「利」的右邊，平片假名長得幾乎一樣。', word: { jp: 'りんご', kana: 'りんご', romaji: 'ringo', zh: '蘋果' } },
  { hira: 'る', kata: 'ル', romaji: 'ru', row: 'ra', tip: '唸「ㄌㄨ」，像數字 3 尾端捲一個小圈圈。', word: { jp: 'るす', kana: 'るす', romaji: 'rusu', zh: '不在家' } },
  { hira: 'れ', kata: 'レ', romaji: 're', row: 'ra', tip: '唸「ㄌㄝ」，右邊向外揚起，像「ね」把尾巴拉直。', word: { jp: 'れもん', kana: 'れもん', romaji: 'remon', zh: '檸檬' } },
  { hira: 'ろ', kata: 'ロ', romaji: 'ro', row: 'ra', tip: '唸「ㄌㄛ」，像沒有圈圈的「る」（數字 3），片假名像「口」。', word: { jp: 'ろく', kana: 'ろく', romaji: 'roku', zh: '六' } },

  // わ行（3個）
  { hira: 'わ', kata: 'ワ', romaji: 'wa', row: 'wa', tip: '唸「ㄨㄚ」，右邊圓圓的像大肚子，與「れ」「ね」做區分。', word: { jp: 'わたし', kana: 'わたし', romaji: 'watashi', zh: '我' } },
  { hira: 'を', kata: 'ヲ', romaji: 'o (wo)', row: 'wa', tip: '現代日文發音同「お (o)」，幾乎只用來當作動詞前的受詞助詞！', word: { jp: 'みずをのむ', kana: 'みずをのむ', romaji: 'mizu o nomu', zh: '喝水' } },
  { hira: 'ん', kata: 'ン', romaji: 'n', row: 'wa', tip: '鼻音「ㄣ」，不會出現在單字開頭，自己佔一個音拍（如 にほん = ni-ho-n）。', word: { jp: 'ぱん', kana: 'ぱん', romaji: 'pan', zh: '麵包' } }
];

// 濁音與半濁音
export const DAKUON_KANA = [
  { group: 'が行（か行＋濁點゛）', items: [
    { hira: 'が', kata: 'ガ', romaji: 'ga' }, { hira: 'ぎ', kata: 'ギ', romaji: 'gi' },
    { hira: 'ぐ', kata: 'グ', romaji: 'gu' }, { hira: 'げ', kata: 'ゲ', romaji: 'ge' }, { hira: 'ご', kata: 'ゴ', romaji: 'go' }
  ]},
  { group: 'ざ行（さ行＋濁點゛）', items: [
    { hira: 'ざ', kata: 'ザ', romaji: 'za' }, { hira: 'じ', kata: 'ジ', romaji: 'ji' },
    { hira: 'ず', kata: 'ズ', romaji: 'zu' }, { hira: 'ぜ', kata: 'ゼ', romaji: 'ze' }, { hira: 'ぞ', kata: 'ゾ', romaji: 'zo' }
  ]},
  { group: 'だ行（た行＋濁點゛）', items: [
    { hira: 'だ', kata: 'ダ', romaji: 'da' }, { hira: 'ぢ', kata: 'ヂ', romaji: 'ji' },
    { hira: 'づ', kata: 'ヅ', romaji: 'zu' }, { hira: 'で', kata: 'デ', romaji: 'de' }, { hira: 'ど', kata: 'ド', romaji: 'do' }
  ]},
  { group: 'ば行（は行＋濁點゛）', items: [
    { hira: 'ば', kata: 'バ', romaji: 'ba' }, { hira: 'び', kata: 'ビ', romaji: 'bi' },
    { hira: 'ぶ', kata: 'ブ', romaji: 'bu' }, { hira: 'べ', kata: 'ベ', romaji: 'be' }, { hira: 'ぼ', kata: 'ボ', romaji: 'bo' }
  ]},
  { group: 'ぱ行（は行＋半濁點゜）', items: [
    { hira: 'ぱ', kata: 'パ', romaji: 'pa' }, { hira: 'ぴ', kata: 'ピ', romaji: 'pi' },
    { hira: 'ぷ', kata: 'プ', romaji: 'pu' }, { hira: 'ぺ', kata: 'ペ', romaji: 'pe' }, { hira: 'ぽ', kata: 'ポ', romaji: 'po' }
  ]}
];

// 拗音（い段假名 + 小寫 ゃゅょ）
export const YOON_KANA = [
  { hira: 'きゃ', kata: 'キャ', romaji: 'kya' }, { hira: 'きゅ', kata: 'キュ', romaji: 'kyu' }, { hira: 'きょ', kata: 'キョ', romaji: 'kyo' },
  { hira: 'しゃ', kata: 'シャ', romaji: 'sha' }, { hira: 'しゅ', kata: 'シュ', romaji: 'shu' }, { hira: 'しょ', kata: 'ショ', romaji: 'sho' },
  { hira: 'ちゃ', kata: 'チャ', romaji: 'cha' }, { hira: 'ちゅ', kata: 'チュ', romaji: 'chu' }, { hira: 'ちょ', kata: 'チョ', romaji: 'cho' },
  { hira: 'にゃ', kata: 'ニャ', romaji: 'nya' }, { hira: 'にゅ', kata: 'ニュ', romaji: 'nyu' }, { hira: 'にょ', kata: 'ニョ', romaji: 'nyo' },
  { hira: 'ひゃ', kata: 'ヒャ', romaji: 'hya' }, { hira: 'ひゅ', kata: 'ヒュ', romaji: 'hyu' }, { hira: 'ひょ', kata: 'ヒョ', romaji: 'hyo' },
  { hira: 'みゃ', kata: 'ミャ', romaji: 'mya' }, { hira: 'みゅ', kata: 'ミュ', romaji: 'myu' }, { hira: 'みょ', kata: 'ミョ', romaji: 'myo' },
  { hira: 'りゃ', kata: 'リャ', romaji: 'rya' }, { hira: 'りゅ', kata: 'リュ', romaji: 'ryu' }, { hira: 'りょ', kata: 'リョ', romaji: 'ryo' },
  { hira: 'ぎゃ', kata: 'ギャ', romaji: 'gya' }, { hira: 'じゃ', kata: 'ジャ', romaji: 'ja' }, { hira: 'びゃ', kata: 'ビャ', romaji: 'bya' },
  { hira: 'ぴゃ', kata: 'ピャ', romaji: 'pya' }
];

// 促音與長音對比教學
export const SPECIAL_RULES = [
  {
    title: '促音（小寫 っ / ッ）— 停頓一拍！',
    desc: '看到小寫的「っ」時本身不發音，但要像憋氣一樣停頓一拍，再把下一個子音有力地唸出來。有沒有促音，意思會完全不同！',
    pairs: [
      { a: { jp: 'きて', romaji: 'ki-te', zh: '請來' }, b: { jp: 'きって', romaji: 'kit-te', zh: '郵票' } },
      { a: { jp: 'さか', romaji: 'sa-ka', zh: '坡道' }, b: { jp: 'さっか', romaji: 'sak-ka', zh: '作家' } }
    ]
  },
  {
    title: '長音 — 拉長一拍！',
    desc: '日文母音拉長一拍會改變字義。平假名通常用母音（あ・い・う・え・お）延長；片假名則用長音符號「ー」（例如 コーヒー）。',
    pairs: [
      { a: { jp: 'おばさん', romaji: 'o-ba-sa-n', zh: '阿姨' }, b: { jp: 'おばあさん', romaji: 'o-baa-sa-n', zh: '奶奶' } },
      { a: { jp: 'ゆき', romaji: 'yu-ki', zh: '雪' }, b: { jp: 'ゆうき', romaji: 'yuu-ki', zh: '勇氣' } },
      { a: { jp: 'コーヒー', romaji: 'koo-hii', zh: '咖啡' }, b: { jp: 'ケーキ', romaji: 'kee-ki', zh: '蛋糕' } }
    ]
  }
];

// 新手最容易搞混的「雙胞胎假名」對比特訓資料
export const CONFUSING_KANA_GROUPS = [
  {
    id: 'nu-me',
    title: 'ぬ (nu) vs め (me)',
    diffTip: '「ぬ」尾端多捲了一個小圈圈（像麵條 noodles 打結）；「め」沒有圈圈（像眼睛 me）。',
    items: [
      { char: 'ぬ', romaji: 'nu', hint: '有小圈圈＝ぬ (nu)' },
      { char: 'め', romaji: 'me', hint: '沒小圈圈＝め (me)' }
    ]
  },
  {
    id: 'wa-re-ne',
    title: 'わ (wa) vs れ (re) vs ね (ne)',
    diffTip: '看右邊尾巴：圓肚子往內收是「わ」、往外揚起是「れ」、打一個小結像貓尾巴是「ね (neko)」。',
    items: [
      { char: 'わ', romaji: 'wa', hint: '圓肚子往內收' },
      { char: 'れ', romaji: 're', hint: '尾巴往外踢出' },
      { char: 'ね', romaji: 'ne', hint: '尾巴捲一小圈' }
    ]
  },
  {
    id: 'sa-ki',
    title: 'さ (sa) vs き (ki)',
    diffTip: '數橫線就對了！「さ」只有 1 橫；「き」有 2 橫（像鑰匙 Key 的齒）。',
    items: [
      { char: 'さ', romaji: 'sa', hint: '只有 1 橫' },
      { char: 'き', romaji: 'ki', hint: '有 2 橫（鑰匙）' }
    ]
  },
  {
    id: 'ha-ho',
    title: 'は (ha) vs ほ (ho)',
    diffTip: '「ほ」比「は」多了一條屋頂橫線，且豎筆不穿出最上面的橫線！',
    items: [
      { char: 'は', romaji: 'ha', hint: '右邊只有 1 橫' },
      { char: 'ほ', romaji: 'ho', hint: '右邊有 2 橫（戴帽子）' }
    ]
  },
  {
    id: 'shi-tsu',
    title: '片假名大魔王：シ (shi) vs ツ (tsu)',
    diffTip: '看兩點與長撇的方向：「シ」兩點上下排、長撇由下往上挑（像笑臉往上看）；「ツ」兩點左右排、長撇由上往下撇！',
    items: [
      { char: 'シ', romaji: 'shi', hint: '由下往上挑（看右邊）' },
      { char: 'ツ', romaji: 'tsu', hint: '由上往下撇（往下看）' }
    ]
  },
  {
    id: 'so-n',
    title: '片假名大魔王：ソ (so) vs ン (n)',
    diffTip: '「ソ」一點在上方、長撇由上往下；「ン」一點偏左、長撇由下往上挑（口訣：ン往上勾像勾勾）。',
    items: [
      { char: 'ソ', romaji: 'so', hint: '由上往下撇' },
      { char: 'ン', romaji: 'n', hint: '由下往上挑' }
    ]
  }
];

// 片假名「外來語猜字小遊戲」題庫（來自英文諧音，讓新手秒懂片假名！）
export const KATAKANA_LOANWORDS = [
  { kata: 'コーヒー', romaji: 'koohii', origin: 'coffee', zh: '咖啡' },
  { kata: 'タクシー', romaji: 'takushii', origin: 'taxi', zh: '計程車' },
  { kata: 'ホテル', romaji: 'hoteru', origin: 'hotel', zh: '飯店' },
  { kata: 'メニュー', romaji: 'menyuu', origin: 'menu', zh: '菜單' },
  { kata: 'アイスクリーム', romaji: 'aisukuriimu', origin: 'ice cream', zh: '冰淇淋' },
  { kata: 'ケーキ', romaji: 'keeki', origin: 'cake', zh: '蛋糕' },
  { kata: 'カメラ', romaji: 'kamera', origin: 'camera', zh: '相機' },
  { kata: 'テレビ', romaji: 'terebi', origin: 'television', zh: '電視' },
  { kata: 'スマホ', romaji: 'sumaho', origin: 'smartphone', zh: '智慧型手機' },
  { kata: 'コンビニ', romaji: 'konbini', origin: 'convenience store', zh: '便利商店' },
  { kata: 'サラダ', romaji: 'sarada', origin: 'salad', zh: '沙拉' },
  { kata: 'チョコレート', romaji: 'chokoreeto', origin: 'chocolate', zh: '巧克力' },
  { kata: 'エアコン', romaji: 'eakon', origin: 'air conditioner', zh: '冷氣／空調' },
  { kata: 'パソコン', romaji: 'pasokon', origin: 'personal computer', zh: '個人電腦' },
  { kata: 'サンドイッチ', romaji: 'sandoicchi', origin: 'sandwich', zh: '三明治' },
  { kata: 'トイレ', romaji: 'toire', origin: 'toilet', zh: '洗手間／廁所' }
];
