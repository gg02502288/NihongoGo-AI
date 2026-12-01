// AI 日文家教模組（支援 Gemini API 即時對話 + 離線零基礎知識庫）

const SYSTEM_INSTRUCTION = `你是一位親切、有耐心的「零基礎日文專屬 AI 家教」，使用繁體中文（台灣）教學。
學生目前完全沒有日文基礎，正在從五十音開始學習。
請遵守以下教學原則：
1. 解釋簡明易懂、多鼓勵學生，避免一次塞入過多複雜文法術語。
2. 每次提供日文單字或例句時，請務必使用以下格式，方便系統提取語音朗讀，並標註所屬 JLPT 日語檢定程度（例如：入門 / N5 / N4）：
   【日文】平假名或日文句子
   【羅馬拼音】romaji
   【檢定程度】JLPT N5（或對應級數）
   【中文】繁體中文意思
3. 若學生想練習情境會話（例如點餐、自我介紹、超商結帳），請你扮演日本人，每次只說 1～2 句非常簡單的初級日文，附上拼音與中文，並提示學生可以怎麼回答。
4. 若學生輸入的日文有小錯誤，請先肯定他的嘗試，再用溫柔的方式指出更自然的說法。`;

// 離線內建知識庫（未填 Gemini API Key 時使用）
const OFFLINE_FAQ = [
  {
    keywords: ['平假名', '片假名', '差別', '不同', '區別'],
    reply: `平假名與片假名就像英文的「小寫」與「大寫」，它們的**發音完全一樣**，只是用途不同喔！

• **平假名（ひらがな）**：線條圓潤，用來寫日文原生單字、文法助詞與標註漢字讀音。零基礎請先從平假名開始！
• **片假名（カタカナ）**：線條方正有稜角，主要用來寫外來語（例如 コーヒー 咖啡、メニュー 菜單）或擬聲詞。

【日文】ありがとう
【羅馬拼音】arigatou
【中文】謝謝（平假名）`
  },
  {
    keywords: ['は', 'wa', 'ha', '助詞'],
    reply: `這是零基礎最常問的好問題！「は」平常在單字裡唸作 **ha**（例如 はな hana = 花）。

但當它被當作**主題助詞**（放在主詞後面，相當於「關於……」的意思）時，習慣上要唸作 **wa**！

【日文】わたしは たいわんじん です。
【羅馬拼音】watashi wa taiwanjin desu.
【中文】我是台灣人。`
  },
  {
    keywords: ['促音', 'っ', '長音', '停頓'],
    reply: `日文的節拍非常講究喔！
• **促音（小寫 っ）**：本身不發音，但要「憋氣停頓一拍」，再把下一個音唸出來。
  例如：きて（請來）vs きって（郵票）。
• **長音**：把母音拉長一拍，意思會完全不同！
  例如：おばさん（阿姨）vs おばあさん（奶奶）。

建議你可以到「五十音 & 手寫 → 進階發音」，把語速調成 0.6x 反覆對比聽！

【日文】きってを ください。
【羅馬拼音】kitte o kudasai.
【中文】請給我郵票。`
  },
  {
    keywords: ['自我介紹', '介紹', '初次見面'],
    reply: `來練習最實用、最親切的 3 句自我介紹吧！你可以點擊下方語音跟著唸：

【日文】はじめまして。わたしは たいわんから きました。よろしく おねがいします。
【羅馬拼音】hajimemashite. watashi wa taiwan kara kimashita. yoroshiku onegaishimasu.
【中文】初次見面。我來自台灣。請多多指教。

💡 小技巧：把「たいわん（台灣）」留著，中間還可以加上「わたしは [你的名字] です（我是…）」。`
  },
  {
    keywords: ['點餐', '餐廳', '拉麵', '吃'],
    reply: `去日本餐廳只要記住這個萬用句型：**「[食物] を ください」**（請給我……），就能順利點餐囉！

【日文】すみません、ラーメンを ひとつ ください。
【羅馬拼音】sumimasen, raamen o hitotsu kudasai.
【中文】不好意思，請給我一碗拉麵。

如果你想說「請給我這個」，直接指著菜單說：**これを ください (kore o kudasai)** 就可以了！`
  },
  {
    keywords: ['計畫', '怎麼學', '建議', '複習', '進度', '安排'],
    reply: null // 動態依進度生成
  }
];

export function extractJapaneseToSpeak(text) {
  const match = text.match(/【日文】([^\n]+)/);
  if (match && match[1]) {
    return match[1].trim();
  }
  // 備援：擷取第一段連續日文假名/漢字
  const jpMatch = text.match(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF][\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\s、。！？ー]{2,}/);
  return jpMatch ? jpMatch[0].trim() : '';
}

function buildPersonalizedAdvice(appState) {
  const masteredCount = appState.masteredKana.length;
  const mistakeCount = appState.mistakes.length;

  let advice = `根據你目前的學習紀錄，老師幫你整理了今天的最佳學習步驟：\n\n`;
  advice += `📊 目前五十音熟練度：**${masteredCount} / 46** 個\n`;
  advice += `🔥 連續學習天數：**${appState.streak}** 天\n\n`;

  if (masteredCount < 10) {
    advice += `👉 **今日建議**：先專攻「あ行（あ・い・う・え・お）」與「か行（か・き・く・け・こ）」。每個字聽 3 次語音、在手寫板描紅 2 次，最後去「聽說測驗」做 5 題聽音辨字！`;
  } else if (masteredCount < 30) {
    advice += `👉 **今日建議**：你已經跨出最難的第一步了！今天可以再推進 1 行新假名（5 個字），並到「單字・文法・會話」試著用剛學會的假名唸出「日常打招呼」單字。`;
  } else if (masteredCount < 46) {
    advice += `👉 **今日建議**：五十音快全部破關囉！今天把剩下的清音補齊，同時試著用「記憶翻牌卡」複習不熟的片假名。`;
  } else {
    advice += `👉 **今日建議**：恭喜你已經掌握所有 46 個清音！接下來請重點練習「進階發音規則（濁音/促音/長音）」與「入門文法＋情境會話」，並試著用麥克風開口跟讀！`;
  }

  if (mistakeCount > 0) {
    const sample = appState.mistakes.slice(0, 3).map(m => `${m.jp}(${m.romaji})`).join('、');
    advice += `\n\n📌 **錯題提醒**：最近這幾個比較容易混淆：${sample}，建議今天先複習它們喔！`;
  }

  advice += `\n\n【日文】いっしょに がんばりましょう！\n【羅馬拼音】issho ni ganbarimashou!\n【中文】我們一起加油吧！`;
  return advice;
}

export async function askAiTutor(userMessage, chatHistory, appState) {
  const apiKey = (appState.settings.geminiApiKey || '').trim();

  // 若有填寫 Gemini API Key，直接呼叫 Gemini 2.5 Flash
  if (apiKey) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

    const recentHistory = chatHistory.slice(-8).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const levelNames = ['五十音入門（零基礎）', 'JLPT N5', 'JLPT N4', 'JLPT N3', 'JLPT N2', 'JLPT N1'];
    const currentLevelName = levelNames[appState.unlockedLevelIndex || 0] || '五十音入門';
    const contextNote = `[學生目前最高解鎖階段：${currentLevelName}｜已熟練五十音 ${appState.masteredKana.length}/46 個｜請嚴格配合此程度教學，避免混入過高難度詞彙]`;

    const payload = {
      systemInstruction: {
        parts: [{ text: `${SYSTEM_INSTRUCTION}\n\n${contextNote}` }]
      },
      contents: [
        ...recentHistory,
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 700
      }
    };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const errMsg = errData?.error?.message || `HTTP ${res.status}`;
      throw new Error(`Gemini API 連線失敗：${errMsg}`);
    }

    const data = await res.json();
    const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!replyText) {
      throw new Error('AI 沒有回傳內容，請稍後再試。');
    }
    return { text: replyText.trim(), mode: 'gemini' };
  }

  // 離線內建 AI 家教模式
  const lower = userMessage.toLowerCase();
  for (const item of OFFLINE_FAQ) {
    if (item.keywords.some(kw => lower.includes(kw))) {
      if (item.reply === null) {
        return { text: buildPersonalizedAdvice(appState), mode: 'offline' };
      }
      return { text: item.reply, mode: 'offline' };
    }
  }

  return {
    text: `收到你的問題：「${userMessage}」\n\n目前為**離線內建家教模式**，我可以立即回答五十音差異、助詞「は」、促音長音、自我介紹、餐廳點餐與每日學習計畫建議。\n\n💡 若你想開啟**無限自由提問＆即時日文情境角色扮演**，請點擊右上角「⚙️ 設定」填入免費的 **Gemini API Key** 即可馬上解鎖！\n\n【日文】いつでも きいて くださいね。\n【羅馬拼音】itsudemo kiite kudasai ne.\n【中文】隨時都可以問我喔。`,
    mode: 'offline'
  };
}
