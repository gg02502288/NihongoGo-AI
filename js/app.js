import {
  KANA_ROWS,
  SEION_KANA,
  DAKUON_KANA,
  YOON_KANA,
  SPECIAL_RULES,
  CONFUSING_KANA_GROUPS,
  KATAKANA_LOANWORDS
} from '../data/kana.js';
import {
  LEVEL_ORDER,
  LEVEL_META,
  JLPT_CURRICULUM
} from '../data/jlpt-levels.js';
import {
  loadState,
  saveState,
  recordStudyAction,
  toggleMasteredKana,
  addMistake,
  clearMistake,
  passPromotionExam,
  resetAllProgress
} from './storage.js';
import { speechEngine, evaluateSpeechMatch } from './speech.js';
import { HandwritingCanvas } from './canvas.js';
import { askAiTutor, extractJapaneseToSpeak } from './ai-tutor.js';
import {
  initSakuraBackground,
  spawnCelebration,
  triggerPulseClass
} from './effects.js';

// ===== 全域狀態 =====
let appState = loadState();
let currentView = 'dashboard';

// 各視圖子狀態
let kanaTab = 'hira';          // 'hira' | 'kata' | 'advanced'
let kanaRowFilter = 'a';       // 'all' | 'a' | 'ka' ...
let selectedKana = SEION_KANA[0];
let showWatermark = true;
let activeCanvas = null;

let lessonLevelId = 'N5';      // 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
let lessonTab = 'vocab';       // 'vocab' | 'grammar' | 'dialogue'

let quizTab = 'exam';          // 'exam' | 'listening' | 'speaking' | 'flashcard' | 'loanword' | 'ear'
let activeExam = null;         // { levelId, questions, currentIdx, score, selectedIdx, finished }
let currentListeningQ = null;
let listeningAnswered = false;
let listeningCombo = 0;
let currentLoanwordQ = null;
let loanwordAnswered = false;
let loanwordCombo = 0;
let confusingQuiz = null;
let earRunning = false;
let earSessionId = 0;
let earLevelId = 'starter';
let earSpeakZh = true;
let earCurrentItem = null;
let earPhaseText = '按下開始，免盯螢幕輕鬆磨耳朵';
let speakingTarget = null;
let speakingFeedback = '';
let flashcardIndex = 0;
let flashcardFlipped = false;

let chatMessages = [
  {
    role: 'ai',
    text: 'こんにちは！歡迎來到和風 AI 日文教室 🌸\n\n完全沒有基礎也沒關係，我會陪你從第一個平假名「あ」開始學起！你可以點擊下方的快速提問，或直接輸入任何關於日文的問題。',
    speakText: 'こんにちは'
  }
];
let isAiLoading = false;

// DOM 參照
const mainContent = document.getElementById('main-content');
const topbarTitle = document.getElementById('topbar-title');
const topbarSubtitle = document.getElementById('topbar-subtitle');
const globalSpeedSelect = document.getElementById('global-speed-select');
const toggleRomajiBtn = document.getElementById('toggle-romaji-btn');
const romajiToggleLabel = document.getElementById('romaji-toggle-label');
const mobileSpeedBtn = document.getElementById('mobile-speed-btn');
const mobileSpeedLabel = document.getElementById('mobile-speed-label');
const settingsModal = document.getElementById('settings-modal');
const voiceSelect = document.getElementById('voice-select');
const modalSpeedSelect = document.getElementById('modal-speed-select');
const modalPitchRange = document.getElementById('modal-pitch-range');
const modalPitchVal = document.getElementById('modal-pitch-val');
const geminiApiKeyInput = document.getElementById('gemini-api-key');
const toastEl = document.getElementById('toast');

const VIEW_META = {
  dashboard: { title: '學習首頁', sub: '從零基礎一路晉級到 JLPT N1' },
  roadmap: { title: '系統晉級地圖', sub: '入門 → N5 → N4 → N3 → N2 → N1 嚴格分級' },
  kana: { title: '五十音 & 觸控手寫', sub: '入門地基：聽發音、手寫描紅、通過晉級考解鎖 N5' },
  lessons: { title: '分級課程 (N5~N1)', sub: '每個等級獨立隔離，通過晉級考解鎖下一級' },
  quiz: { title: '晉級考 & 聽說測驗', sub: '關卡晉級考試、聽音辨字、口說跟讀與 3D 翻牌卡' },
  tutor: { title: 'AI 日文專屬家教', sub: '自動配合你目前的解鎖等級進行指導' }
};

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 2600);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderJlptBadge(level) {
  if (!level) return '';
  let cls = 'jlpt-starter';
  let label = level;
  if (level === 'N5' || level === 'JLPT N5') {
    cls = 'jlpt-n5';
    label = 'JLPT N5';
  } else if (level === 'N4' || level === 'JLPT N4') {
    cls = 'jlpt-n4';
    label = 'JLPT N4';
  } else if (level === 'N3' || level === 'JLPT N3') {
    cls = 'jlpt-n3';
    label = 'JLPT N3';
  } else if (level === 'N2' || level === 'JLPT N2') {
    cls = 'jlpt-n2';
    label = 'JLPT N2';
  } else if (level === 'N1' || level === 'JLPT N1') {
    cls = 'jlpt-n1';
    label = 'JLPT N1';
  }
  return `<span class="jlpt-badge ${cls}">${escapeHtml(label)}</span>`;
}

function getCurrentUnlockedLevel() {
  const idx = Math.min(LEVEL_ORDER.length - 1, Math.max(0, appState.unlockedLevelIndex || 0));
  return LEVEL_META[LEVEL_ORDER[idx]];
}

function isLevelUnlocked(levelId) {
  const meta = LEVEL_META[levelId];
  if (!meta) return false;
  return (appState.unlockedLevelIndex || 0) >= meta.index;
}

function renderPitchAccent(kana, accent) {
  if (!kana || accent === undefined || accent === null) {
    return `<div class="vocab-kana jp">${escapeHtml(kana || '')}</div>`;
  }
  // 拆分成日文音拍（mora），小寫 ゃゅょ 與前一字合併成 1 拍
  const moras = [];
  const smalls = new Set(['ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ャ', 'ュ', 'ョ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);
  for (const ch of String(kana)) {
    if (smalls.has(ch) && moras.length > 0) {
      moras[moras.length - 1] += ch;
    } else if (ch !== ' ') {
      moras.push(ch);
    }
  }
  const n = moras.length;
  const html = moras.map((m, idx) => {
    const pos = idx + 1; // 1-based
    let isHigh = false;
    let isDrop = false;
    if (accent === 0) {
      isHigh = pos >= 2;
    } else if (accent === 1) {
      isHigh = pos === 1;
      isDrop = pos === 1 && n > 1;
    } else {
      isHigh = pos >= 2 && pos <= accent;
      isDrop = pos === accent && pos < n;
    }
    return `<span class="pitch-mora ${isHigh ? 'high' : ''} ${isDrop ? 'drop' : ''}">${escapeHtml(m)}</span>`;
  }).join('');

  const typeLabel = accent === 0 ? '平板型' : accent === 1 ? '頭高型' : `中高型(${accent})`;
  return `<div class="pitch-word" title="日文高低音重音：紅線代表高音">${html}<span class="pitch-tag">${typeLabel}</span></div>`;
}

function syncSpeedUI() {
  const speed = String(appState.settings.speed || 0.8);
  const pitch = Number(appState.settings.pitch || 1.0);
  const hideRomaji = Boolean(appState.settings.hideRomaji);
  speechEngine.setRate(speed);
  speechEngine.setPitch(pitch);
  speechEngine.setVoiceName(appState.settings.voiceName || '');
  globalSpeedSelect.value = speed;
  modalSpeedSelect.value = speed;
  mobileSpeedLabel.textContent = `${speed}x`;
  if (modalPitchRange) modalPitchRange.value = String(pitch);
  if (modalPitchVal) modalPitchVal.textContent = pitch.toFixed(2);
  document.body.classList.toggle('hide-romaji', hideRomaji);
  if (romajiToggleLabel) {
    romajiToggleLabel.textContent = hideRomaji ? '🙈 拼音關' : '🔤 拼音開';
  }
}

function populateVoiceOptions() {
  const voices = speechEngine.getJapaneseVoices();
  voiceSelect.innerHTML = '';
  if (voices.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = '系統預設日文語音（ja-JP）';
    voiceSelect.appendChild(opt);
    return;
  }
  const autoOpt = document.createElement('option');
  autoOpt.value = '';
  autoOpt.textContent = `自動選擇最佳語音（${voices[0].name}）`;
  voiceSelect.appendChild(autoOpt);

  voices.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.name;
    opt.textContent = `${v.name} (${v.lang})`;
    if (v.name === appState.settings.voiceName) opt.selected = true;
    voiceSelect.appendChild(opt);
  });
}

// ===== 視圖切換 =====
function stopEarTraining() {
  earRunning = false;
  earSessionId += 1;
  speechEngine.stopSpeaking();
}

function navigateTo(view) {
  currentView = view;
  const meta = VIEW_META[view] || VIEW_META.dashboard;
  topbarTitle.textContent = meta.title;
  topbarSubtitle.textContent = meta.sub;

  document.querySelectorAll('.nav-item, .bottom-nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });

  stopEarTraining();
  speechEngine.stopRecognition();
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderCurrentView(animate = true) {
  activeCanvas = null;
  if (animate) {
    mainContent.classList.remove('view-enter');
    void mainContent.offsetWidth;
    mainContent.classList.add('view-enter');
  }
  switch (currentView) {
    case 'dashboard': renderDashboard(); break;
    case 'roadmap': renderRoadmap(); break;
    case 'kana': renderKanaView(); break;
    case 'lessons': renderLessonsView(); break;
    case 'quiz': renderQuizView(); break;
    case 'tutor': renderTutorView(); break;
    default: renderDashboard();
  }
}

async function speakWithAnimation(text, el, options = {}) {
  if (!text) return;
  if (el) el.classList.add('speaking-active');
  try {
    await speechEngine.speak(text, options);
  } finally {
    if (el) el.classList.remove('speaking-active');
  }
}

// ===== 1. 首頁儀表板 =====
function renderDashboard() {
  const totalSeion = SEION_KANA.length;
  const masteredCount = appState.masteredKana.length;
  const pct = Math.round((masteredCount / totalSeion) * 100);
  const dailyGoal = 10;
  const dailyPct = Math.min(100, Math.round((appState.todayActions / dailyGoal) * 100));
  const curLevel = getCurrentUnlockedLevel();
  const isN1Master = appState.passedExams.includes('N1');

  const nextUnmastered = SEION_KANA.find(k => !appState.masteredKana.includes(k.hira)) || SEION_KANA[0];
  const nextRowObj = KANA_ROWS.find(r => r.id === nextUnmastered.row) || KANA_ROWS[0];

  mainContent.innerHTML = `
    <section class="hero-card">
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom: 10px;">
        <span class="badge" style="background: rgba(255,255,255,0.2); color: #fff;">
          🎖️ 目前解鎖段位：${isN1Master ? '👑 JLPT N1 大師' : curLevel.label}
        </span>
      </div>
      <h2>${curLevel.id === 'starter' ? '從五十音出發，邁向 JLPT N1！' : `歡迎來到 ${curLevel.label} 專屬學習階段！`}</h2>
      <p>
        ${curLevel.id === 'starter'
          ? '本系統採嚴格分級制度：先學完五十音並通過「五十音晉級考」，即可解鎖 JLPT N5，一路晉級到 N1！'
          : `${curLevel.tagline}。專心完成本級課程後，點擊參加「${curLevel.label} 晉級考試」解鎖 ${curLevel.nextLabel}！`
        }
      </p>
      <div class="btn-row">
        <button class="btn btn-hero" id="dash-start-current">
          ${curLevel.id === 'starter' ? `あ 繼續學習 ${nextRowObj.label}` : `📖 進入 ${curLevel.label} 專屬課程`}
        </button>
        <button class="btn" style="background: rgba(255,255,255,0.2); color:#fff;" id="dash-take-exam">
          🏆 挑戰 ${curLevel.label} 晉級考
        </button>
      </div>
    </section>

    <section class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">目前最高段位</span>
        <span class="stat-value" style="font-size:1.2rem;">${isN1Master ? '👑 N1 大師' : curLevel.badge}</span>
        <span class="stat-sub">已通過 ${appState.passedExams.length} / 6 關</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">五十音熟練度</span>
        <span class="stat-value">${masteredCount} / ${totalSeion}</span>
        <span class="stat-sub">完成 ${pct}%</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">連續學習天數</span>
        <span class="stat-value">🔥 ${appState.streak} 天</span>
        <span class="stat-sub">今日進度 ${dailyPct}%</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">待複習錯題</span>
        <span class="stat-value">${appState.mistakes.length} 題</span>
        <span class="stat-sub">${appState.mistakes.length > 0 ? '點擊下方加強' : '表現很棒！'}</span>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h3 class="card-title">📊 晉級路線進度（入門 → N5 → N4 → N3 → N2 → N1）</h3>
        <button class="btn btn-outline btn-sm" id="dash-go-roadmap">查看完整地圖 →</button>
      </div>
      <div class="btn-row">
        ${LEVEL_ORDER.map(id => {
          const m = LEVEL_META[id];
          const passed = appState.passedExams.includes(id);
          const unlocked = isLevelUnlocked(id);
          return `
            <span class="badge ${passed ? 'badge-green' : unlocked ? 'badge-blue' : ''}" style="${!unlocked ? 'background:var(--bg-soft); color:var(--text-muted);' : ''}">
              ${passed ? '✅' : unlocked ? '🎯' : '🔒'} ${m.badge}
            </span>
          `;
        }).join('')}
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h3 class="card-title">⚡ 快速功能入口</h3>
      </div>
      <div class="btn-row">
        <button class="btn btn-secondary" data-jump="kana">✍️ 五十音＆手寫板</button>
        <button class="btn btn-secondary" id="dash-go-confusing">🔍 易混淆假名特訓</button>
        <button class="btn btn-secondary" id="dash-go-loanword">🍔 外來語猜字遊戲</button>
        <button class="btn btn-secondary" id="dash-go-ear">🎧 通勤磨耳朵模式</button>
        <button class="btn btn-secondary" data-jump="lessons">📖 分級課程 (N5~N1)</button>
        <button class="btn btn-secondary" data-jump="tutor">🤖 問 AI 日文老師</button>
      </div>
    </section>

    ${appState.mistakes.length > 0 ? `
      <section class="card">
        <div class="card-header">
          <h3 class="card-title">📌 錯題本（點擊聽發音複習）</h3>
          <span class="badge badge-sakura">${appState.mistakes.length} 項</span>
        </div>
        <div class="vocab-grid">
          ${appState.mistakes.slice(0, 6).map(m => `
            <div class="vocab-card">
              <div>
                <div class="vocab-jp jp">${escapeHtml(m.jp)} <span class="vocab-romaji">(${escapeHtml(m.romaji)})</span></div>
                <div class="vocab-kana">${escapeHtml(m.zh || '五十音假名')}・答錯 ${m.count} 次</div>
              </div>
              <div class="btn-row">
                <button class="btn btn-secondary btn-sm speak-btn" data-speak="${escapeHtml(m.jp)}">🔊</button>
                <button class="btn btn-outline btn-sm clear-mistake-btn" data-jp="${escapeHtml(m.jp)}">已學會</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    ` : ''}
  `;

  document.getElementById('dash-start-current')?.addEventListener('click', () => {
    if (curLevel.id === 'starter') {
      kanaTab = 'hira';
      kanaRowFilter = nextRowObj.id;
      selectedKana = nextUnmastered;
      navigateTo('kana');
    } else {
      lessonLevelId = curLevel.id;
      navigateTo('lessons');
    }
  });

  document.getElementById('dash-take-exam')?.addEventListener('click', () => {
    startPromotionExam(curLevel.id);
  });

  document.getElementById('dash-go-roadmap')?.addEventListener('click', () => navigateTo('roadmap'));
  document.getElementById('dash-go-confusing')?.addEventListener('click', () => {
    kanaTab = 'confusing';
    navigateTo('kana');
  });
  document.getElementById('dash-go-loanword')?.addEventListener('click', () => {
    quizTab = 'loanword';
    navigateTo('quiz');
  });
  document.getElementById('dash-go-ear')?.addEventListener('click', () => {
    quizTab = 'ear';
    navigateTo('quiz');
  });

  mainContent.querySelectorAll('[data-jump]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.jump));
  });

  bindSpeakButtons();
  mainContent.querySelectorAll('.clear-mistake-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      clearMistake(appState, btn.dataset.jp);
      showToast('已移出錯題本！');
      renderDashboard();
    });
  });
}

// ===== 2. 系統學習路線圖（6 階段嚴格晉級制） =====
function renderRoadmap() {
  mainContent.innerHTML = `
    <section class="card">
      <div class="card-header" style="margin-bottom: 6px;">
        <h2 class="card-title">🗺️ 零基礎到 JLPT N1：6 階段晉級地圖</h2>
        ${renderJlptBadge('入門 → N1 嚴格分級')}
      </div>
      <p style="margin: 0; font-size: 0.9rem; color: var(--text-secondary);">
        每個等級獨立學習、絕不混雜！完成該階段後，通過<strong>晉級考試（答對率 80%）</strong>即可正式解鎖下一等級。
      </p>
    </section>

    <div class="roadmap-list">
      ${LEVEL_ORDER.map((id, idx) => {
        const m = LEVEL_META[id];
        const unlocked = isLevelUnlocked(id);
        const passed = appState.passedExams.includes(id);
        return `
          <article class="card roadmap-stage ${!unlocked ? 'level-pill-locked' : ''}">
            <div class="stage-num" style="background:${passed ? 'var(--matcha)' : unlocked ? 'var(--primary)' : '#9aa5b1'};">
              ${passed ? '✓' : unlocked ? idx + 1 : '🔒'}
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <h3 class="card-title">${escapeHtml(m.label)}</h3>
                <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                  ${renderJlptBadge(m.badge)}
                  <span class="badge ${passed ? 'badge-green' : unlocked ? 'badge-blue' : ''}" style="${!unlocked ? 'background:var(--bg-soft); color:var(--text-muted);' : ''}">
                    ${passed ? '已通關' : unlocked ? '學習中' : '未解鎖'}
                  </span>
                </div>
              </div>
              <p style="margin: 8px 0 4px; font-size: 0.9rem;">${escapeHtml(m.tagline)}</p>
              <p style="margin: 0 0 12px; font-size: 0.84rem; color: var(--text-secondary);">🎯 <strong>過關目標：</strong>${escapeHtml(m.goal)}</p>
              ${unlocked ? `
                <div class="btn-row">
                  <button class="btn btn-secondary btn-sm roadmap-study-btn" data-level="${id}">
                    📖 進入 ${m.label} 學習
                  </button>
                  <button class="btn ${passed ? 'btn-outline' : 'btn-primary'} btn-sm roadmap-exam-btn" data-level="${id}">
                    🏆 ${passed ? '重考晉級考' : `參加 ${m.label} 晉級考`}
                  </button>
                </div>
              ` : `
                <div style="font-size:0.84rem; color:var(--text-muted);">
                  🔒 需先通過上一階段「${LEVEL_META[LEVEL_ORDER[idx - 1]].label}」晉級考試後解鎖
                </div>
              `}
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  mainContent.querySelectorAll('.roadmap-study-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const lv = btn.dataset.level;
      if (lv === 'starter') {
        navigateTo('kana');
      } else {
        lessonLevelId = lv;
        navigateTo('lessons');
      }
    });
  });

  mainContent.querySelectorAll('.roadmap-exam-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      startPromotionExam(btn.dataset.level);
    });
  });
}

// ===== 3. 五十音 & 觸控手寫板 =====
function renderKanaView() {
  if (kanaTab === 'advanced') {
    renderAdvancedKanaView();
    return;
  }
  if (kanaTab === 'confusing') {
    renderConfusingKanaView();
    return;
  }

  const isHira = kanaTab === 'hira';
  const list = kanaRowFilter === 'all'
    ? SEION_KANA
    : SEION_KANA.filter(k => k.row === kanaRowFilter);

  const currentRowMeta = KANA_ROWS.find(r => r.id === kanaRowFilter);
  const displayChar = isHira ? selectedKana.hira : selectedKana.kata;
  const pairChar = isHira ? selectedKana.kata : selectedKana.hira;
  const isMastered = appState.masteredKana.includes(selectedKana.hira);

  mainContent.innerHTML = `
    <div class="tabs" role="tablist">
      <button class="tab-btn ${kanaTab === 'hira' ? 'active' : ''}" data-kana-tab="hira">平假名（ひらがな）</button>
      <button class="tab-btn ${kanaTab === 'kata' ? 'active' : ''}" data-kana-tab="kata">片假名（カタカナ）</button>
      <button class="tab-btn ${kanaTab === 'advanced' ? 'active' : ''}" data-kana-tab="advanced">進階發音</button>
      <button class="tab-btn ${kanaTab === 'confusing' ? 'active' : ''}" data-kana-tab="confusing">🔍 易混淆特訓</button>
    </div>

    <div class="kana-row-selector">
      <button class="tab-btn ${kanaRowFilter === 'all' ? 'active' : ''}" data-row="all">全部 46 字</button>
      ${KANA_ROWS.map(r => `
        <button class="tab-btn ${kanaRowFilter === r.id ? 'active' : ''}" data-row="${r.id}">${r.label}</button>
      `).join('')}
    </div>

    <div class="kana-layout">
      <!-- 左側：假名選單網格 -->
      <section class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${kanaRowFilter === 'all' ? '五十音清音總表' : `${currentRowMeta.label} 練習`}</h3>
            <p style="margin:2px 0 0; font-size:0.82rem; color:var(--text-muted);">
              ${kanaRowFilter === 'all' ? '綠色外框代表已標記熟練，點擊任一字立即發音' : escapeHtml(currentRowMeta.desc)}
            </p>
          </div>
          <button class="btn btn-secondary btn-sm" id="play-row-btn">🔊 連播此區</button>
        </div>

        <div class="kana-grid">
          ${list.map(k => {
            const mainCh = isHira ? k.hira : k.kata;
            const subCh = isHira ? k.kata : k.hira;
            const mastered = appState.masteredKana.includes(k.hira);
            const selected = selectedKana.hira === k.hira;
            return `
              <button class="kana-cell ${selected ? 'selected' : ''} ${mastered ? 'mastered' : ''}" data-hira="${k.hira}">
                <span class="kana-char">${mainCh}</span>
                <span class="kana-romaji">${k.romaji}</span>
                <span class="kana-sub-char">${subCh}</span>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <!-- 右側：發音詳情 + 觸控手寫描紅畫布 -->
      <section class="card">
        <div class="kana-detail-hero">
          <div class="kana-big-display">
            <span class="kana-big-main pop-bounce" id="kana-big-char">${displayChar}</span>
            <div>
              <div class="kana-big-romaji">${selectedKana.romaji}</div>
              <div class="kana-big-pair">${isHira ? '片假名' : '平假名'}：${pairChar}</div>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button class="btn btn-primary btn-sm" id="speak-selected-kana">🔊 聽發音</button>
            <button class="btn ${isMastered ? 'btn-matcha' : 'btn-outline'} btn-sm" id="toggle-master-btn">
              ${isMastered ? '✅ 已熟練' : '☆ 標記熟練'}
            </button>
          </div>
        </div>

        <div class="tip-box">
          <strong>發音＆記憶口訣：</strong>${escapeHtml(selectedKana.tip)}
        </div>

        <div class="example-line" style="margin-bottom: 14px;">
          <div>
            <div style="font-size:0.78rem; color:var(--text-muted); display:flex; align-items:center; gap:6px;">
              <span>代表單字</span>
              ${renderJlptBadge('N5')}
            </div>
            <div class="jp" style="font-weight:700; color:var(--primary); font-size:1.08rem;">
              ${selectedKana.word.jp} <span style="font-size:0.85rem; color:var(--accent);">(${selectedKana.word.romaji})</span>
            </div>
            <div style="font-size:0.88rem;">${selectedKana.word.zh}</div>
          </div>
          <button class="btn btn-secondary btn-sm speak-btn" data-speak="${selectedKana.word.jp}">🔊 聽單字</button>
        </div>

        <!-- 手寫描紅區 -->
        <div style="margin-top: 8px;">
          <div class="card-header" style="margin-bottom: 8px;">
            <h4 class="card-title" style="font-size:0.96rem;">✍️ 手寫描紅板（支援手指／觸控筆）</h4>
            <div class="btn-row">
              <button class="btn btn-outline btn-sm" id="toggle-watermark-btn">${showWatermark ? '隱藏底稿' : '顯示底稿'}</button>
              <button class="btn btn-outline btn-sm" id="undo-canvas-btn">↩ 復原</button>
              <button class="btn btn-outline btn-sm" id="clear-canvas-btn">🗑 清除</button>
            </div>
          </div>
          <div class="canvas-wrapper">
            <div class="canvas-guide-grid"></div>
            <div class="canvas-watermark ${showWatermark ? '' : 'hidden'}">${displayChar}</div>
            <canvas id="kana-canvas" class="drawing-canvas"></canvas>
          </div>
        </div>
      </section>
    </div>

    <section class="card exam-banner">
      <div class="card-header" style="margin-bottom:6px;">
        <h3 class="card-title" style="color:#fff;">🏆 準備好晉級 JLPT N5 了嗎？</h3>
        <span class="badge" style="background:rgba(255,255,255,0.22); color:#fff;">
          ${appState.passedExams.includes('starter') ? '✅ 已通關（已解鎖 N5）' : '通過解鎖 JLPT N5'}
        </span>
      </div>
      <p style="margin:0 0 12px; font-size:0.9rem; opacity:0.92;">
        學完五十音平／片假名後，參加「五十音晉級考試」（5 題答對 4 題即合格），即可正式進入 JLPT N5 專屬學習頁面！
      </p>
      <div class="btn-row">
        <button class="btn btn-hero" id="kana-start-exam-btn">🏆 立即參加五十音晉級考</button>
        ${isLevelUnlocked('N5') ? `<button class="btn" style="background:rgba(255,255,255,0.2); color:#fff;" id="kana-go-n5-btn">🚀 前往 JLPT N5 課程</button>` : ''}
      </div>
    </section>
  `;

  // 綁定分頁與行篩選
  mainContent.querySelectorAll('[data-kana-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      kanaTab = btn.dataset.kanaTab;
      renderKanaView();
    });
  });

  mainContent.querySelectorAll('[data-row]').forEach(btn => {
    btn.addEventListener('click', () => {
      kanaRowFilter = btn.dataset.row;
      if (kanaRowFilter !== 'all') {
        const firstInRow = SEION_KANA.find(k => k.row === kanaRowFilter);
        if (firstInRow) selectedKana = firstInRow;
      }
      renderKanaView();
    });
  });

  // 點擊假名卡片：選取並立即唸出聲音
  mainContent.querySelectorAll('.kana-cell').forEach(btn => {
    btn.addEventListener('click', () => {
      const found = SEION_KANA.find(k => k.hira === btn.dataset.hira);
      if (found) {
        selectedKana = found;
        speechEngine.speak(found.hira);
        recordStudyAction(appState, 1);
        renderKanaView();
      }
    });
  });

  document.getElementById('speak-selected-kana')?.addEventListener('click', (e) => {
    const bigEl = document.getElementById('kana-big-char');
    triggerPulseClass(bigEl, 'pop-bounce', 400);
    speakWithAnimation(selectedKana.hira, e.currentTarget);
  });

  document.getElementById('play-row-btn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const seq = list.slice(0, 10);
    showToast(`依序播放 ${seq.length} 個假名發音...`);
    btn.classList.add('speaking-active');
    try {
      for (const item of seq) {
        await speechEngine.speak(item.hira);
        await new Promise(r => setTimeout(r, 280));
      }
    } finally {
      btn.classList.remove('speaking-active');
    }
  });

  document.getElementById('toggle-master-btn')?.addEventListener('click', (e) => {
    const nowMastered = toggleMasteredKana(appState, selectedKana.hira);
    if (nowMastered) {
      const rect = e.currentTarget.getBoundingClientRect();
      spawnCelebration(rect.left + rect.width / 2, rect.top);
    }
    showToast(nowMastered ? `🌸 太棒了！已將「${selectedKana.hira}」標記為熟練` : `已取消「${selectedKana.hira}」的熟練標記`);
    renderKanaView();
  });

  bindSpeakButtons();

  // 初始化手寫畫布
  const canvasEl = document.getElementById('kana-canvas');
  if (canvasEl) {
    activeCanvas = new HandwritingCanvas(canvasEl);
    document.getElementById('clear-canvas-btn')?.addEventListener('click', () => activeCanvas.clear());
    document.getElementById('undo-canvas-btn')?.addEventListener('click', () => activeCanvas.undo());
    document.getElementById('toggle-watermark-btn')?.addEventListener('click', () => {
      showWatermark = !showWatermark;
      renderKanaView();
    });
  }

  document.getElementById('kana-start-exam-btn')?.addEventListener('click', () => {
    startPromotionExam('starter');
  });
  document.getElementById('kana-go-n5-btn')?.addEventListener('click', () => {
    lessonLevelId = 'N5';
    navigateTo('lessons');
  });
}

function renderAdvancedKanaView() {
  mainContent.innerHTML = `
    <div class="tabs">
      <button class="tab-btn" data-kana-tab="hira">平假名（ひらがな）</button>
      <button class="tab-btn" data-kana-tab="kata">片假名（カタカナ）</button>
      <button class="tab-btn active" data-kana-tab="advanced">進階發音</button>
      <button class="tab-btn" data-kana-tab="confusing">🔍 易混淆特訓</button>
    </div>

    <section class="card">
      <h3 class="card-title" style="margin-bottom:8px;">1. 濁音（゛）與半濁音（゜）</h3>
      <p style="margin:0 0 12px; font-size:0.88rem; color:var(--text-secondary);">
        在清音右上角加上兩點「゛」變成濁音（聲帶振動），加上小圈圈「゜」變成半濁音（p 的音）。點擊任一字聽發音！
      </p>
      ${DAKUON_KANA.map(group => `
        <div style="margin-bottom: 14px;">
          <div style="font-size:0.86rem; font-weight:700; color:var(--primary); margin-bottom:6px;">${group.group}</div>
          <div class="kana-grid">
            ${group.items.map(k => `
              <button class="kana-cell speak-btn" data-speak="${k.hira}">
                <span class="kana-char">${k.hira}</span>
                <span class="kana-romaji">${k.romaji}</span>
                <span class="kana-sub-char">${k.kata}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </section>

    <section class="card">
      <h3 class="card-title" style="margin-bottom:8px;">2. 拗音（い段假名 + 小寫 ゃ・ゅ・ょ）</h3>
      <p style="margin:0 0 12px; font-size:0.88rem; color:var(--text-secondary);">
        兩個字合起來唸成「一個音拍」，例如 き + ゃ = きゃ (kya)。點擊感受連音發音！
      </p>
      <div class="kana-grid" style="grid-template-columns: repeat(auto-fill, minmax(74px, 1fr));">
        ${YOON_KANA.map(k => `
          <button class="kana-cell speak-btn" data-speak="${k.hira}">
            <span class="kana-char" style="font-size:1.25rem;">${k.hira}</span>
            <span class="kana-romaji">${k.romaji}</span>
            <span class="kana-sub-char">${k.kata}</span>
          </button>
        `).join('')}
      </div>
    </section>

    ${SPECIAL_RULES.map(rule => `
      <section class="card grammar-card">
        <h3 class="card-title">${escapeHtml(rule.title)}</h3>
        <p style="margin: 8px 0 12px; font-size: 0.9rem; color: var(--text-secondary);">${escapeHtml(rule.desc)}</p>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${rule.pairs.map(p => `
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
              <button class="btn btn-outline speak-btn" style="flex-direction:column; height:auto; padding:10px; white-space:normal;" data-speak="${p.a.jp}">
                <span class="jp" style="font-size:1.1rem; color:var(--primary);">🔊 ${p.a.jp}</span>
                <span style="font-size:0.78rem; color:var(--accent);">${p.a.romaji}</span>
                <span style="font-size:0.82rem; color:var(--text-secondary);">${p.a.zh}</span>
              </button>
              <button class="btn btn-secondary speak-btn" style="flex-direction:column; height:auto; padding:10px; white-space:normal;" data-speak="${p.b.jp}">
                <span class="jp" style="font-size:1.1rem; color:var(--primary);">🔊 ${p.b.jp}</span>
                <span style="font-size:0.78rem; color:var(--accent);">${p.b.romaji}</span>
                <span style="font-size:0.82rem; color:var(--text-secondary);">${p.b.zh}</span>
              </button>
            </div>
          `).join('')}
        </div>
      </section>
    `).join('')}
  `;

  mainContent.querySelectorAll('[data-kana-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      kanaTab = btn.dataset.kanaTab;
      renderKanaView();
    });
  });
  bindSpeakButtons();
}

function generateConfusingQuiz() {
  const group = CONFUSING_KANA_GROUPS[Math.floor(Math.random() * CONFUSING_KANA_GROUPS.length)];
  const answer = group.items[Math.floor(Math.random() * group.items.length)];
  confusingQuiz = { group, answer, selectedChar: null };
}

function renderConfusingKanaView() {
  if (!confusingQuiz) generateConfusingQuiz();
  const cq = confusingQuiz;
  const answered = cq.selectedChar !== null;

  mainContent.innerHTML = `
    <div class="tabs">
      <button class="tab-btn" data-kana-tab="hira">平假名（ひらがな）</button>
      <button class="tab-btn" data-kana-tab="kata">片假名（カタカナ）</button>
      <button class="tab-btn" data-kana-tab="advanced">進階發音</button>
      <button class="tab-btn active" data-kana-tab="confusing">🔍 易混淆特訓</button>
    </div>

    <section class="card" style="text-align:center;">
      <span class="badge badge-sakura" style="margin-bottom:8px;">⚡ 雙胞胎快閃辨識測驗</span>
      <h3 class="card-title" style="margin-bottom:8px;">請聽發音，從長超像的字中選出「${cq.answer.romaji}」！</h3>
      <div class="btn-row" style="justify-content:center; margin-bottom:12px;">
        <button class="btn btn-primary btn-sm" id="confusing-play-btn">🔊 播放發音</button>
      </div>
      <div class="confusing-grid" style="max-width:360px; margin:0 auto;">
        ${cq.group.items.map(it => {
          let cls = '';
          if (answered) {
            if (it.char === cq.answer.char) cls = 'correct pop-bounce';
            else if (it.char === cq.selectedChar) cls = 'wrong shake-error';
          }
          return `
            <button class="quiz-option-btn jp ${cls}" data-cq-char="${it.char}" ${answered ? 'disabled' : ''} style="font-size:2.4rem; min-height:86px;">
              ${it.char}
              ${answered ? `<div style="font-size:0.8rem; font-weight:600;">${it.romaji}</div>` : ''}
            </button>
          `;
        }).join('')}
      </div>
      ${answered ? `
        <div class="tip-box" style="text-align:left; margin-top:14px;">
          <strong>${cq.selectedChar === cq.answer.char ? '🎉 眼力超強！答對了！' : '💡 辨識秘訣：'}</strong>${escapeHtml(cq.group.diffTip)}
        </div>
        <button class="btn btn-primary btn-sm" id="confusing-next-btn">下一組雙胞胎 →</button>
      ` : ''}
    </section>

    <section class="card">
      <h3 class="card-title" style="margin-bottom:4px;">🔍 新手最容易搞混的 6 組假名對比</h3>
      <p style="margin:0 0 12px; font-size:0.86rem; color:var(--text-secondary);">點擊任一張放大假名卡即可立即聽發音並記住辨識口訣！</p>
      <div style="display:flex; flex-direction:column; gap:14px;">
        ${CONFUSING_KANA_GROUPS.map(g => `
          <div style="border:1px solid var(--border); border-radius:var(--radius-md); padding:14px;">
            <div style="font-weight:700; color:var(--primary); margin-bottom:6px;">${escapeHtml(g.title)}</div>
            <div style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:8px;">💡 ${escapeHtml(g.diffTip)}</div>
            <div class="confusing-grid">
              ${g.items.map(it => `
                <button class="confusing-tile speak-btn" data-speak="${it.char}">
                  <span class="confusing-big">${it.char}</span>
                  <span class="vocab-romaji">${it.romaji}</span>
                  <span style="font-size:0.78rem; color:var(--text-secondary);">${escapeHtml(it.hint)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  mainContent.querySelectorAll('[data-kana-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      kanaTab = btn.dataset.kanaTab;
      renderKanaView();
    });
  });

  document.getElementById('confusing-play-btn')?.addEventListener('click', (e) => {
    speakWithAnimation(cq.answer.char, e.currentTarget);
  });

  mainContent.querySelectorAll('[data-cq-char]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (cq.selectedChar !== null) return;
      cq.selectedChar = btn.dataset.cqChar;
      recordStudyAction(appState, 1);
      if (cq.selectedChar === cq.answer.char) {
        const rect = e.currentTarget.getBoundingClientRect();
        spawnCelebration(rect.left + rect.width / 2, rect.top);
      }
      renderConfusingKanaView();
    });
  });

  document.getElementById('confusing-next-btn')?.addEventListener('click', () => {
    generateConfusingQuiz();
    renderConfusingKanaView();
    speechEngine.speak(confusingQuiz.answer.char);
  });

  bindSpeakButtons();
}

// ===== 4. 嚴格分級課程頁面（JLPT N5 / N4 / N3 / N2 / N1 獨立隔離） =====
function renderLessonsView() {
  const jlptIds = ['N5', 'N4', 'N3', 'N2', 'N1'];
  if (!jlptIds.includes(lessonLevelId)) lessonLevelId = 'N5';

  const meta = LEVEL_META[lessonLevelId];
  const unlocked = isLevelUnlocked(lessonLevelId);
  const passed = appState.passedExams.includes(lessonLevelId);
  const prevId = LEVEL_ORDER[meta.index - 1];
  const prevMeta = LEVEL_META[prevId];

  let levelContentHtml = '';

  if (!unlocked) {
    levelContentHtml = `
      <section class="card level-locked-card">
        <div style="font-size: 3rem; margin-bottom: 10px;">🔒</div>
        <div style="margin-bottom: 8px;">${renderJlptBadge(lessonLevelId)}</div>
        <h3 class="card-title" style="font-size: 1.2rem; margin-bottom: 8px;">${escapeHtml(meta.label)} 尚未解鎖</h3>
        <p style="margin: 0 auto 18px; max-width: 440px; font-size: 0.92rem; color: var(--text-secondary);">
          為了避免不同程度混雜影響學習效果，請先完成並通過上一階段 <strong>「${escapeHtml(prevMeta.label)}」的晉級考試</strong>，即可正式解鎖 ${escapeHtml(meta.label)} 專屬課程！
        </p>
        <div class="btn-row" style="justify-content:center;">
          ${isLevelUnlocked(prevId) ? `
            <button class="btn btn-primary" id="locked-take-prev-exam">
              🏆 前往「${escapeHtml(prevMeta.label)}」晉級考試
            </button>
            <button class="btn btn-outline" id="locked-go-prev-study">
              📖 先複習 ${escapeHtml(prevMeta.label)}
            </button>
          ` : `
            <button class="btn btn-primary" id="locked-go-roadmap">
              🗺️ 查看目前解鎖進度
            </button>
          `}
        </div>
      </section>
    `;
  } else {
    const data = JLPT_CURRICULUM[lessonLevelId];
    let innerHtml = '';

    if (lessonTab === 'vocab') {
      innerHtml = `
        <div class="vocab-grid">
          ${data.vocab.map(v => `
            <div class="vocab-card">
              <div>
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  <span class="vocab-jp jp">${escapeHtml(v.jp)}</span>
                  ${renderJlptBadge(lessonLevelId)}
                </div>
                ${renderPitchAccent(v.kana, v.accent)}
                <div class="vocab-romaji">${escapeHtml(v.romaji)}</div>
                <div class="vocab-zh">${escapeHtml(v.zh)}</div>
              </div>
              <button class="btn btn-secondary btn-sm speak-btn" data-speak="${escapeHtml(v.kana)}" aria-label="播放發音">
                🔊 聽發音
              </button>
            </div>
          `).join('')}
        </div>
      `;
    } else if (lessonTab === 'grammar') {
      innerHtml = data.grammar.map(g => `
        <article class="card grammar-card">
          <div class="card-header" style="margin-bottom: 4px;">
            <h3 class="card-title">${escapeHtml(g.title)}</h3>
            ${renderJlptBadge(lessonLevelId)}
          </div>
          <div class="grammar-pattern jp">${escapeHtml(g.pattern)}</div>
          <p style="margin:0 0 10px; font-size:0.9rem; color:var(--text-secondary);">${escapeHtml(g.explanation)}</p>
          ${g.examples.map(ex => `
            <div class="example-line">
              <div>
                <div class="jp" style="font-weight:700; color:var(--primary);">${escapeHtml(ex.jp)}</div>
                <div class="romaji-text" style="font-size:0.8rem; color:var(--accent);">${escapeHtml(ex.romaji)}</div>
                <div style="font-size:0.88rem;">${escapeHtml(ex.zh)}</div>
              </div>
              <button class="btn btn-secondary btn-sm speak-btn" data-speak="${escapeHtml(ex.jp)}">🔊</button>
            </div>
          `).join('')}
        </article>
      `).join('');
    } else {
      const scene = data.dialogue;
      innerHtml = `
        <article class="card">
          <div class="card-header">
            <div>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <h3 class="card-title">${escapeHtml(scene.title)}</h3>
                ${renderJlptBadge(lessonLevelId)}
              </div>
              <p style="margin:2px 0 0; font-size:0.84rem; color:var(--text-secondary);">${escapeHtml(scene.desc)}</p>
            </div>
            <button class="btn btn-primary btn-sm" id="play-level-dialogue-btn">🔊 整段播放</button>
          </div>
          <div class="dialogue-list">
            ${scene.lines.map((line, lIdx) => `
              <div class="dialogue-bubble ${lIdx % 2 === 1 ? 'speaker-b' : ''}">
                <div class="dialogue-speaker">${escapeHtml(line.speaker)}</div>
                <div class="jp" style="font-weight:700; font-size:1.05rem; color:var(--primary);">${escapeHtml(line.jp)}</div>
                <div class="romaji-text" style="font-size:0.8rem; color:var(--accent);">${escapeHtml(line.romaji)}</div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:4px;">
                  <span style="font-size:0.88rem;">${escapeHtml(line.zh)}</span>
                  <button class="btn btn-outline btn-sm speak-btn" data-speak="${escapeHtml(line.jp)}">🔊 朗讀</button>
                </div>
              </div>
            `).join('')}
          </div>
        </article>
      `;
    }

    levelContentHtml = `
      <section class="card" style="padding:14px 16px;">
        <div class="card-header" style="margin-bottom:4px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <h2 class="card-title">${escapeHtml(meta.label)} 專屬學習教室</h2>
            ${renderJlptBadge(lessonLevelId)}
            ${passed ? `<span class="badge badge-green">✅ 已通過晉級考</span>` : ''}
          </div>
        </div>
        <p style="margin:0; font-size:0.88rem; color:var(--text-secondary);">${escapeHtml(meta.tagline)}</p>
      </section>

      <div class="tabs">
        <button class="tab-btn ${lessonTab === 'vocab' ? 'active' : ''}" data-lesson-tab="vocab">🍎 ${lessonLevelId} 核心單字</button>
        <button class="tab-btn ${lessonTab === 'grammar' ? 'active' : ''}" data-lesson-tab="grammar">📐 ${lessonLevelId} 必考文法</button>
        <button class="tab-btn ${lessonTab === 'dialogue' ? 'active' : ''}" data-lesson-tab="dialogue">💬 ${lessonLevelId} 實戰會話</button>
      </div>

      ${innerHtml}

      <section class="card exam-banner">
        <div class="card-header" style="margin-bottom:6px;">
          <h3 class="card-title" style="color:#fff;">
            🏆 ${meta.nextId ? `挑戰 ${meta.label} 晉級考 → 解鎖 ${meta.nextLabel}` : '👑 挑戰 JLPT N1 終極檢定考！'}
          </h3>
        </div>
        <p style="margin:0 0 12px; font-size:0.88rem; opacity:0.92;">
          共 5 題精選測驗（含語音聽力與文法），答對 4 題以上即合格${meta.nextId ? `並解鎖 ${meta.nextLabel} 專屬頁面` : '並獲得 N1 大師認證'}！
        </p>
        <div class="btn-row">
          <button class="btn btn-hero" id="level-start-exam-btn">🏆 開始 ${meta.label} 晉級考試</button>
          ${meta.nextId && isLevelUnlocked(meta.nextId) ? `
            <button class="btn" style="background:rgba(255,255,255,0.2); color:#fff;" id="level-go-next-btn">
              🚀 前往下一級 ${meta.nextLabel}
            </button>
          ` : ''}
        </div>
      </section>
    `;
  }

  mainContent.innerHTML = `
    <div class="tabs" role="tablist" aria-label="JLPT 等級切換">
      ${jlptIds.map(id => {
        const u = isLevelUnlocked(id);
        const p = appState.passedExams.includes(id);
        return `
          <button class="tab-btn ${lessonLevelId === id ? 'active' : ''} ${!u ? 'level-pill-locked' : ''}" data-level-select="${id}">
            ${p ? '✅' : u ? '📖' : '🔒'} ${id}
          </button>
        `;
      }).join('')}
    </div>
    ${levelContentHtml}
  `;

  mainContent.querySelectorAll('[data-level-select]').forEach(btn => {
    btn.addEventListener('click', () => {
      lessonLevelId = btn.dataset.levelSelect;
      renderLessonsView();
    });
  });

  mainContent.querySelectorAll('[data-lesson-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      lessonTab = btn.dataset.lessonTab;
      renderLessonsView();
    });
  });

  document.getElementById('locked-take-prev-exam')?.addEventListener('click', () => {
    startPromotionExam(prevId);
  });
  document.getElementById('locked-go-prev-study')?.addEventListener('click', () => {
    if (prevId === 'starter') navigateTo('kana');
    else {
      lessonLevelId = prevId;
      renderLessonsView();
    }
  });
  document.getElementById('locked-go-roadmap')?.addEventListener('click', () => navigateTo('roadmap'));

  document.getElementById('play-level-dialogue-btn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const scene = JLPT_CURRICULUM[lessonLevelId]?.dialogue;
    if (!scene) return;
    showToast(`正在播放：${scene.title}`);
    btn.classList.add('speaking-active');
    try {
      for (const line of scene.lines) {
        await speechEngine.speak(line.jp);
        await new Promise(r => setTimeout(r, 420));
      }
    } finally {
      btn.classList.remove('speaking-active');
    }
  });

  document.getElementById('level-start-exam-btn')?.addEventListener('click', () => {
    startPromotionExam(lessonLevelId);
  });

  document.getElementById('level-go-next-btn')?.addEventListener('click', () => {
    if (meta.nextId) {
      lessonLevelId = meta.nextId;
      renderLessonsView();
    }
  });

  bindSpeakButtons();
}

// ===== 5. 晉級考試與聽說測驗中心 =====
function buildStarterExamQuestions() {
  const shuffled = [...SEION_KANA].sort(() => Math.random() - 0.5).slice(0, 5);
  return shuffled.map((ans, idx) => {
    const distractors = SEION_KANA
      .filter(k => k.hira !== ans.hira)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const choices = [ans, ...distractors].sort(() => Math.random() - 0.5);
    const answerIndex = choices.findIndex(c => c.hira === ans.hira);

    if (idx % 2 === 0) {
      return {
        q: `【聽音辨字】請點播放聽日文發音，選出正確的平假名：`,
        speak: ans.hira,
        options: choices.map(c => `${c.hira}（片假名 ${c.kata}）`),
        answerIndex,
        explain: `這個發音是「${ans.hira} / ${ans.kata} (${ans.romaji})」。`
      };
    }
    return {
      q: `【平／片假名與拼音配對】請問平假名「${ans.hira}」對應的羅馬拼音與片假名是？`,
      speak: ans.hira,
      options: choices.map(c => `${c.romaji}（${c.kata}）`),
      answerIndex,
      explain: `平假名「${ans.hira}」對應羅馬拼音 ${ans.romaji}、片假名「${ans.kata}」。`
    };
  });
}

function startPromotionExam(levelId) {
  if (!isLevelUnlocked(levelId)) {
    showToast('🔒 此等級尚未解鎖，請先通過上一階段晉級考！');
    return;
  }
  const meta = LEVEL_META[levelId];
  let questions = [];
  if (levelId === 'starter') {
    questions = buildStarterExamQuestions();
  } else {
    const bank = JLPT_CURRICULUM[levelId]?.exam || [];
    questions = [...bank].sort(() => Math.random() - 0.5).slice(0, meta.totalQuestions);
  }
  activeExam = {
    levelId,
    questions,
    currentIdx: 0,
    score: 0,
    selectedIdx: null,
    finished: false
  };
  quizTab = 'exam';
  navigateTo('quiz');
}

function generateListeningQuestion() {
  const pool = SEION_KANA;
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const options = [answer];
  while (options.length < 4) {
    const candidate = pool[Math.floor(Math.random() * pool.length)];
    if (!options.some(o => o.hira === candidate.hira)) {
      options.push(candidate);
    }
  }
  options.sort(() => Math.random() - 0.5);
  currentListeningQ = { answer, options, selectedHira: null };
  listeningAnswered = false;
}

function pickSpeakingTarget() {
  const curLv = getCurrentUnlockedLevel();
  if (curLv.id === 'starter') {
    const k = SEION_KANA[Math.floor(Math.random() * SEION_KANA.length)];
    speakingTarget = { ...k.word, level: '入門' };
  } else {
    const vocabList = JLPT_CURRICULUM[curLv.id]?.vocab || JLPT_CURRICULUM.N5.vocab;
    const v = vocabList[Math.floor(Math.random() * vocabList.length)];
    speakingTarget = { ...v, level: curLv.id };
  }
  speakingFeedback = '';
}

function generateLoanwordQuestion() {
  const pool = KATAKANA_LOANWORDS;
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const options = [answer];
  while (options.length < 4) {
    const c = pool[Math.floor(Math.random() * pool.length)];
    if (!options.some(o => o.kata === c.kata)) options.push(c);
  }
  options.sort(() => Math.random() - 0.5);
  currentLoanwordQ = { answer, options, selectedKata: null };
  loanwordAnswered = false;
}

function getEarTrainingPool(levelId) {
  if (levelId === 'starter') {
    return SEION_KANA.map(k => ({
      jp: k.word.jp,
      kana: k.word.kana,
      romaji: k.word.romaji,
      zh: k.word.zh
    }));
  }
  return JLPT_CURRICULUM[levelId]?.vocab || JLPT_CURRICULUM.N5.vocab;
}

async function runEarTrainingLoop() {
  const mySession = ++earSessionId;
  earRunning = true;
  const pool = getEarTrainingPool(earLevelId);
  let idx = Math.floor(Math.random() * pool.length);

  const waitMs = (ms) => new Promise(r => setTimeout(r, ms));
  const updateEarDOM = () => {
    const jpEl = document.getElementById('ear-current-jp');
    const kanaEl = document.getElementById('ear-current-kana');
    const zhEl = document.getElementById('ear-current-zh');
    const phaseEl = document.getElementById('ear-phase-pill');
    if (jpEl && earCurrentItem) jpEl.textContent = earCurrentItem.jp;
    if (kanaEl && earCurrentItem) kanaEl.textContent = `${earCurrentItem.kana} (${earCurrentItem.romaji})`;
    if (zhEl && earCurrentItem) zhEl.textContent = earCurrentItem.zh;
    if (phaseEl) phaseEl.textContent = earPhaseText;
  };

  while (earRunning && earSessionId === mySession) {
    earCurrentItem = pool[idx % pool.length];
    idx += 1;

    earPhaseText = '🔊 第 1 遍日文朗讀...';
    updateEarDOM();
    await speechEngine.speak(earCurrentItem.kana);
    if (!earRunning || earSessionId !== mySession) break;

    await waitMs(650);
    if (!earRunning || earSessionId !== mySession) break;

    earPhaseText = '🔊 第 2 遍日文朗讀...';
    updateEarDOM();
    await speechEngine.speak(earCurrentItem.kana);
    if (!earRunning || earSessionId !== mySession) break;

    if (earSpeakZh) {
      await waitMs(450);
      if (!earRunning || earSessionId !== mySession) break;
      earPhaseText = '🇹🇼 播報中文意思...';
      updateEarDOM();
      await speechEngine.speakChinese(earCurrentItem.zh);
      if (!earRunning || earSessionId !== mySession) break;
    }

    earPhaseText = '🎤 停頓 2 秒，輪到你開口跟著唸！';
    updateEarDOM();
    await waitMs(2000);
    recordStudyAction(appState, 1);
  }
}

function renderQuizView() {
  if (!currentListeningQ) generateListeningQuestion();
  if (!currentLoanwordQ) generateLoanwordQuestion();
  if (!speakingTarget) pickSpeakingTarget();

  let bodyHtml = '';

  if (quizTab === 'exam') {
    if (!activeExam) {
      bodyHtml = `
        <section class="card">
          <h3 class="card-title" style="margin-bottom:6px;">🏆 選擇要挑戰的晉級考試</h3>
          <p style="margin:0 0 14px; font-size:0.88rem; color:var(--text-secondary);">
            每場晉級考共 <strong>5 題</strong>，答對 <strong>4 題以上（80%）</strong>即過關並解鎖下一等級！
          </p>
          <div class="vocab-grid">
            ${LEVEL_ORDER.map(id => {
              const m = LEVEL_META[id];
              const unlocked = isLevelUnlocked(id);
              const passed = appState.passedExams.includes(id);
              return `
                <div class="vocab-card ${!unlocked ? 'level-pill-locked' : ''}">
                  <div>
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <span style="font-weight:700; color:var(--primary);">${escapeHtml(m.label)}</span>
                      ${renderJlptBadge(m.badge)}
                    </div>
                    <div style="font-size:0.82rem; color:var(--text-secondary); margin-top:4px;">
                      ${passed ? '✅ 已通過此關晉級考' : unlocked ? `通過後解鎖：${m.nextLabel}` : '🔒 尚未解鎖'}
                    </div>
                  </div>
                  <button class="btn ${unlocked ? 'btn-primary' : 'btn-outline'} btn-sm pick-exam-btn" data-exam-lv="${id}" ${!unlocked ? 'disabled' : ''}>
                    ${passed ? '重考' : unlocked ? '開始考試' : '🔒'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `;
    } else if (activeExam.finished) {
      const meta = LEVEL_META[activeExam.levelId];
      const passed = activeExam.score >= meta.passScore;
      bodyHtml = `
        <section class="card" style="text-align:center; padding: 28px 18px;">
          <div style="font-size:3.2rem; margin-bottom:8px;">${passed ? '🎉🏆🎉' : '💪📚'}</div>
          <div style="margin-bottom:8px;">${renderJlptBadge(meta.badge)}</div>
          <h2 class="card-title" style="font-size:1.35rem; margin-bottom:6px;">
            ${passed ? `恭喜通過「${meta.label}」晉級考試！` : `差一點點！再複習一下就可以過關囉`}
          </h2>
          <p style="font-size:1.1rem; font-weight:700; color:${passed ? 'var(--matcha)' : 'var(--accent)'}; margin:8px 0;">
            本次成績：${activeExam.score} / ${activeExam.questions.length} 題（及格標準：${meta.passScore} 題）
          </p>
          <p style="font-size:0.9rem; color:var(--text-secondary); margin:0 0 18px;">
            ${passed
              ? (meta.nextId ? `🔓 你已正式解鎖「${meta.nextLabel}」專屬學習頁面！` : '👑 太強了！你已經通過最高級 JLPT N1 終極檢定考，成為日文 N1 大師！')
              : '建議回到本階段課程多聽幾次語音，熟悉單字與文法後再來挑戰！'
            }
          </p>
          <div class="btn-row" style="justify-content:center;">
            ${passed && meta.nextId ? `
              <button class="btn btn-primary" id="exam-go-next-level">🚀 立即前往 ${meta.nextLabel} 學習頁</button>
            ` : ''}
            <button class="btn btn-secondary" id="exam-retry-btn">🔄 再考一次</button>
            <button class="btn btn-outline" id="exam-back-list-btn">返回考試列表</button>
          </div>
        </section>
      `;
    } else {
      const meta = LEVEL_META[activeExam.levelId];
      const q = activeExam.questions[activeExam.currentIdx];
      const answered = activeExam.selectedIdx !== null;
      const pct = Math.round(((activeExam.currentIdx + (answered ? 1 : 0)) / activeExam.questions.length) * 100);

      bodyHtml = `
        <section class="card">
          <div class="card-header">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              ${renderJlptBadge(meta.badge)}
              <span class="badge badge-blue">第 ${activeExam.currentIdx + 1} / ${activeExam.questions.length} 題</span>
            </div>
            <button class="btn btn-outline btn-sm" id="exam-quit-btn">離開考試</button>
          </div>
          <div class="progress-track" style="margin-bottom:14px;">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>

          <div style="white-space:pre-line; font-size:1.05rem; font-weight:700; margin-bottom:12px;">${escapeHtml(q.q)}</div>
          ${q.speak ? `
            <div class="btn-row" style="margin-bottom:12px;">
              <button class="btn btn-secondary btn-sm" id="exam-play-audio">🔊 播放題目語音</button>
              <button class="btn btn-outline btn-sm" id="exam-play-slow">🐢 0.6x 慢速</button>
            </div>
          ` : ''}

          <div class="exam-option-list">
            ${q.options.map((opt, idx) => {
              let cls = '';
              if (answered) {
                if (idx === q.answerIndex) cls = 'correct pop-bounce';
                else if (idx === activeExam.selectedIdx) cls = 'wrong shake-error';
              }
              return `
                <button class="exam-option-btn jp ${cls}" data-exam-opt="${idx}" ${answered ? 'disabled' : ''}>
                  ${String.fromCharCode(65 + idx)}. ${escapeHtml(opt)}
                </button>
              `;
            }).join('')}
          </div>

          ${answered ? `
            <div class="tip-box" style="margin-top:14px;">
              <strong>${activeExam.selectedIdx === q.answerIndex ? '🎉 答對了！' : '💡 解答說明：'}</strong>${escapeHtml(q.explain)}
            </div>
            <div style="text-align:right;">
              <button class="btn btn-primary" id="exam-next-q-btn">
                ${activeExam.currentIdx + 1 < activeExam.questions.length ? '下一題 →' : '查看晉級結果 🏆'}
              </button>
            </div>
          ` : ''}
        </section>
      `;
    }
  } else if (quizTab === 'listening') {
    const q = currentListeningQ;
    bodyHtml = `
      <section class="card" style="text-align:center;">
        <div style="display:flex; justify-content:center; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
          <span class="badge badge-blue">🎧 聽音辨字測驗</span>
          ${listeningCombo >= 2 ? `<span class="combo-badge">🔥 連對 ${listeningCombo} 題！</span>` : ''}
        </div>
        <h3 class="card-title" style="margin-bottom: 12px;">請聽日文發音，選出正確的平假名！</h3>
        <div class="btn-row" style="justify-content:center; margin-bottom: 12px;">
          <button class="btn btn-primary" id="quiz-play-audio">🔊 播放題目發音</button>
          <button class="btn btn-outline" id="quiz-play-slow">🐢 0.6x 慢速重聽</button>
        </div>

        <div class="quiz-options">
          ${q.options.map(opt => {
            let cls = '';
            if (listeningAnswered) {
              if (opt.hira === q.answer.hira) cls = 'correct pop-bounce';
              else if (opt.hira === q.selectedHira) cls = 'wrong shake-error';
            }
            return `
              <button class="quiz-option-btn jp ${cls}" data-opt-hira="${opt.hira}" ${listeningAnswered ? 'disabled' : ''}>
                ${opt.hira}
                ${listeningAnswered ? `<div style="font-size:0.82rem; font-weight:500;">${opt.romaji} / ${opt.kata}</div>` : ''}
              </button>
            `;
          }).join('')}
        </div>

        ${listeningAnswered ? `
          <div style="margin-top: 16px;">
            <p style="font-weight:700; color:${q.selectedHira === q.answer.hira ? 'var(--matcha)' : 'var(--accent)'};">
              ${q.selectedHira === q.answer.hira
                ? `🎉 答對了！正是「${q.answer.hira} (${q.answer.romaji})」`
                : `💡 正確答案是「${q.answer.hira} (${q.answer.romaji})」，已自動幫你加入錯題本！`
              }
            </p>
            <button class="btn btn-primary" id="quiz-next-btn">下一題 →</button>
          </div>
        ` : ''}
      </section>
    `;
  } else if (quizTab === 'speaking') {
    const supported = speechEngine.isRecognitionSupported();
    bodyHtml = `
      <section class="card" style="text-align:center;">
        <span class="badge badge-sakura" style="margin-bottom:10px;">🎤 麥克風口說跟讀</span>
        <p style="margin:0 0 8px; color:var(--text-secondary); font-size:0.9rem;">先聽標準發音，再按下麥克風大聲唸出來！</p>

        <div style="background:var(--bg-soft); border-radius:var(--radius-md); padding:18px; margin:12px 0;">
          <div style="margin-bottom:6px;">${renderJlptBadge(speakingTarget.level)}</div>
          <div class="jp" style="font-size:1.75rem; font-weight:700; color:var(--primary);">${escapeHtml(speakingTarget.jp)}</div>
          <div class="jp" style="font-size:1rem; color:var(--text-secondary);">${escapeHtml(speakingTarget.kana)}</div>
          <div style="font-size:0.9rem; color:var(--accent); font-weight:600;">${escapeHtml(speakingTarget.romaji)}</div>
          <div style="font-size:1rem; font-weight:600; margin-top:4px;">${escapeHtml(speakingTarget.zh)}</div>
        </div>

        <div class="btn-row" style="justify-content:center; margin-bottom:18px;">
          <button class="btn btn-secondary" id="speak-demo-btn">🔊 聽標準發音</button>
          <button class="btn btn-outline" id="speak-next-btn">🔀 換一個詞</button>
        </div>

        <div style="margin: 10px 0;">
          <button class="mic-btn ${speechEngine.isRecording ? 'recording' : ''}" id="mic-record-btn" aria-label="開始錄音">
            🎤
          </button>
          <div style="margin-top:8px; font-size:0.86rem; color:var(--text-secondary);" id="mic-status-text">
            ${supported ? '點擊麥克風開始唸出上方日文' : '⚠️ 目前瀏覽器不支援語音辨識，建議使用 Chrome / Edge / 新版 Safari，或直接聽音跟讀練習。'}
          </div>
        </div>

        ${speakingFeedback ? `
          <div class="tip-box" style="text-align:left; margin-top:14px;">${speakingFeedback}</div>
        ` : ''}
      </section>
    `;
  } else if (quizTab === 'loanword') {
    const q = currentLoanwordQ;
    bodyHtml = `
      <section class="card" style="text-align:center;">
        <div style="display:flex; justify-content:center; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
          <span class="badge badge-amber">🍔 片假名外來語猜字遊戲</span>
          ${loanwordCombo >= 2 ? `<span class="combo-badge">🔥 連對 ${loanwordCombo} 題！</span>` : ''}
        </div>
        <p style="margin:0 0 8px; font-size:0.88rem; color:var(--text-secondary);">讀讀看這個片假名，猜猜它來自哪個英文單字！</p>
        <div style="background:var(--bg-soft); border-radius:var(--radius-md); padding:20px; margin:12px 0;">
          <div class="jp pop-bounce" style="font-size:2.2rem; font-weight:700; color:var(--primary);">${escapeHtml(q.answer.kata)}</div>
          <div class="romaji-text" style="font-size:0.95rem; color:var(--accent); font-weight:600; margin-top:4px;">${escapeHtml(q.answer.romaji)}</div>
        </div>
        <div class="btn-row" style="justify-content:center; margin-bottom:12px;">
          <button class="btn btn-secondary btn-sm" id="loanword-play-btn">🔊 聽日文發音提示</button>
        </div>
        <div class="quiz-options">
          ${q.options.map(opt => {
            let cls = '';
            if (loanwordAnswered) {
              if (opt.kata === q.answer.kata) cls = 'correct pop-bounce';
              else if (opt.kata === q.selectedKata) cls = 'wrong shake-error';
            }
            return `
              <button class="quiz-option-btn ${cls}" data-lw-kata="${escapeHtml(opt.kata)}" ${loanwordAnswered ? 'disabled' : ''} style="font-size:1.05rem;">
                ${escapeHtml(opt.zh)}
                ${loanwordAnswered ? `<div style="font-size:0.78rem; font-weight:500;">(${escapeHtml(opt.origin)})</div>` : ''}
              </button>
            `;
          }).join('')}
        </div>
        ${loanwordAnswered ? `
          <div style="margin-top:16px;">
            <p style="font-weight:700; color:${q.selectedKata === q.answer.kata ? 'var(--matcha)' : 'var(--accent)'};">
              ${q.selectedKata === q.answer.kata
                ? `🎉 猜對了！「${q.answer.kata}」就是英文的 ${q.answer.origin}（${q.answer.zh}）！`
                : `💡 答案是「${q.answer.zh}」，來自英文 ${q.answer.origin}！`
              }
            </p>
            <button class="btn btn-primary" id="loanword-next-btn">下一題外來語 →</button>
          </div>
        ` : ''}
      </section>
    `;
  } else if (quizTab === 'ear') {
    const unlockedIds = LEVEL_ORDER.filter(id => isLevelUnlocked(id));
    if (!unlockedIds.includes(earLevelId)) earLevelId = unlockedIds[unlockedIds.length - 1] || 'starter';
    bodyHtml = `
      <section class="card ear-player-card">
        <div class="ear-status-pill" id="ear-phase-pill">${escapeHtml(earPhaseText)}</div>
        <div class="jp" id="ear-current-jp" style="font-size:2.1rem; font-weight:700; margin-bottom:6px;">
          ${earCurrentItem ? escapeHtml(earCurrentItem.jp) : '🎧 磨耳朵模式'}
        </div>
        <div class="jp romaji-text" id="ear-current-kana" style="font-size:0.98rem; opacity:0.88; margin-bottom:6px;">
          ${earCurrentItem ? `${escapeHtml(earCurrentItem.kana)} (${escapeHtml(earCurrentItem.romaji)})` : '日文唸兩遍 → 中文意思 → 停頓 2 秒跟讀'}
        </div>
        <div id="ear-current-zh" style="font-size:1.15rem; font-weight:600; color:#fde68a; margin-bottom:20px;">
          ${earCurrentItem ? escapeHtml(earCurrentItem.zh) : '通勤、走路、睡前免盯螢幕輕鬆背單字'}
        </div>

        <div class="btn-row" style="justify-content:center;">
          ${!earRunning ? `
            <button class="btn btn-hero" id="ear-start-btn" style="min-width:170px;">▶️ 開始自動輪播</button>
          ` : `
            <button class="btn btn-accent" id="ear-stop-btn" style="min-width:170px;">⏸ 暫停播放</button>
          `}
        </div>
      </section>

      <section class="card">
        <h3 class="card-title" style="margin-bottom:10px;">⚙️ 磨耳朵播放設定</h3>
        <div class="form-group">
          <label for="ear-level-select">選擇播放範圍（僅顯示已解鎖等級）</label>
          <select id="ear-level-select" class="select-input">
            ${unlockedIds.map(id => `
              <option value="${id}" ${earLevelId === id ? 'selected' : ''}>${LEVEL_META[id].label}</option>
            `).join('')}
          </select>
        </div>
        <label style="display:flex; align-items:center; gap:8px; font-size:0.92rem; cursor:pointer;">
          <input type="checkbox" id="ear-zh-checkbox" ${earSpeakZh ? 'checked' : ''} style="width:18px; height:18px;" />
          播報中文意思（關閉則純日文連播）
        </label>
      </section>
    `;
  } else {
    const card = SEION_KANA[flashcardIndex % SEION_KANA.length];
    const mastered = appState.masteredKana.includes(card.hira);
    bodyHtml = `
      <section class="card">
        <div class="card-header">
          <span class="badge badge-blue">🃏 五十音 3D 翻牌記憶卡（${(flashcardIndex % SEION_KANA.length) + 1} / ${SEION_KANA.length}）</span>
          <button class="btn btn-secondary btn-sm speak-btn" data-speak="${card.hira}">🔊 聽發音</button>
        </div>

        <div class="flashcard-scene ${flashcardFlipped ? 'is-flipped' : ''}" id="flashcard-box" role="button" tabindex="0" aria-label="點擊翻轉記憶卡">
          <div class="flashcard-inner">
            <div class="flashcard-face flashcard-front">
              <div style="font-size:4.6rem; font-weight:700; color:var(--primary); line-height:1.1;" class="jp">${card.hira}</div>
              <div style="margin-top:14px; font-size:0.86rem; color:var(--text-muted);">👆 點擊卡片 3D 翻面看拼音與口訣</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div style="font-size:2.4rem; font-weight:700; color:var(--primary);" class="jp">${card.hira} / ${card.kata}</div>
              <div style="font-size:1.35rem; font-weight:700; color:var(--accent); margin:4px 0;">${card.romaji}</div>
              <p style="font-size:0.88rem; color:var(--text-secondary); margin:8px 0;">${escapeHtml(card.tip)}</p>
              <div class="badge badge-green">單字：${card.word.jp}（${card.word.zh}）</div>
            </div>
          </div>
        </div>

        <div class="btn-row" style="justify-content:space-between; margin-top:14px;">
          <button class="btn btn-outline" id="fc-prev-btn">← 上一張</button>
          <button class="btn ${mastered ? 'btn-matcha' : 'btn-secondary'}" id="fc-master-btn">
            ${mastered ? '✅ 已熟練' : '☆ 標記熟練'}
          </button>
          <button class="btn btn-primary" id="fc-next-btn">下一張 →</button>
        </div>
      </section>
    `;
  }

  mainContent.innerHTML = `
    <div class="tabs">
      <button class="tab-btn ${quizTab === 'exam' ? 'active' : ''}" data-quiz-tab="exam">🏆 晉級考試</button>
      <button class="tab-btn ${quizTab === 'ear' ? 'active' : ''}" data-quiz-tab="ear">🎧 磨耳朵模式</button>
      <button class="tab-btn ${quizTab === 'loanword' ? 'active' : ''}" data-quiz-tab="loanword">🍔 外來語猜字</button>
      <button class="tab-btn ${quizTab === 'listening' ? 'active' : ''}" data-quiz-tab="listening">🔊 五十音聽音</button>
      <button class="tab-btn ${quizTab === 'speaking' ? 'active' : ''}" data-quiz-tab="speaking">🎤 口說跟讀</button>
      <button class="tab-btn ${quizTab === 'flashcard' ? 'active' : ''}" data-quiz-tab="flashcard">🃏 3D 翻牌卡</button>
    </div>
    ${bodyHtml}
  `;

  mainContent.querySelectorAll('[data-quiz-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopEarTraining();
      quizTab = btn.dataset.quizTab;
      renderQuizView();
    });
  });

  if (quizTab === 'exam') {
    mainContent.querySelectorAll('.pick-exam-btn').forEach(btn => {
      btn.addEventListener('click', () => startPromotionExam(btn.dataset.examLv));
    });
    document.getElementById('exam-quit-btn')?.addEventListener('click', () => {
      activeExam = null;
      renderQuizView();
    });
    document.getElementById('exam-back-list-btn')?.addEventListener('click', () => {
      activeExam = null;
      renderQuizView();
    });
    document.getElementById('exam-retry-btn')?.addEventListener('click', () => {
      if (activeExam) startPromotionExam(activeExam.levelId);
    });
    document.getElementById('exam-go-next-level')?.addEventListener('click', () => {
      const nextId = activeExam ? LEVEL_META[activeExam.levelId]?.nextId : null;
      activeExam = null;
      if (nextId) {
        lessonLevelId = nextId;
        navigateTo('lessons');
      }
    });
    if (activeExam && !activeExam.finished) {
      const q = activeExam.questions[activeExam.currentIdx];
      document.getElementById('exam-play-audio')?.addEventListener('click', (e) => {
        speakWithAnimation(q.speak, e.currentTarget);
      });
      document.getElementById('exam-play-slow')?.addEventListener('click', (e) => {
        speakWithAnimation(q.speak, e.currentTarget, { rate: 0.6 });
      });
      mainContent.querySelectorAll('[data-exam-opt]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          if (activeExam.selectedIdx !== null) return;
          const idx = Number(btn.dataset.examOpt);
          activeExam.selectedIdx = idx;
          if (idx === q.answerIndex) {
            activeExam.score += 1;
            const rect = e.currentTarget.getBoundingClientRect();
            spawnCelebration(rect.left + rect.width / 2, rect.top);
          }
          renderQuizView();
        });
      });
      document.getElementById('exam-next-q-btn')?.addEventListener('click', () => {
        if (activeExam.currentIdx + 1 < activeExam.questions.length) {
          activeExam.currentIdx += 1;
          activeExam.selectedIdx = null;
        } else {
          activeExam.finished = true;
          const meta = LEVEL_META[activeExam.levelId];
          if (activeExam.score >= meta.passScore) {
            passPromotionExam(appState, meta.id, meta.index);
            spawnCelebration(window.innerWidth * 0.35, window.innerHeight * 0.35);
            setTimeout(() => spawnCelebration(window.innerWidth * 0.65, window.innerHeight * 0.35), 250);
          }
        }
        renderQuizView();
      });
    }
  } else if (quizTab === 'listening') {
    document.getElementById('quiz-play-audio')?.addEventListener('click', (e) => {
      speakWithAnimation(currentListeningQ.answer.hira, e.currentTarget);
    });
    document.getElementById('quiz-play-slow')?.addEventListener('click', (e) => {
      speakWithAnimation(currentListeningQ.answer.hira, e.currentTarget, { rate: 0.6 });
    });
    mainContent.querySelectorAll('[data-opt-hira]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (listeningAnswered) return;
        listeningAnswered = true;
        currentListeningQ.selectedHira = btn.dataset.optHira;
        recordStudyAction(appState, 1);
        if (btn.dataset.optHira === currentListeningQ.answer.hira) {
          listeningCombo += 1;
          const rect = e.currentTarget.getBoundingClientRect();
          spawnCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2);
        } else {
          listeningCombo = 0;
          addMistake(appState, {
            jp: currentListeningQ.answer.hira,
            romaji: currentListeningQ.answer.romaji,
            zh: `片假名 ${currentListeningQ.answer.kata}`
          });
        }
        renderQuizView();
      });
    });
    document.getElementById('quiz-next-btn')?.addEventListener('click', () => {
      generateListeningQuestion();
      renderQuizView();
      speechEngine.speak(currentListeningQ.answer.hira);
    });
  } else if (quizTab === 'speaking') {
    document.getElementById('speak-demo-btn')?.addEventListener('click', (e) => {
      speakWithAnimation(speakingTarget.kana, e.currentTarget);
    });
    document.getElementById('speak-next-btn')?.addEventListener('click', () => {
      pickSpeakingTarget();
      renderQuizView();
    });
    document.getElementById('mic-record-btn')?.addEventListener('click', () => {
      if (speechEngine.isRecording) {
        speechEngine.stopRecognition();
        renderQuizView();
        return;
      }
      const started = speechEngine.startRecognition({
        onResult: (results) => {
          const evalRes = evaluateSpeechMatch(results, [speakingTarget.jp, speakingTarget.kana]);
          recordStudyAction(appState, 1);
          if (evalRes.matched) {
            spawnCelebration();
            speakingFeedback = `🎉 <strong>發音很棒！</strong>系統聽到你唸：「${escapeHtml(evalRes.transcript)}」，成功對應目標單字！`;
          } else {
            speakingFeedback = `👂 系統聽到：「${escapeHtml(evalRes.transcript || '未辨識出內容')}」。沒關係！請再點一次「聽標準發音」，放慢速度再試一次喔！`;
          }
          renderQuizView();
        },
        onError: (msg) => {
          speakingFeedback = `⚠️ ${escapeHtml(msg)}`;
          renderQuizView();
        },
        onEnd: () => {
          renderQuizView();
        }
      });
      if (started) {
        document.getElementById('mic-record-btn')?.classList.add('recording');
        const st = document.getElementById('mic-status-text');
        if (st) st.textContent = '🔴 正在聆聽你的日文發音，請說話...';
      }
    });
  } else if (quizTab === 'loanword') {
    document.getElementById('loanword-play-btn')?.addEventListener('click', (e) => {
      speakWithAnimation(currentLoanwordQ.answer.kata, e.currentTarget);
    });
    mainContent.querySelectorAll('[data-lw-kata]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (loanwordAnswered) return;
        loanwordAnswered = true;
        currentLoanwordQ.selectedKata = btn.dataset.lwKata;
        recordStudyAction(appState, 1);
        if (btn.dataset.lwKata === currentLoanwordQ.answer.kata) {
          loanwordCombo += 1;
          const rect = e.currentTarget.getBoundingClientRect();
          spawnCelebration(rect.left + rect.width / 2, rect.top);
        } else {
          loanwordCombo = 0;
        }
        renderQuizView();
      });
    });
    document.getElementById('loanword-next-btn')?.addEventListener('click', () => {
      generateLoanwordQuestion();
      renderQuizView();
      speechEngine.speak(currentLoanwordQ.answer.kata);
    });
  } else if (quizTab === 'ear') {
    document.getElementById('ear-start-btn')?.addEventListener('click', () => {
      earRunning = true;
      renderQuizView();
      runEarTrainingLoop();
    });
    document.getElementById('ear-stop-btn')?.addEventListener('click', () => {
      stopEarTraining();
      earPhaseText = '已暫停播放，隨時可按開始繼續';
      renderQuizView();
    });
    document.getElementById('ear-level-select')?.addEventListener('change', (e) => {
      earLevelId = e.target.value;
      if (earRunning) {
        stopEarTraining();
        earRunning = true;
        runEarTrainingLoop();
      }
    });
    document.getElementById('ear-zh-checkbox')?.addEventListener('change', (e) => {
      earSpeakZh = e.target.checked;
    });
  } else {
    bindSpeakButtons();
    const fcBox = document.getElementById('flashcard-box');
    fcBox?.addEventListener('click', () => {
      flashcardFlipped = !flashcardFlipped;
      fcBox.classList.toggle('is-flipped', flashcardFlipped);
      if (flashcardFlipped) {
        speechEngine.speak(SEION_KANA[flashcardIndex % SEION_KANA.length].hira);
      }
    });
    document.getElementById('fc-prev-btn')?.addEventListener('click', () => {
      flashcardIndex = (flashcardIndex - 1 + SEION_KANA.length) % SEION_KANA.length;
      flashcardFlipped = false;
      renderQuizView();
    });
    document.getElementById('fc-next-btn')?.addEventListener('click', () => {
      flashcardIndex = (flashcardIndex + 1) % SEION_KANA.length;
      flashcardFlipped = false;
      renderQuizView();
    });
    document.getElementById('fc-master-btn')?.addEventListener('click', (e) => {
      const card = SEION_KANA[flashcardIndex % SEION_KANA.length];
      const ok = toggleMasteredKana(appState, card.hira);
      if (ok) {
        const rect = e.currentTarget.getBoundingClientRect();
        spawnCelebration(rect.left + rect.width / 2, rect.top);
      }
      showToast(ok ? `🌸 已標記「${card.hira}」為熟練！` : `已取消「${card.hira}」熟練標記`);
      renderQuizView();
    });
  }
}

// ===== 6. AI 日文專屬家教 =====
function renderTutorView() {
  const hasApiKey = Boolean((appState.settings.geminiApiKey || '').trim());
  const quickQuestions = [
    '零基礎今天該怎麼安排複習？',
    '平假名和片假名有什麼差別？',
    '為什麼「は」有時候唸 wa？',
    '教我簡單的日文自我介紹',
    '我想練習在餐廳點餐對話'
  ];

  mainContent.innerHTML = `
    <section class="card" style="padding: 14px;">
      <div class="card-header" style="margin-bottom: 6px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <h3 class="card-title">🤖 AI 日文家教</h3>
          <span class="badge ${hasApiKey ? 'badge-green' : 'badge-amber'}">
            ${hasApiKey ? '🟢 Gemini 即時連線模式' : '🟡 離線內建模式（可於設定填入 API Key）'}
          </span>
        </div>
        ${!hasApiKey ? `<button class="btn btn-outline btn-sm" id="tutor-open-settings">設定 API Key</button>` : ''}
      </div>

      <div class="quick-prompts">
        ${quickQuestions.map(q => `<button class="quick-chip" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join('')}
      </div>

      <div class="chat-container">
        <div class="chat-messages" id="chat-messages">
          ${chatMessages.map(m => `
            <div class="chat-msg ${m.role}">
              <div>${escapeHtml(m.text)}</div>
              ${m.role === 'ai' && m.speakText ? `
                <div style="margin-top:8px;">
                  <button class="btn btn-secondary btn-sm speak-btn" data-speak="${escapeHtml(m.speakText)}">
                    🔊 朗讀日文例句
                  </button>
                </div>
              ` : ''}
            </div>
          `).join('')}
          ${isAiLoading ? `
            <div class="chat-msg ai" style="display:flex; align-items:center; gap:8px;">
              <span>老師正在思考</span>
              <span class="typing-dots"><span></span><span></span><span></span></span>
            </div>
          ` : ''}
        </div>

        <form class="chat-input-bar" id="chat-form">
          <input id="chat-input" class="text-input" type="text" placeholder="用中文提問，或打日文練習對話..." autocomplete="off" ${isAiLoading ? 'disabled' : ''} />
          <button type="submit" class="btn btn-primary" ${isAiLoading ? 'disabled' : ''}>送出</button>
        </form>
      </div>
    </section>
  `;

  const msgBox = document.getElementById('chat-messages');
  if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

  document.getElementById('tutor-open-settings')?.addEventListener('click', openSettingsModal);

  mainContent.querySelectorAll('.quick-chip').forEach(btn => {
    btn.addEventListener('click', () => handleSendChat(btn.dataset.q));
  });

  document.getElementById('chat-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('chat-input');
    const val = input?.value.trim();
    if (val) handleSendChat(val);
  });

  bindSpeakButtons();
}

async function handleSendChat(text) {
  if (isAiLoading || !text) return;
  chatMessages.push({ role: 'user', text });
  isAiLoading = true;
  renderTutorView();

  try {
    const res = await askAiTutor(text, chatMessages.slice(0, -1), appState);
    const speakText = extractJapaneseToSpeak(res.text);
    chatMessages.push({ role: 'ai', text: res.text, speakText });
    recordStudyAction(appState, 1);
  } catch (err) {
    chatMessages.push({
      role: 'ai',
      text: `⚠️ ${err.message}\n\n請確認設定中的 Gemini API Key 是否正確，或清空金鑰以使用離線模式。`
    });
  } finally {
    isAiLoading = false;
    renderTutorView();
  }
}

// ===== 通用事件綁定 =====
function bindSpeakButtons() {
  mainContent.querySelectorAll('.speak-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const text = btn.dataset.speak;
      if (text) speakWithAnimation(text, btn);
    });
  });
}

function openSettingsModal() {
  populateVoiceOptions();
  modalSpeedSelect.value = String(appState.settings.speed || 0.8);
  if (modalPitchRange) modalPitchRange.value = String(appState.settings.pitch || 1.0);
  if (modalPitchVal) modalPitchVal.textContent = Number(appState.settings.pitch || 1.0).toFixed(2);
  geminiApiKeyInput.value = appState.settings.geminiApiKey || '';
  settingsModal.classList.remove('hidden');
}

function closeSettingsModal() {
  settingsModal.classList.add('hidden');
}

// 導覽列事件
document.querySelectorAll('.nav-item, .bottom-nav-item').forEach(btn => {
  btn.addEventListener('click', () => navigateTo(btn.dataset.view));
});

// 羅馬拼音全域隱藏／顯示切換（脫離拐杖訓練）
toggleRomajiBtn?.addEventListener('click', () => {
  appState.settings.hideRomaji = !appState.settings.hideRomaji;
  saveState(appState);
  syncSpeedUI();
  showToast(appState.settings.hideRomaji ? '🙈 已隱藏羅馬拼音！開始訓練直接讀假名' : '🔤 已顯示羅馬拼音');
});

modalPitchRange?.addEventListener('input', (e) => {
  if (modalPitchVal) modalPitchVal.textContent = Number(e.target.value).toFixed(2);
});

// 語速切換
globalSpeedSelect.addEventListener('change', (e) => {
  appState.settings.speed = parseFloat(e.target.value);
  saveState(appState);
  syncSpeedUI();
  showToast(`語音速度已調整為 ${appState.settings.speed}x`);
});

mobileSpeedBtn.addEventListener('click', () => {
  const speeds = [0.6, 0.8, 1.0];
  const idx = speeds.indexOf(Number(appState.settings.speed));
  const next = speeds[(idx + 1) % speeds.length];
  appState.settings.speed = next;
  saveState(appState);
  syncSpeedUI();
  showToast(`語音速度已切換為 ${next}x`);
});

// 設定視窗事件
document.getElementById('open-settings-btn').addEventListener('click', openSettingsModal);
document.getElementById('mobile-settings-btn').addEventListener('click', openSettingsModal);
document.getElementById('close-settings-btn').addEventListener('click', closeSettingsModal);
settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) closeSettingsModal();
});

document.getElementById('test-voice-btn').addEventListener('click', () => {
  speechEngine.setVoiceName(voiceSelect.value);
  speechEngine.setRate(modalSpeedSelect.value);
  speechEngine.setPitch(modalPitchRange ? modalPitchRange.value : 1.0);
  speechEngine.speak('こんにちは、いっしょに にほんごを べんきょうしましょう！');
});

document.getElementById('save-settings-btn').addEventListener('click', () => {
  appState.settings.voiceName = voiceSelect.value;
  appState.settings.speed = parseFloat(modalSpeedSelect.value);
  appState.settings.pitch = modalPitchRange ? parseFloat(modalPitchRange.value) : 1.0;
  appState.settings.geminiApiKey = geminiApiKeyInput.value.trim();
  saveState(appState);
  syncSpeedUI();
  closeSettingsModal();
  showToast('設定已儲存！');
  if (currentView === 'tutor') renderTutorView();
});

document.getElementById('export-progress-btn').addEventListener('click', () => {
  const safeExport = structuredClone(appState);
  // 備份檔不匯出 API Key，保護安全
  if (safeExport.settings) safeExport.settings.geminiApiKey = '';
  const blob = new Blob([JSON.stringify(safeExport, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ai-japanese-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('📤 已下載學習進度備份檔！');
});

const importFileInput = document.getElementById('import-progress-file');
document.getElementById('import-progress-btn').addEventListener('click', () => {
  importFileInput.value = '';
  importFileInput.click();
});

importFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported.masteredKana)) {
        throw new Error('格式不符');
      }
      const existingApiKey = appState.settings.geminiApiKey;
      appState = {
        ...appState,
        ...imported,
        settings: {
          ...appState.settings,
          ...(imported.settings || {}),
          geminiApiKey: existingApiKey || imported.settings?.geminiApiKey || ''
        }
      };
      saveState(appState);
      syncSpeedUI();
      closeSettingsModal();
      showToast('📥 學習進度已成功還原！');
      renderCurrentView();
    } catch {
      showToast('⚠️ 匯入失敗：請選擇正確的備份 JSON 檔案');
    }
  };
  reader.readAsText(file);
});

document.getElementById('reset-progress-btn').addEventListener('click', () => {
  if (confirm('確定要清除所有五十音熟練紀錄與錯題本嗎？此動作無法復原。')) {
    appState = resetAllProgress();
    syncSpeedUI();
    closeSettingsModal();
    showToast('已重置所有學習進度');
    navigateTo('dashboard');
  }
});

// 視窗尺寸改變時重新調整手寫板（平板旋轉橫直螢幕時）
window.addEventListener('resize', () => {
  if (activeCanvas) {
    activeCanvas.resize();
  }
});

// 啟動應用
initSakuraBackground();
syncSpeedUI();
navigateTo('dashboard');
