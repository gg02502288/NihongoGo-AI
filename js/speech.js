// 日文語音朗讀（TTS）與語音辨識（STT）引擎，支援平板與手機瀏覽器

class JapaneseSpeechEngine {
  constructor() {
    this.voices = [];
    this.preferredVoiceName = '';
    this.rate = 0.8;
    this.pitch = 1.0;
    this.recognition = null;
    this.isRecording = false;

    if ('speechSynthesis' in window) {
      this.loadVoices();
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        this.loadVoices();
      });
    }
  }

  loadVoices() {
    if (!('speechSynthesis' in window)) return [];
    const all = window.speechSynthesis.getVoices();
    const jaVoices = all.filter(v => v.lang && v.lang.toLowerCase().startsWith('ja'));
    // 優先排序自然度較高的日文語音
    const preferredOrder = ['Google 日本語', 'Kyoko', 'O-Ren', 'Nanami', 'Haruka', 'Otoya'];
    jaVoices.sort((a, b) => {
      const aIdx = preferredOrder.findIndex(name => a.name.includes(name));
      const bIdx = preferredOrder.findIndex(name => b.name.includes(name));
      const aScore = aIdx === -1 ? 99 : aIdx;
      const bScore = bIdx === -1 ? 99 : bIdx;
      return aScore - bScore;
    });
    this.voices = jaVoices;
    return jaVoices;
  }

  getJapaneseVoices() {
    if (this.voices.length === 0) {
      this.loadVoices();
    }
    return this.voices;
  }

  setRate(rate) {
    const parsed = parseFloat(rate);
    if (!Number.isNaN(parsed) && parsed >= 0.4 && parsed <= 1.5) {
      this.rate = parsed;
    }
  }

  setPitch(pitch) {
    const parsed = parseFloat(pitch);
    if (!Number.isNaN(parsed) && parsed >= 0.6 && parsed <= 1.5) {
      this.pitch = parsed;
    }
  }

  setVoiceName(name) {
    this.preferredVoiceName = name || '';
  }

  stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text, options = {}) {
    if (!('speechSynthesis' in window)) {
      return Promise.reject(new Error('您的瀏覽器不支援語音朗讀功能。'));
    }
    if (!text) return Promise.resolve();

    // 清理括號內的中文或羅馬拼音，只唸日文部分
    const cleanText = String(text)
      .replace(/（[^）]*）/g, '')
      .replace(/\([^)]*\)/g, '')
      .trim();

    window.speechSynthesis.cancel();

    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = 'ja-JP';
      utter.rate = options.rate ?? this.rate;
      utter.pitch = options.pitch ?? this.pitch;

      const voices = this.getJapaneseVoices();
      if (voices.length > 0) {
        const chosen = voices.find(v => v.name === this.preferredVoiceName) || voices[0];
        utter.voice = chosen;
      }

      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }

  speakChinese(text) {
    if (!('speechSynthesis' in window) || !text) return Promise.resolve();
    window.speechSynthesis.cancel();
    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = 'zh-TW';
      utter.rate = 1.0;
      utter.pitch = 1.0;
      const all = window.speechSynthesis.getVoices();
      const zhVoice = all.find(v => v.lang && v.lang.toLowerCase().includes('zh-tw'))
        || all.find(v => v.lang && v.lang.toLowerCase().startsWith('zh'));
      if (zhVoice) utter.voice = zhVoice;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }

  isRecognitionSupported() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  startRecognition({ onResult, onError, onEnd }) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      onError?.('此瀏覽器目前不支援麥克風日文語音辨識（建議使用 Android Chrome、桌機 Chrome/Edge 或新版 Safari）。');
      return false;
    }

    if (this.isRecording && this.recognition) {
      this.stopRecognition();
    }

    const rec = new SpeechRec();
    rec.lang = 'ja-JP';
    rec.interimResults = false;
    rec.maxAlternatives = 3;

    this.recognition = rec;
    this.isRecording = true;

    rec.onresult = (event) => {
      const results = [];
      for (let i = 0; i < event.results[0].length; i++) {
        results.push(event.results[0][i].transcript);
      }
      onResult?.(results);
    };

    rec.onerror = (event) => {
      this.isRecording = false;
      let msg = '語音辨識發生錯誤，請再試一次。';
      if (event.error === 'not-allowed') {
        msg = '未取得麥克風權限，請在瀏覽器設定中允許使用麥克風。';
      } else if (event.error === 'no-speech') {
        msg = '沒有偵測到聲音，請靠近麥克風再唸一次。';
      }
      onError?.(msg);
    };

    rec.onend = () => {
      this.isRecording = false;
      onEnd?.();
    };

    try {
      rec.start();
      return true;
    } catch {
      this.isRecording = false;
      onError?.('無法啟動麥克風，請稍後再試。');
      return false;
    }
  }

  stopRecognition() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
    }
    this.isRecording = false;
  }
}

// 簡單的日文口說比對（去除空白與標點，並轉換片假名為平假名比對）
export function normalizeJapanese(str) {
  return String(str || '')
    .replace(/[\s。、！？!?,.\-〜～「」『』（）()]/g, '')
    .replace(/[\u30A1-\u30F6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .toLowerCase();
}

export function evaluateSpeechMatch(spokenList, targetCandidates) {
  const targets = targetCandidates.map(normalizeJapanese).filter(Boolean);
  const spokenNorms = spokenList.map(normalizeJapanese).filter(Boolean);

  for (const s of spokenNorms) {
    for (const t of targets) {
      if (s === t || s.includes(t) || t.includes(s)) {
        return { matched: true, transcript: spokenList[0] || '' };
      }
    }
  }
  return { matched: false, transcript: spokenList[0] || '' };
}

export const speechEngine = new JapaneseSpeechEngine();
