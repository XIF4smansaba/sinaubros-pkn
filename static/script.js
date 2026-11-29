// =========================================================
// KONFIGURASI MATERI, KESULITAN, ZONA, & 3 TEMA DUNIA + BOS
// =========================================================
const TOPIC_LABELS = {
  all: "Petualangan",
  "1": "Sila & Hubungannya",
  "2": "Nilai & Ideologi",
  "3": "Pancasila & Konstitusi"
};

const DIFFICULTY_CONFIG = {
  mudah: { label: "Mudah", timer: 25, enemyMult: 0.8 },
  sedang: { label: "Sedang", timer: 18, enemyMult: 1.0 },
  sulit: { label: "Sulit", timer: 12, enemyMult: 1.3 }
};

const ZONES = [
  { id: 1, startX: 0, title: "ZONA 1: AWAL PETUALANGAN", sub: "Sundul balok ? dan kumpulkan koin!" },
  { id: 2, startX: 2050, title: "ZONA 2: TANTANGAN TENGAH", sub: "Waspada platform bergerak & duri!" },
  { id: 3, startX: 4350, title: "ZONA 3: ARENA BOS PENJAGA", sub: "Kalahkan Bos untuk membuka FINISH!" }
];

const LEVEL_THEMES = {
  1: {
    name: "LEVEL 1: PEGUNUNGAN SIANG",
    sub: "Materi: Penerapan Sila & Hubungan Antar Sila (8 Soal)",
    bossName: "GOLEM PENJAGA", bossType: "golem", bossStreak: 2,
    skyTop: "#68bde1", skyBot: "#c8eefc",
    groundTop: "#94d82d", groundMid: "#5c940d",
    dirt: "#9c4a1a", dirtBrick: "#7c3710"
  },
  2: {
    name: "LEVEL 2: GURUN PIRAMIDA SORE",
    sub: "Materi: Nilai Pancasila & Ciri Ideologi (8 Soal)",
    bossName: "SPHINX GURUN", bossType: "sphinx", bossStreak: 3,
    skyTop: "#f76707", skyBot: "#ffe066",
    groundTop: "#ffd43b", groundMid: "#f59f00",
    dirt: "#c96228", dirtBrick: "#a64b17"
  },
  3: {
    name: "LEVEL 3: KASTIL MALAM",
    sub: "Materi: Meja Statis, Leitstar & Konstitusi (8 Soal)",
    bossName: "MUMI RAJA KASTIL", bossType: "mummy", bossStreak: 3,
    skyTop: "#0b132b", skyBot: "#1c2541",
    groundTop: "#495057", groundMid: "#343a40",
    dirt: "#212529", dirtBrick: "#16191d"
  }
};

// =========================================================
// SISTEM LENCANA PRESTASI (ACHIEVEMENTS)
// =========================================================
const ACHIEVEMENTS = [
  { id: "no_mistake", icon: "🎯", name: "Tanpa Salah", desc: "Selesaikan level tanpa 1 pun jawaban salah", reward: 20 },
  { id: "coins_100", icon: "💰", name: "Kolektor 100 Koin", desc: "Kumpulkan akumulasi 100 koin emas", reward: 25 },
  { id: "speedrun", icon: "⚡", name: "Pelari Kilat", desc: "Tamatkan level di bawah 90 detik", reward: 20 },
  { id: "boss_slayer", icon: "⚔️", name: "Penakluk Bos", desc: "Kalahkan Bos penjaga gerbang finis", reward: 15 }
];

const ACH_KEY = "pancasila_quest_achievements_v1";
const TOTAL_COINS_KEY = "pancasila_quest_total_coins_v1";
const LAST_LEVEL_KEY = "pancasila_quest_last_level";
const LB_KEY = "pancasila_quest_leaderboard_v2";

let unlockedAchievements = {};
let totalAccumulatedCoins = 0;
let toastTimer = null;

function loadAchievementsData() {
  try {
    unlockedAchievements = JSON.parse(localStorage.getItem(ACH_KEY) || "{}");
    totalAccumulatedCoins = Number(localStorage.getItem(TOTAL_COINS_KEY) || 0);
  } catch (e) {
    unlockedAchievements = {};
    totalAccumulatedCoins = 0;
  }
}

function saveAchievementsData() {
  try {
    localStorage.setItem(ACH_KEY, JSON.stringify(unlockedAchievements));
    localStorage.setItem(TOTAL_COINS_KEY, String(totalAccumulatedCoins));
  } catch (e) {}
}

function showAchievementToast(title, desc) {
  if (!ui.achToast) return;
  ui.toastTitle.textContent = title;
  ui.toastDesc.textContent = desc;
  ui.achToast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.achToast.classList.add("hidden"), 3500);
}

function unlockAchievement(id) {
  if (unlockedAchievements[id]) return;
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  if (!ach) return;

  unlockedAchievements[id] = true;
  stats.coins += ach.reward;
  totalAccumulatedCoins += ach.reward;
  saveAchievementsData();
  updateHUD();
  SoundFX.win();
  showAchievementToast(`LENCANA: ${ach.name.toUpperCase()}`, `Hadiah otomatis +${ach.reward} Koin!`);
}

function addCoinWithTracking(amount = 1) {
  stats.coins += amount;
  totalAccumulatedCoins += amount;
  saveAchievementsData();
  if (totalAccumulatedCoins >= 100) {
    unlockAchievement("coins_100");
  }
}

function renderAchievementsModal() {
  ui.achTotalCoins.textContent = totalAccumulatedCoins;
  ui.achList.innerHTML = "";
  ACHIEVEMENTS.forEach((ach) => {
    const isUnlocked = !!unlockedAchievements[ach.id];
    const div = document.createElement("div");
    div.className = `ach-card ${isUnlocked ? "unlocked" : ""}`;
    div.innerHTML = `
      <div class="ach-icon">${ach.icon}</div>
      <div>
        <div class="ach-name">${ach.name} ${isUnlocked ? "✅" : "🔒"}</div>
        <div class="ach-desc">${ach.desc}</div>
        <div class="ach-reward">Hadiah: +${ach.reward} Koin</div>
      </div>
    `;
    ui.achList.appendChild(div);
  });
}

// =========================================================
// DAFTAR SKIN KARAKTER
// =========================================================
const SKINS = [
  { name: "KLASIK", price: 0, hair: "#5c3317", band1: "#e03131", band2: "#ffffff", shirt: "#ffffff", overall: "#3b6fd8", btn: "#ffe047", bag: "#f59f00" },
  { name: "GARUDA", price: 5, hair: "#3b2314", band1: "#ffd43b", band2: "#e03131", shirt: "#fff3bf", overall: "#c92a2a", btn: "#ffd43b", bag: "#e67700" },
  { name: "PRAMUKA", price: 8, hair: "#2b1a0a", band1: "#d9480f", band2: "#ffffff", shirt: "#e9c46a", overall: "#6f4e37", btn: "#2b1a0a", bag: "#4a2c11" },
  { name: "CYBER", price: 12, hair: "#1864ab", band1: "#00f5d4", band2: "#ffffff", shirt: "#212529", overall: "#7048e8", btn: "#00f5d4", bag: "#3bc9db" }
];
let unlockedSkins = [true, false, false, false];
let currentSkinIndex = 0;

// =========================================================
// EFEK SUARA & BGM CHIPTUNE RETRO (WEB AUDIO API)
// =========================================================
const SoundFX = {
  enabled: true,
  ctx: null,
  bgmTimer: null,
  bgmStep: 0,
  melody: [
    523, 659, 784, 659, 880, 784, 659, 0,
    587, 659, 784, 587, 659, 523, 392, 0,
    523, 659, 784, 1046, 880, 784, 659, 523,
    587, 784, 659, 587, 523, 0, 523, 0
  ],
  bass: [
    261, 0, 196, 0, 220, 0, 196, 0,
    146, 0, 196, 0, 261, 0, 196, 0,
    261, 0, 220, 0, 174, 0, 196, 0,
    146, 0, 196, 0, 261, 0, 196, 0
  ],
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  },
  tone(freq, duration, type = "square", volume = 0.08, delay = 0) {
    if (!this.enabled || freq <= 0) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(this.ctx.currentTime + delay);
    osc.stop(this.ctx.currentTime + delay + duration);
  },
  startBGM() {
    if (!this.enabled || this.bgmTimer) return;
    this.init();
    this.bgmTimer = setInterval(() => {
      if (!this.enabled) return;
      const leadNote = this.melody[this.bgmStep % this.melody.length];
      const bassNote = this.bass[this.bgmStep % this.bass.length];
      if (leadNote > 0) this.tone(leadNote, 0.14, "square", 0.022, 0);
      if (bassNote > 0) this.tone(bassNote, 0.16, "triangle", 0.032, 0);
      this.bgmStep = (this.bgmStep + 1) % this.melody.length;
    }, 185);
  },
  stopBGM() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  },
  jump() { this.tone(330, 0.09); this.tone(520, 0.12, "square", 0.07, 0.05); },
  coin() { this.tone(987, 0.07); this.tone(1318, 0.14, "square", 0.08, 0.06); },
  block() { this.tone(240, 0.08, "triangle", 0.1); this.tone(440, 0.08, "square", 0.07, 0.05); },
  tick() { this.tone(880, 0.04, "square", 0.04, 0); },
  laser() { this.tone(880, 0.08, "sawtooth", 0.09, 0); this.tone(1320, 0.16, "square", 0.09, 0.06); },
  stomp() { this.tone(180, 0.08, "square", 0.1, 0); this.tone(420, 0.1, "square", 0.08, 0.05); },
  buy() { this.tone(659, 0.07, "square", 0.08, 0); this.tone(880, 0.12, "square", 0.08, 0.07); },
  powerup() { [440, 554, 659, 880].forEach((f, i) => this.tone(f, 0.09, "square", 0.08, i * 0.06)); },
  shieldBreak() { this.tone(520, 0.08, "sawtooth", 0.09, 0); this.tone(310, 0.14, "triangle", 0.09, 0.07); },
  checkpoint() { this.tone(587, 0.09, "square", 0.08, 0); this.tone(784, 0.09, "square", 0.08, 0.08); this.tone(1174, 0.18, "square", 0.08, 0.16); },
  correct() { this.tone(523, 0.09, "square", 0.08, 0); this.tone(659, 0.09, "square", 0.08, 0.09); this.tone(784, 0.16, "square", 0.08, 0.18); },
  wrong() { this.tone(240, 0.14, "sawtooth", 0.08, 0); this.tone(170, 0.22, "sawtooth", 0.08, 0.14); },
  win() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.15, "square", 0.08, i * 0.12)); }
};

// =========================================================
// REFERENSI DOM & STATE GAME
// =========================================================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const ui = {
  hud: document.getElementById("hud"),
  lives: document.getElementById("hud-lives"),
  shield: document.getElementById("hud-shield"),
  hudMagnet: document.getElementById("hud-magnet"),
  hudMagnetTime: document.getElementById("hud-magnet-time"),
  hudLevel: document.getElementById("hud-level"),
  hudTime: document.getElementById("hud-time"),
  coins: document.getElementById("hud-coins"),
  score: document.getElementById("hud-score"),
  quiz: document.getElementById("hud-quiz"),
  quizTotal: document.getElementById("hud-quiz-total"),
  btnShopHud: document.getElementById("btn-shop-hud"),
  muteHud: document.getElementById("btn-mute-hud"),
  btnPauseHud: document.getElementById("btn-pause-hud"),
  bossHud: document.getElementById("boss-hud"),
  bossName: document.getElementById("boss-name"),
  bossHpBar: document.getElementById("boss-hp-bar"),
  bossHint: document.getElementById("boss-hint"),
  achToast: document.getElementById("achievement-toast"),
  toastTitle: document.getElementById("toast-title"),
  toastDesc: document.getElementById("toast-desc"),
  modalAchievements: document.getElementById("modal-achievements"),
  achTotalCoins: document.getElementById("ach-total-coins"),
  achList: document.getElementById("achievements-list"),
  btnAchievements: document.getElementById("btn-achievements"),
  btnCloseAchievements: document.getElementById("btn-close-achievements"),
  modalPause: document.getElementById("modal-pause"),
  btnResume: document.getElementById("btn-resume"),
  btnPauseSound: document.getElementById("btn-pause-sound"),
  btnPauseRestart: document.getElementById("btn-pause-restart"),
  btnPauseMenu: document.getElementById("btn-pause-menu"),
  zoneBanner: document.getElementById("zone-banner"),
  zoneTitle: document.getElementById("zone-title"),
  zoneSub: document.getElementById("zone-sub"),
  screenTitle: document.getElementById("screen-title"),
  selectTopic: document.getElementById("select-topic"),
  selectDifficulty: document.getElementById("select-difficulty"),
  modalLeaderboard: document.getElementById("modal-leaderboard"),
  leaderboardBody: document.getElementById("leaderboard-body"),
  btnLeaderboard: document.getElementById("btn-leaderboard"),
  btnCloseLeaderboard: document.getElementById("btn-close-leaderboard"),
  modalHowto: document.getElementById("modal-howto"),
  modalShop: document.getElementById("modal-shop"),
  modalQuiz: document.getElementById("modal-quiz"),
  modalEnd: document.getElementById("modal-end"),
  modalReview: document.getElementById("modal-review"),
  reviewList: document.getElementById("review-list"),
  btnReview: document.getElementById("btn-review"),
  btnCloseReview: document.getElementById("btn-close-review"),
  touchControls: document.getElementById("touch-controls"),
  btnStart: document.getElementById("btn-start"),
  btnSkin: document.getElementById("btn-skin"),
  btnHowto: document.getElementById("btn-howto"),
  btnCloseHowto: document.getElementById("btn-close-howto"),
  btnSound: document.getElementById("btn-sound"),
  btnCloseShop: document.getElementById("btn-close-shop"),
  shopCoins: document.getElementById("shop-coins"),
  owned5050: document.getElementById("owned-5050"),
  ownedSkip: document.getElementById("owned-skip"),
  ownedLives: document.getElementById("owned-lives"),
  buy5050: document.getElementById("buy-5050"),
  buySkip: document.getElementById("buy-skip"),
  buyLife: document.getElementById("buy-life"),
  shopSkins: document.getElementById("shop-skins"),
  btnUse5050: document.getElementById("btn-use-5050"),
  btnUseSkip: document.getElementById("btn-use-skip"),
  quizCount5050: document.getElementById("quiz-count-5050"),
  quizCountSkip: document.getElementById("quiz-count-skip"),
  quizTimerBar: document.getElementById("quiz-timer-bar"),
  quizTimerText: document.getElementById("quiz-timer-text"),
  quizCombo: document.getElementById("quiz-combo"),
  btnQuizNext: document.getElementById("btn-quiz-next"),
  btnNextLevel: document.getElementById("btn-next-level"),
  btnContinueCp: document.getElementById("btn-continue-cp"),
  btnRestart: document.getElementById("btn-restart"),
  btnBackMenu: document.getElementById("btn-back-menu"),
  saveScoreBox: document.getElementById("save-score-box"),
  saveScoreMsg: document.getElementById("save-score-msg"),
  playerNameInput: document.getElementById("player-name-input"),
  btnSaveScore: document.getElementById("btn-save-score"),
  quizBadge: document.getElementById("quiz-badge"),
  quizTopic: document.getElementById("quiz-topic"),
  quizQuestionView: document.getElementById("quiz-question-view"),
  quizQuestion: document.getElementById("quiz-question"),
  quizOptions: document.getElementById("quiz-options"),
  quizFeedbackView: document.getElementById("quiz-feedback-view"),
  feedbackTitle: document.getElementById("feedback-title"),
  feedbackPoints: document.getElementById("feedback-points"),
  feedbackAnswer: document.getElementById("feedback-answer"),
  feedbackExplanation: document.getElementById("feedback-explanation"),
  endTitle: document.getElementById("end-title"),
  endStars: document.getElementById("end-stars"),
  endSubtitle: document.getElementById("end-subtitle"),
  endScore: document.getElementById("end-score"),
  endCoins: document.getElementById("end-coins"),
  endCorrect: document.getElementById("end-correct"),
  endWrong: document.getElementById("end-wrong"),
  pythonReport: document.getElementById("python-report")
};

const WORLD_WIDTH = 6550;
const GROUND_Y = 456;
const GRAVITY = 0.62;

let gameState = "title";
let cameraX = 0;
let frameCount = 0;
let levelFrames = 0;
let currentZone = 0;
let zoneTimer = 0;

let lastPlayedLevel = Number(localStorage.getItem(LAST_LEVEL_KEY)) || 1;
let currentLevel = lastPlayedLevel;
let selectedTopic = "all";
let selectedDifficulty = "sedang";
let activeQuestions = [];

let stats = { lives: 3, coins: 0, score: 0, answered: 0, correct: 0, wrong: 0 };
let finalDisplayedScore = 0;
let inventory = { fiftyFifty: 0, skip: 0 };
let answerHistory = [];
let comboStreak = 0;
let activeBlock = null;
let used5050InCurrentQuiz = false;

let isBossQuiz = false;
let bossQuizQuestions = [];
let bossQuizStep = 0;

let quizTimerInterval = null;
let quizTimeLeft = 18;
let quizMaxTime = 18;

const keys = { left: false, right: false, jump: false };

const player = {
  x: 90,
  y: GROUND_Y - 44,
  w: 32,
  h: 44,
  vx: 0,
  vy: 0,
  speed: 4.8,
  jumpForce: -13.2,
  onGround: false,
  facing: 1,
  invincible: 0,
  hasShield: false,
  magnetTimer: 0,
  checkpointX: 90,
  checkpointY: GROUND_Y - 44
};

let boss = null;
let bossAttackBlock = null;
let bossProjectiles = [];
let playerBlasts = [];

let pits = [];
let platforms = [];
let questionBlocks = [];
let checkpoints = [];
let powerups = [];
let spikes = [];
let coins = [];
let enemies = [];
let flyers = [];
let popups = [];
const finishFlag = { x: 6320, y: GROUND_Y - 150, w: 16, h: 150 };

// =========================================================
// SIMPAN LEVEL TERAKHIR & AMBIL SOAL DARI PYTHON
// =========================================================
function saveLastLevel(lvl) {
  lastPlayedLevel = Math.max(1, Math.min(3, lvl));
  try {
    localStorage.setItem(LAST_LEVEL_KEY, String(lastPlayedLevel));
  } catch (e) {}
  updateStartButtonLabel();
}

function updateStartButtonLabel() {
  if (!ui.btnStart) return;
  if (selectedTopic === "all" && lastPlayedLevel > 1) {
    ui.btnStart.textContent = `MULAI (LEVEL ${lastPlayedLevel})`;
  } else {
    ui.btnStart.textContent = "MULAI BERMAIN";
  }
}

async function loadQuestionsFromPython(levelNum, topicFilter) {
  try {
    const res = await fetch(`/api/soal?level=${levelNum}&topic=${encodeURIComponent(topicFilter)}`);
    const data = await res.json();
    if (data && Array.isArray(data.questions) && data.questions.length > 0) {
      activeQuestions = data.questions;
      return;
    }
  } catch (e) {}
  activeQuestions = [{
    level: levelNum, topic: "PPKn Kelas XI",
    q: "Jalankan server Flask (python api/index.py) untuk memuat 24 soal PPKn lengkap!",
    options: ["A. Siap!", "B. Mengerti", "C. Lanjut", "D. Oke"],
    answer: 0, explanation: "Bank soal tersimpan di backend Python (api/index.py)."
  }];
}

async function loadBossQuestions(levelNum, count) {
  try {
    const res = await fetch(`/api/boss_soal?level=${levelNum}&count=${count}`);
    const data = await res.json();
    if (data && Array.isArray(data.questions) && data.questions.length > 0) {
      return data.questions;
    }
  } catch (e) {}
  return activeQuestions.slice(0, count);
}

// =========================================================
// PAPAN PERINGKAT (LEADERBOARD - HANYA DATA PEMAIN ASLI)
// =========================================================
function getLeaderboard() {
  try {
    const raw = localStorage.getItem(LB_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [];
}

function saveToLeaderboard(name, score) {
  const cleanName = name.trim();
  if (!cleanName) return false;

  const list = getLeaderboard();
  list.push({
    name: cleanName,
    score: score,
    topic: TOPIC_LABELS[selectedTopic] || "Petualangan",
    difficulty: DIFFICULTY_CONFIG[selectedDifficulty].label
  });
  list.sort((a, b) => b.score - a.score);
  try {
    localStorage.setItem(LB_KEY, JSON.stringify(list.slice(0, 10)));
  } catch (e) {}
  return true;
}

function renderLeaderboard() {
  const list = getLeaderboard();
  ui.leaderboardBody.innerHTML = "";

  if (list.length === 0) {
    ui.leaderboardBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center; padding:18px; color:#7c4d1f;">
          Belum ada skor tersimpan. Mainkan game &amp; masukkan namamu!
        </td>
      </tr>
    `;
    return;
  }

  list.forEach((entry, idx) => {
    const tr = document.createElement("tr");
    const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}`;
    tr.innerHTML = `
      <td>${medal}</td>
      <td>${entry.name}</td>
      <td>${entry.score}</td>
      <td>${entry.topic}</td>
      <td>${entry.difficulty}</td>
    `;
    ui.leaderboardBody.appendChild(tr);
  });
}

// =========================================================
// INISIALISASI LEVEL & ARENA BOS
// =========================================================
function createPlatform(x, y, w, h, moveType = "none", range = 0, speed = 0, phase = 0) {
  return {
    x, y, w, h, baseX: x, baseY: y,
    moveType, range, speed, phase,
    dx: 0, dy: 0, bumpOffset: 0, checked: false,
    fallState: "idle", fallTimer: 0, fallVy: 0
  };
}

function buildLevel() {
  const diff = DIFFICULTY_CONFIG[selectedDifficulty];
  const theme = LEVEL_THEMES[currentLevel] || LEVEL_THEMES[1];
  const speedMult = diff.enemyMult * (1 + (currentLevel - 1) * 0.12);

  pits = [
    { x: 1050, w: 110 },
    { x: 2520, w: 120 },
    { x: 3820, w: 120 },
    { x: 5180, w: 130 }
  ];

  platforms = [
    createPlatform(320, 350, 140, 24),
    createPlatform(820, 330, 130, 24, "falling"),
    createPlatform(1360, 340, 140, 24),
    createPlatform(1920, 330, 130, 24, "falling"),
    createPlatform(2460, 330, 160, 24, "horizontal", 75, 0.032, 0),
    createPlatform(3080, 315, 140, 24, "vertical", 48, 0.036, 1.2),
    createPlatform(3420, 345, 120, 24, "falling"),
    createPlatform(3760, 330, 160, 24, "horizontal", 75, 0.034, 2.1),
    createPlatform(4460, 315, 140, 24, "vertical", 52, 0.038, 0.5),
    createPlatform(4840, 340, 120, 24, "falling"),
    createPlatform(5120, 330, 170, 24, "horizontal", 80, 0.036, 1.7)
  ];

  spikes = [
    { x: 470, y: GROUND_Y - 18, w: 48, h: 18 },
    { x: 1640, y: GROUND_Y - 18, w: 48, h: 18 },
    { x: 2940, y: GROUND_Y - 18, w: 48, h: 18 },
    { x: 4180, y: GROUND_Y - 18, w: 48, h: 18 },
    { x: 5420, y: GROUND_Y - 18, w: 48, h: 18 }
  ];

  checkpoints = [
    { x: 2080, y: GROUND_Y - 104, w: 16, h: 104, zone: 2, active: false },
    { x: 4380, y: GROUND_Y - 104, w: 16, h: 104, zone: 3, active: false }
  ];

  const qPositions = [560, 1260, 1960, 2680, 3380, 4080, 4760, 5520];
  questionBlocks = activeQuestions.map((_, idx) => ({
    x: qPositions[idx % qPositions.length],
    y: 330,
    w: 42,
    h: 42,
    index: idx,
    used: false,
    bumpOffset: 0
  }));

  boss = {
    name: theme.bossName,
    type: theme.bossType,
    x: 6120,
    y: GROUND_Y - 92,
    baseY: GROUND_Y - 92,
    w: 76,
    h: 92,
    hp: theme.bossStreak,
    maxHp: theme.bossStreak,
    streakNeeded: theme.bossStreak,
    attackTimer: 90,
    defeated: false,
    hitFlash: 0
  };

  bossAttackBlock = {
    x: 5850,
    y: 325,
    w: 46,
    h: 46,
    bumpOffset: 0
  };

  bossProjectiles = [];
  playerBlasts = [];
  powerups = [];
  coins = [];

  platforms.forEach((p) => {
    for (let i = 0; i < 3; i++) {
      coins.push({ x: p.baseX + 25 + i * 40, y: p.baseY - 38, collected: false });
    }
  });
  for (let x = 220; x < 5650; x += 240) {
    if (!isOverPit(x, 24) && !spikes.some((s) => x > s.x - 16 && x < s.x + s.w + 16)) {
      coins.push({ x, y: GROUND_Y - 36, collected: false });
    }
  }

  enemies = [
    { x: 700, y: GROUND_Y - 30, w: 32, h: 30, minX: 620, maxX: 960, vx: 1.6 * speedMult, alive: true },
    { x: 1450, y: GROUND_Y - 30, w: 32, h: 30, minX: 1380, maxX: 1610, vx: 1.8 * speedMult, alive: true },
    { x: 2740, y: GROUND_Y - 30, w: 32, h: 30, minX: 2680, maxX: 2910, vx: 2.0 * speedMult, alive: true },
    { x: 3560, y: GROUND_Y - 30, w: 32, h: 30, minX: 3500, maxX: 3780, vx: 2.0 * speedMult, alive: true },
    { x: 4860, y: GROUND_Y - 30, w: 32, h: 30, minX: 4780, maxX: 5120, vx: 2.2 * speedMult, alive: true }
  ];

  flyers = [
    { x: 1120, y: 270, baseY: 270, w: 34, h: 24, minX: 980, maxX: 1280, vx: 1.7 * speedMult, phase: 0, alive: true },
    { x: 2220, y: 260, baseY: 260, w: 34, h: 24, minX: 2140, maxX: 2420, vx: 2.0 * speedMult, phase: 1.4, alive: true },
    { x: 3280, y: 255, baseY: 255, w: 34, h: 24, minX: 3180, maxX: 3520, vx: 2.1 * speedMult, phase: 2.6, alive: true },
    { x: 4580, y: 255, baseY: 255, w: 34, h: 24, minX: 4460, maxX: 4780, vx: 2.2 * speedMult, phase: 0.8, alive: true }
  ];

  popups = [];
}

async function resetGame(levelNum = 1) {
  stopQuizTimer();
  currentLevel = levelNum;
  if (selectedTopic === "all") saveLastLevel(currentLevel);

  stats = { lives: 3, coins: 0, score: 0, answered: 0, correct: 0, wrong: 0 };
  inventory = { fiftyFifty: 0, skip: 0 };
  answerHistory = [];
  comboStreak = 0;
  levelFrames = 0;
  isBossQuiz = false;

  player.x = 90;
  player.y = GROUND_Y - player.h;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.invincible = 0;
  player.hasShield = false;
  player.magnetTimer = 0;
  player.checkpointX = 90;
  player.checkpointY = GROUND_Y - player.h;
  cameraX = 0;
  currentZone = 0;

  await loadQuestionsFromPython(currentLevel, selectedTopic);
  buildLevel();
  updateHUD();
  updateBossHUD();
  checkZoneAnnouncement(true);
}

// =========================================================
// HUD, BOSS HUD, ZONA, CHECKPOINT, PAUSE & TOKO
// =========================================================
function updateHUD() {
  ui.lives.textContent = "❤️ ".repeat(Math.max(0, stats.lives)).trim() || "💀";
  ui.coins.textContent = stats.coins;
  ui.score.textContent = stats.score;
  ui.quiz.textContent = stats.answered;
  ui.quizTotal.textContent = activeQuestions.length || 8;
  if (ui.hudLevel) ui.hudLevel.textContent = currentLevel;
  if (ui.hudTime) ui.hudTime.textContent = Math.floor(levelFrames / 60);
  if (ui.shield) ui.shield.classList.toggle("hidden", !player.hasShield);
  if (ui.hudMagnet) {
    const hasMag = player.magnetTimer > 0;
    ui.hudMagnet.classList.toggle("hidden", !hasMag);
    if (hasMag) ui.hudMagnetTime.textContent = Math.ceil(player.magnetTimer / 60);
  }
}

function updateBossHUD() {
  if (!boss || boss.defeated || player.x < 5480) {
    ui.bossHud.classList.add("hidden");
    return;
  }
  ui.bossHud.classList.remove("hidden");
  ui.bossName.textContent = `⚔️ BOSS: ${boss.name}`;
  const pct = Math.max(0, (boss.hp / boss.maxHp) * 100);
  ui.bossHpBar.style.width = `${pct}%`;
  ui.bossHint.textContent = `Hindari serangan! Sundul balok ⚔️ & jawab ${boss.streakNeeded} soal beruntun!`;
}

function checkZoneAnnouncement(force = false) {
  let active = ZONES[0];
  for (const z of ZONES) {
    if (player.x >= z.startX) active = z;
  }
  if (force || active.id !== currentZone) {
    currentZone = active.id;
    const theme = LEVEL_THEMES[currentLevel] || LEVEL_THEMES[1];
    ui.zoneTitle.textContent = force ? theme.name : active.title;
    ui.zoneSub.textContent = force ? theme.sub : active.sub;
    ui.zoneBanner.classList.remove("hidden");
    zoneTimer = 190;
  }
}

function addPopup(x, y, text, color = "#ffe047") {
  popups.push({ x, y, text, color, life: 50 });
}

function hasActiveCheckpoint() {
  return checkpoints.some((cp) => cp.active);
}

function continueFromCheckpoint() {
  stats.lives = 3;
  player.x = player.checkpointX;
  player.y = player.checkpointY - 12;
  player.vx = 0;
  player.vy = 0;
  player.invincible = 90;
  bossProjectiles = [];
  cameraX = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, player.x - canvas.width * 0.35));

  ui.modalEnd.classList.add("hidden");
  ui.modalPause.classList.add("hidden");
  updateHUD();
  gameState = "playing";
  SoundFX.startBGM();
  addPopup(player.x + player.w / 2, player.y - 12, "LANJUT CHECKPOINT!", "#69db7c");
}

function openPause() {
  if (gameState !== "playing") return;
  gameState = "paused";
  keys.left = keys.right = keys.jump = false;
  SoundFX.stopBGM();
  ui.btnPauseRestart.textContent = hasActiveCheckpoint() ? "🚩 KE CHECKPOINT" : "🔄 ULANG LEVEL";
  ui.modalPause.classList.remove("hidden");
}

function closePause() {
  if (gameState !== "paused") return;
  ui.modalPause.classList.add("hidden");
  gameState = "playing";
  SoundFX.startBGM();
}

function openShop() {
  if (gameState !== "playing") return;
  gameState = "shop";
  keys.left = keys.right = keys.jump = false;
  renderShop();
  ui.modalShop.classList.remove("hidden");
}

function closeShop() {
  ui.modalShop.classList.add("hidden");
  gameState = "playing";
}

function renderShop() {
  ui.shopCoins.textContent = stats.coins;
  ui.owned5050.textContent = inventory.fiftyFifty;
  ui.ownedSkip.textContent = inventory.skip;
  ui.ownedLives.textContent = stats.lives;

  ui.buy5050.disabled = stats.coins < 5;
  ui.buySkip.disabled = stats.coins < 8;
  ui.buyLife.disabled = stats.coins < 10 || stats.lives >= 5;

  ui.shopSkins.innerHTML = "";
  SKINS.forEach((skin, idx) => {
    const card = document.createElement("div");
    card.className = "shop-item";

    const isUnlocked = unlockedSkins[idx];
    const isEquipped = currentSkinIndex === idx;
    let btnText = `${skin.price} KOIN`;
    let btnClass = "btn-gold";
    let disabled = stats.coins < skin.price;

    if (isEquipped) { btnText = "DIPAKAI"; btnClass = "btn-lime"; disabled = true; }
    else if (isUnlocked) { btnText = "PAKAI"; btnClass = "btn-white"; disabled = false; }

    card.innerHTML = `
      <div class="shop-item-name">${skin.name}</div>
      <div class="shop-item-desc" style="display:flex;justify-content:center;gap:4px;">
        <span style="width:14px;height:14px;background:${skin.band1};border:1px solid #333;display:inline-block;"></span>
        <span style="width:14px;height:14px;background:${skin.overall};border:1px solid #333;display:inline-block;"></span>
      </div>
      <button class="retro-btn ${btnClass} shop-buy-btn" ${disabled ? "disabled" : ""}>${btnText}</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      if (!unlockedSkins[idx]) {
        if (stats.coins < skin.price) return;
        stats.coins -= skin.price;
        unlockedSkins[idx] = true;
        SoundFX.buy();
      } else {
        SoundFX.coin();
      }
      currentSkinIndex = idx;
      if (ui.btnSkin) ui.btnSkin.textContent = `👕 ${SKINS[currentSkinIndex].name}`;
      drawTitleHero();
      updateHUD();
      renderShop();
    });

    ui.shopSkins.appendChild(card);
  });
}

// =========================================================
// LOGIKA KUIS NORMAL & KUIS BERUNTUN BOS
// =========================================================
function stopQuizTimer() {
  if (quizTimerInterval) {
    clearInterval(quizTimerInterval);
    quizTimerInterval = null;
  }
}

function updateTimerUI() {
  const pct = Math.max(0, (quizTimeLeft / quizMaxTime) * 100);
  ui.quizTimerBar.style.width = `${pct}%`;
  ui.quizTimerText.textContent = `${quizTimeLeft}s`;
  if (pct > 50) ui.quizTimerBar.style.backgroundColor = "#40c057";
  else if (pct > 25) ui.quizTimerBar.style.backgroundColor = "#fab005";
  else ui.quizTimerBar.style.backgroundColor = "#fa5252";
}

function startQuizTimer() {
  stopQuizTimer();
  quizMaxTime = DIFFICULTY_CONFIG[selectedDifficulty].timer;
  quizTimeLeft = quizMaxTime;
  updateTimerUI();

  quizTimerInterval = setInterval(() => {
    quizTimeLeft--;
    updateTimerUI();
    if (quizTimeLeft <= 5 && quizTimeLeft > 0) SoundFX.tick();
    if (quizTimeLeft <= 0) {
      stopQuizTimer();
      submitAnswer(-1, false, true);
    }
  }, 1000);
}

function updateQuizLifelineButtons() {
  ui.quizCount5050.textContent = inventory.fiftyFifty;
  ui.quizCountSkip.textContent = inventory.skip;
  ui.btnUse5050.disabled = inventory.fiftyFifty <= 0 || used5050InCurrentQuiz;
  ui.btnUseSkip.disabled = inventory.skip <= 0;
}

function renderQuizModalContent(data, badgeText, comboText) {
  used5050InCurrentQuiz = false;
  ui.quizBadge.textContent = badgeText;
  ui.quizTopic.textContent = data.topic;
  ui.quizQuestion.textContent = data.q;

  if (comboText) {
    ui.quizCombo.textContent = comboText;
    ui.quizCombo.classList.remove("hidden");
  } else {
    ui.quizCombo.classList.add("hidden");
  }

  ui.quizQuestionView.classList.remove("hidden");
  ui.quizFeedbackView.classList.add("hidden");
  ui.quizOptions.innerHTML = "";

  data.options.forEach((optText, optIndex) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.dataset.index = optIndex;
    btn.textContent = optText;
    btn.addEventListener("click", () => submitAnswer(optIndex));
    ui.quizOptions.appendChild(btn);
  });

  updateQuizLifelineButtons();
  ui.modalQuiz.classList.remove("hidden");
  startQuizTimer();
}

function openQuiz(block) {
  gameState = "quiz";
  isBossQuiz = false;
  activeBlock = block;
  keys.left = keys.right = keys.jump = false;

  const data = activeQuestions[block.index];
  const nextMult = Math.min(3, comboStreak + 1);
  const comboText = comboStreak >= 1 ? `🔥 COMBO x${nextMult}` : "";
  renderQuizModalContent(data, `SOAL #${block.index + 1}`, comboText);
}

async function openBossQuiz() {
  if (!boss || boss.defeated) return;
  gameState = "quiz";
  isBossQuiz = true;
  bossQuizStep = 0;
  keys.left = keys.right = keys.jump = false;

  bossQuizQuestions = await loadBossQuestions(currentLevel, boss.streakNeeded);
  const data = bossQuizQuestions[0];
  renderQuizModalContent(data, `⚔️ SERANG BOS 1/${boss.streakNeeded}`, "⚡ BERUNTUN!");
}

function use5050() {
  if (inventory.fiftyFifty <= 0 || used5050InCurrentQuiz) return;
  const data = isBossQuiz ? bossQuizQuestions[bossQuizStep] : activeQuestions[activeBlock.index];
  if (!data) return;

  inventory.fiftyFifty--;
  used5050InCurrentQuiz = true;
  SoundFX.powerup();

  const wrongBtns = Array.from(ui.quizOptions.querySelectorAll(".option-btn"))
    .filter((btn) => Number(btn.dataset.index) !== data.answer);

  wrongBtns.sort(() => Math.random() - 0.5).slice(0, 2).forEach((btn) => {
    btn.classList.add("eliminated");
    btn.disabled = true;
  });

  updateQuizLifelineButtons();
}

function useSkip() {
  if (inventory.skip <= 0) return;
  const data = isBossQuiz ? bossQuizQuestions[bossQuizStep] : activeQuestions[activeBlock.index];
  if (!data) return;
  inventory.skip--;
  submitAnswer(data.answer, true, false);
}

function firePlayerBlastAtBoss() {
  SoundFX.laser();
  playerBlasts.push({
    x: player.x + player.w,
    y: player.y + 12,
    w: 38,
    h: 18,
    vx: 11
  });
}

function submitAnswer(chosenIndex, skipped = false, timedOut = false) {
  stopQuizTimer();

  if (isBossQuiz) {
    const data = bossQuizQuestions[bossQuizStep];
    const isCorrect = !timedOut && chosenIndex === data.answer;

    if (isCorrect) {
      SoundFX.correct();
      bossQuizStep++;
      boss.hp = Math.max(0, boss.streakNeeded - bossQuizStep);
      updateBossHUD();

      if (bossQuizStep < boss.streakNeeded) {
        const nextData = bossQuizQuestions[bossQuizStep];
        renderQuizModalContent(
          nextData,
          `⚔️ SERANG BOS ${bossQuizStep + 1}/${boss.streakNeeded}`,
          `🔥 ${bossQuizStep} BENAR!`
        );
        return;
      }

      ui.modalQuiz.classList.add("hidden");
      isBossQuiz = false;
      gameState = "playing";
      firePlayerBlastAtBoss();
      addPopup(player.x + 20, player.y - 16, "SERANGAN GARUDA!", "#ffd43b");
      return;
    } else {
      SoundFX.wrong();
      stats.wrong++;
      boss.hp = boss.maxHp;
      updateBossHUD();
      ui.modalQuiz.classList.add("hidden");
      isBossQuiz = false;
      gameState = "playing";
      damagePlayer(false);
      bossProjectiles.push({ x: boss.x - 16, y: GROUND_Y - 34, w: 22, h: 22, vx: -6.5 });
      addPopup(boss.x, boss.y - 14, "SERANGAN BALASAN!", "#ff6b6b");
      return;
    }
  }

  const data = activeQuestions[activeBlock.index];
  const isCorrect = !timedOut && chosenIndex === data.answer;

  activeBlock.used = true;
  stats.answered++;

  ui.quizQuestionView.classList.add("hidden");
  ui.quizFeedbackView.classList.remove("hidden");

  if (isCorrect) {
    SoundFX.correct();
    stats.correct++;
    comboStreak++;
    const multiplier = Math.min(3, comboStreak);
    const speedBonus = (!skipped && quizTimeLeft >= quizMaxTime * 0.5) ? 25 : 0;
    const earned = 100 * multiplier + speedBonus;
    stats.score += earned;

    ui.feedbackTitle.textContent = skipped ? "SOAL DILEWATI (SKIP)!" : "JAWABANMU BENAR!";
    ui.feedbackTitle.className = "feedback-title feedback-correct";
    let ptsText = `+${earned} POIN`;
    if (multiplier > 1) ptsText += ` (COMBO x${multiplier})`;
    if (speedBonus > 0) ptsText += ` +CEPAT`;
    ui.feedbackPoints.textContent = ptsText;
    ui.feedbackPoints.className = "feedback-points";
    addPopup(activeBlock.x, activeBlock.y - 18, `+${earned}`, "#8ce99a");
  } else {
    SoundFX.wrong();
    stats.lives--;
    stats.wrong++;
    comboStreak = 0;
    ui.feedbackTitle.textContent = timedOut ? "WAKTU HABIS!" : "KURANG TEPAT!";
    ui.feedbackTitle.className = "feedback-title feedback-wrong";
    ui.feedbackPoints.textContent = "-1 NYAWA (COMBO RESET)";
    ui.feedbackPoints.className = "feedback-points wrong";
  }

  answerHistory.push({
    num: activeBlock.index + 1,
    topic: data.topic,
    q: data.q,
    chosenText: timedOut ? "Waktu Habis" : (skipped ? "Dilewati (Skip)" : data.options[chosenIndex]),
    correctText: data.options[data.answer],
    isCorrect,
    explanation: data.explanation
  });

  ui.feedbackAnswer.textContent = `Jawaban Benar: ${data.options[data.answer]}`;
  ui.feedbackExplanation.textContent = `Pembahasan: ${data.explanation}`;
  updateHUD();
}

function closeQuiz() {
  ui.modalQuiz.classList.add("hidden");
  if (stats.lives <= 0) {
    endGame(false);
  } else {
    gameState = "playing";
  }
}

async function endGame(won) {
  stopQuizTimer();
  gameState = "ended";
  SoundFX.stopBGM();
  ui.bossHud.classList.add("hidden");
  keys.left = keys.right = keys.jump = false;

  const elapsedSec = Math.floor(levelFrames / 60);

  if (won) {
    SoundFX.win();
    stats.score += stats.lives * 50;

    if (stats.wrong === 0 && stats.answered > 0) unlockAchievement("no_mistake");
    if (elapsedSec <= 90) unlockAchievement("speedrun");

    ui.endTitle.textContent = currentLevel < 3 ? `LEVEL ${currentLevel} SELESAI!` : "SELAMAT! TAMAT!";
    ui.endSubtitle.textContent = `Waktu tempuh: ${elapsedSec} detik. ${currentLevel < 3 ? "Lanjut ke dunia berikutnya!" : "Semua level PPKn ditaklukkan!"}`;
  } else {
    SoundFX.wrong();
    ui.endTitle.textContent = "GAME OVER";
    ui.endSubtitle.textContent = "Nyawamu habis! Lihat pembahasan atau lanjut dari checkpoint.";
  }

  const totalQ = activeQuestions.length || 8;
  const ratio = stats.correct / totalQ;
  const stars = won ? (ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1) : 0;
  ui.endStars.textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);

  finalDisplayedScore = stats.score;
  updateHUD();
  ui.endScore.textContent = finalDisplayedScore;
  ui.endCoins.textContent = stats.coins;
  ui.endCorrect.textContent = stats.correct;
  ui.endWrong.textContent = stats.wrong;

  if (ui.btnNextLevel) ui.btnNextLevel.classList.toggle("hidden", !(won && currentLevel < 3 && selectedTopic === "all"));
  if (ui.btnContinueCp) ui.btnContinueCp.classList.toggle("hidden", won || !hasActiveCheckpoint());

  ui.saveScoreBox.classList.remove("hidden");
  ui.saveScoreMsg.classList.add("hidden");
  ui.playerNameInput.value = "";
  ui.playerNameInput.placeholder = "Masukkan namamu...";
  ui.modalEnd.classList.remove("hidden");

  if (ui.pythonReport) {
    ui.pythonReport.innerHTML = "Memuat ringkasan hasil...";
    try {
      const res = await fetch("/api/evaluasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...stats, totalQuestions: totalQ })
      });
      const hasil = await res.json();
      finalDisplayedScore = hasil.skor_total_akhir;
      ui.endScore.textContent = finalDisplayedScore;
      ui.pythonReport.innerHTML = `
        <strong>Predikat:</strong> ${hasil.predikat}<br>
        <strong>Lencana:</strong> ${hasil.badges}<br>
        <strong>Tukar Koin:</strong> ${hasil.medali_greedy}<br>
        <strong>Bonus Combo:</strong> +${hasil.bonus_rekursif} poin<br>
        <strong>Hadiah Optimal:</strong> ${hasil.hadiah_dp} (${hasil.max_xp_dp} XP)
      `;
    } catch (err) {
      ui.pythonReport.innerHTML = "Ringkasan hasil tidak tersedia saat offline.";
    }
  }
}

// =========================================================
// FISIKA, TABRAKAN, & PERTARUNGAN BOS
// =========================================================
function isOverPit(x, w) {
  return pits.some((p) => x + w * 0.35 > p.x && x + w * 0.65 < p.x + p.w);
}

function rectOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function damagePlayer(fromPit = false) {
  if (!fromPit && player.invincible > 0) return;

  if (!fromPit && player.hasShield) {
    player.hasShield = false;
    player.invincible = 90;
    player.vy = -8.5;
    SoundFX.shieldBreak();
    addPopup(player.x + player.w / 2, player.y - 12, "PERISAI PECAH!", "#74c0fc");
    updateHUD();
    return;
  }

  SoundFX.wrong();
  stats.lives--;
  updateHUD();

  if (stats.lives <= 0) {
    endGame(false);
    return;
  }

  player.invincible = 90;
  if (fromPit) {
    player.x = player.checkpointX;
    player.y = player.checkpointY - 12;
    player.vx = 0;
    player.vy = 0;
    addPopup(player.x + player.w / 2, player.y - 12, "RESPAWN!", "#ffd43b");
  } else {
    player.vy = -8;
  }
}

function updateGame() {
  if (gameState !== "playing") return;

  frameCount++;
  levelFrames++;
  if (levelFrames % 60 === 0) updateHUD();
  if (player.invincible > 0) player.invincible--;

  if (zoneTimer > 0) {
    zoneTimer--;
    if (zoneTimer === 0) ui.zoneBanner.classList.add("hidden");
  }

  for (const p of platforms) {
    const oldX = p.x;
    const oldY = p.y;
    if (p.moveType === "horizontal") {
      p.x = p.baseX + Math.sin(frameCount * p.speed + p.phase) * p.range;
    } else if (p.moveType === "vertical") {
      p.y = p.baseY + Math.sin(frameCount * p.speed + p.phase) * p.range;
    } else if (p.moveType === "falling") {
      if (p.fallState === "shaking") {
        p.fallTimer--;
        if (p.fallTimer <= 0) { p.fallState = "falling"; p.fallVy = 1; }
      } else if (p.fallState === "falling") {
        p.fallVy += 0.45;
        p.y += p.fallVy;
        if (p.y > canvas.height + 60) { p.fallState = "respawning"; p.fallTimer = 150; }
      } else if (p.fallState === "respawning") {
        p.fallTimer--;
        if (p.fallTimer <= 0) { p.y = p.baseY; p.fallVy = 0; p.fallState = "idle"; }
      }
    }
    p.dx = p.x - oldX;
    p.dy = p.y - oldY;
    if (p.bumpOffset < 0) p.bumpOffset = Math.min(0, p.bumpOffset + 1.4);
  }

  if (keys.left) {
    player.vx = -player.speed;
    player.facing = -1;
  } else if (keys.right) {
    player.vx = player.speed;
    player.facing = 1;
  } else {
    player.vx *= 0.72;
    if (Math.abs(player.vx) < 0.2) player.vx = 0;
  }

  if (keys.jump && player.onGround) {
    player.vy = player.jumpForce;
    player.onGround = false;
    SoundFX.jump();
  }

  player.x += player.vx;
  if (player.x < 10) player.x = 10;
  if (player.x > WORLD_WIDTH - player.w) player.x = WORLD_WIDTH - player.w;

  if (boss && !boss.defeated && player.x + player.w > boss.x - 10) {
    player.x = boss.x - player.w - 10;
    damagePlayer(false);
  }

  const prevY = player.y;
  player.vy += GRAVITY;
  if (player.vy > 14) player.vy = 14;
  player.y += player.vy;
  player.onGround = false;

  if (!isOverPit(player.x, player.w)) {
    if (player.y + player.h >= GROUND_Y && prevY + player.h <= GROUND_Y + 18) {
      player.y = GROUND_Y - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  }

  if (player.y > canvas.height + 60) {
    damagePlayer(true);
    return;
  }

  for (const p of platforms) {
    if (p.fallState === "respawning") continue;
    const withinX = player.x + player.w > p.x + 4 && player.x < p.x + p.w - 4;
    const landTolerance = Math.abs(p.dy) + 12;

    if (
      withinX && player.vy >= 0 &&
      prevY + player.h <= p.y + landTolerance &&
      player.y + player.h >= p.y - Math.max(0, -p.dy)
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.x += p.dx;
      if (p.moveType === "falling" && p.fallState === "idle") {
        p.fallState = "shaking";
        p.fallTimer = 28;
      }
    } else if (
      p.fallState === "idle" && withinX && player.vy < 0 &&
      prevY >= p.y + p.h - 14 && player.y <= p.y + p.h
    ) {
      player.y = p.y + p.h;
      player.vy = 2;
      p.bumpOffset = -8;
      SoundFX.block();
      if (!p.checked) {
        p.checked = true;
        if (Math.random() < 0.55) {
          const itemType = Math.random() < 0.5 ? "shield" : "magnet";
          powerups.push({
            type: itemType,
            x: p.x + p.w / 2 - 14,
            y: p.y - 34,
            w: 28,
            h: 28,
            baseY: p.y - 34,
            collected: false
          });
          SoundFX.powerup();
          addPopup(p.x + p.w / 2, p.y - 40, itemType === "magnet" ? "MAGNET!" : "PERISAI!", itemType === "magnet" ? "#74c0fc" : "#ffd43b");
        }
      }
    }
  }

  if (boss && !boss.defeated && bossAttackBlock) {
    if (bossAttackBlock.bumpOffset < 0) bossAttackBlock.bumpOffset += 1.5;
    if (rectOverlap(player, bossAttackBlock)) {
      if (player.vy < 0 && prevY >= bossAttackBlock.y + bossAttackBlock.h - 14) {
        player.y = bossAttackBlock.y + bossAttackBlock.h;
        player.vy = 2;
        bossAttackBlock.bumpOffset = -10;
        SoundFX.block();
        openBossQuiz();
        return;
      } else if (player.vy >= 0 && prevY + player.h <= bossAttackBlock.y + 10) {
        player.y = bossAttackBlock.y - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    }
  }

  if (boss && !boss.defeated) {
    boss.y = boss.baseY + Math.sin(frameCount * 0.06) * 8;
    if (boss.hitFlash > 0) boss.hitFlash--;

    if (player.x > 5480) {
      updateBossHUD();
      boss.attackTimer--;
      if (boss.attackTimer <= 0) {
        boss.attackTimer = selectedDifficulty === "sulit" ? 85 : 115;
        bossProjectiles.push({
          x: boss.x - 12,
          y: GROUND_Y - 28 - (Math.random() < 0.4 ? 46 : 0),
          w: 20,
          h: 20,
          vx: -(4.6 + currentLevel * 0.5)
        });
      }
    }
  }

  bossProjectiles = bossProjectiles.filter((proj) => {
    proj.x += proj.vx;
    if (rectOverlap(player, proj)) {
      damagePlayer(false);
      return false;
    }
    return proj.x > cameraX - 40;
  });

  playerBlasts = playerBlasts.filter((blast) => {
    blast.x += blast.vx;
    if (boss && !boss.defeated && rectOverlap(blast, boss)) {
      boss.defeated = true;
      boss.hp = 0;
      bossProjectiles = [];
      stats.score += 250;
      SoundFX.win();
      updateBossHUD();
      addPopup(boss.x + 20, boss.y - 20, "BOS KALAH! +250", "#69db7c");
      unlockAchievement("boss_slayer");
      updateHUD();
      return false;
    }
    return blast.x < WORLD_WIDTH;
  });

  for (const s of spikes) {
    if (rectOverlap(player, { x: s.x + 6, y: s.y + 4, w: s.w - 12, h: s.h - 4 })) {
      damagePlayer(false);
    }
  }

  for (const item of powerups) {
    if (item.collected) continue;
    item.y = item.baseY + Math.sin(frameCount * 0.12) * 4;
    if (rectOverlap(player, item)) {
      item.collected = true;
      stats.score += 50;
      SoundFX.powerup();
      if (item.type === "magnet") {
        player.magnetTimer = 600;
        addPopup(item.x + 14, item.y - 10, "MAGNET KOIN!", "#74c0fc");
      } else {
        player.hasShield = true;
        addPopup(item.x + 14, item.y - 10, "PERISAI GARUDA!", "#ffd43b");
      }
      updateHUD();
    }
  }

  for (const cp of checkpoints) {
    if (!cp.active && player.x + player.w >= cp.x) {
      cp.active = true;
      player.checkpointX = cp.x;
      player.checkpointY = GROUND_Y - player.h;
      SoundFX.checkpoint();
      addPopup(cp.x + 8, cp.y - 10, `CHECKPOINT ZONA ${cp.zone}!`, "#69db7c");
    }
  }

  for (const b of questionBlocks) {
    if (b.bumpOffset < 0) b.bumpOffset += 1.5;
    if (rectOverlap(player, b)) {
      if (player.vy < 0 && prevY >= b.y + b.h - 12) {
        player.y = b.y + b.h;
        player.vy = 2;
        b.bumpOffset = -10;
        SoundFX.block();
        if (!b.used) {
          openQuiz(b);
          return;
        }
      } else if (player.vy >= 0 && prevY + player.h <= b.y + 10) {
        player.y = b.y - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    }
  }

  if (player.magnetTimer > 0) {
    player.magnetTimer--;
    if (player.magnetTimer % 30 === 0) updateHUD();
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    for (const c of coins) {
      if (c.collected) continue;
      const dx = px - c.x;
      const dy = py - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 220 && dist > 1) {
        c.x += (dx / dist) * 6.5;
        c.y += (dy / dist) * 6.5;
      }
    }
  }

  for (const c of coins) {
    if (!c.collected && rectOverlap(player, { x: c.x - 10, y: c.y - 10, w: 20, h: 20 })) {
      c.collected = true;
      addCoinWithTracking(1);
      stats.score += 10;
      SoundFX.coin();
      addPopup(c.x, c.y - 10, "+10", "#ffe047");
      updateHUD();
    }
  }

  for (const e of enemies) {
    if (!e.alive) continue;
    e.x += e.vx;
    if (e.x <= e.minX || e.x >= e.maxX) e.vx *= -1;
    if (rectOverlap(player, e)) {
      if (player.vy > 0 && prevY + player.h <= e.y + e.h * 0.6) {
        e.alive = false;
        player.vy = -9.5;
        stats.score += 50;
        SoundFX.stomp();
        addPopup(e.x + e.w / 2, e.y - 10, "+50", "#ff922b");
        updateHUD();
      } else {
        damagePlayer(false);
      }
    }
  }

  for (const f of flyers) {
    if (!f.alive) continue;
    f.x += f.vx;
    if (f.x <= f.minX || f.x >= f.maxX) f.vx *= -1;
    f.y = f.baseY + Math.sin(frameCount * 0.08 + f.phase) * 28;
    if (rectOverlap(player, f)) {
      if (player.vy > 0 && prevY + player.h <= f.y + f.h * 0.65) {
        f.alive = false;
        player.vy = -10;
        stats.score += 75;
        SoundFX.stomp();
        addPopup(f.x + f.w / 2, f.y - 10, "+75", "#ff6b6b");
        updateHUD();
      } else {
        damagePlayer(false);
      }
    }
  }

  popups = popups.filter((p) => { p.y -= 1.1; p.life--; return p.life > 0; });

  if (boss && boss.defeated && player.x + player.w >= finishFlag.x) {
    endGame(true);
    return;
  }

  const zoom = getCameraZoom();
  const viewW = canvas.width / zoom;
  const targetCam = player.x - viewW * (zoom > 1 ? 0.28 : 0.35);
  cameraX = Math.max(0, Math.min(WORLD_WIDTH - viewW, targetCam));

  checkZoneAnnouncement();
}

// =========================================================
// RENDERING PIXEL ART (CANVAS)
// =========================================================
function drawPixelHero(targetCtx, x, y, scale = 1, facing = 1, walking = false) {
  const skin = SKINS[currentSkinIndex];
  targetCtx.save();
  targetCtx.translate(x + (facing < 0 ? 32 * scale : 0), y);
  targetCtx.scale(facing * scale, scale);

  targetCtx.fillStyle = skin.hair;
  targetCtx.fillRect(6, 0, 20, 6);
  targetCtx.fillStyle = skin.band1;
  targetCtx.fillRect(6, 4, 20, 3);
  targetCtx.fillStyle = skin.band2;
  targetCtx.fillRect(6, 7, 20, 3);

  targetCtx.fillStyle = "#ffd8a8";
  targetCtx.fillRect(6, 10, 20, 11);
  targetCtx.fillStyle = "#1f160d";
  targetCtx.fillRect(12, 13, 3, 4);
  targetCtx.fillRect(20, 13, 3, 4);

  targetCtx.fillStyle = skin.shirt;
  targetCtx.fillRect(6, 21, 20, 6);
  targetCtx.fillStyle = skin.overall;
  targetCtx.fillRect(7, 24, 18, 13);
  targetCtx.fillStyle = skin.btn;
  targetCtx.fillRect(10, 26, 3, 3);
  targetCtx.fillRect(19, 26, 3, 3);

  targetCtx.fillStyle = skin.bag;
  targetCtx.fillRect(2, 22, 4, 11);
  targetCtx.fillStyle = "#ffd8a8";
  targetCtx.fillRect(25, 25, 4, 6);

  const legOffset = walking ? Math.sin(frameCount * 0.35) * 3 : 0;
  targetCtx.fillStyle = "#212529";
  targetCtx.fillRect(7, 37 + Math.max(0, legOffset), 7, 7);
  targetCtx.fillRect(18, 37 + Math.max(0, -legOffset), 7, 7);

  targetCtx.restore();
}

function drawBoss() {
  if (!boss || boss.defeated) return;
  const bx = boss.x - cameraX;
  if (bx + boss.w < -40 || bx > canvas.width + 40) return;
  const by = boss.y;

  if (boss.type === "sphinx") {
    ctx.fillStyle = "#e67700";
    ctx.fillRect(bx + 6, by + 26, 64, 66);
    ctx.fillStyle = "#ffd43b";
    ctx.fillRect(bx + 14, by + 4, 48, 34);
    ctx.fillStyle = "#1864ab";
    ctx.fillRect(bx + 8, by + 10, 60, 8);
    ctx.fillRect(bx + 8, by + 22, 60, 6);
    ctx.fillStyle = "#ff2a2a";
    ctx.fillRect(bx + 22, by + 18, 8, 8);
    ctx.fillRect(bx + 44, by + 18, 8, 8);
  } else if (boss.type === "mummy") {
    ctx.fillStyle = "#e9ecef";
    ctx.fillRect(bx + 10, by + 8, 56, 84);
    ctx.fillStyle = "#adb5bd";
    for (let y = 16; y < 86; y += 14) ctx.fillRect(bx + 10, by + y, 56, 5);
    ctx.fillStyle = "#ffd43b";
    ctx.fillRect(bx + 16, by, 44, 10);
    ctx.fillStyle = "#ff2a2a";
    ctx.fillRect(bx + 20, by + 22, 10, 8);
    ctx.fillRect(bx + 44, by + 22, 10, 8);
  } else {
    ctx.fillStyle = "#495057";
    ctx.fillRect(bx + 4, by + 14, 68, 78);
    ctx.fillStyle = "#868e96";
    ctx.fillRect(bx + 14, by, 48, 28);
    ctx.fillStyle = "#ff922b";
    ctx.fillRect(bx + 20, by + 10, 10, 8);
    ctx.fillRect(bx + 44, by + 10, 10, 8);
  }
}

function drawShieldItem(x, y) {
  ctx.fillStyle = "#ffd43b";
  ctx.fillRect(x + 2, y, 24, 16);
  ctx.fillRect(x + 5, y + 16, 18, 6);
  ctx.fillRect(x + 9, y + 22, 10, 5);
  ctx.fillStyle = "#e03131";
  ctx.fillRect(x + 5, y + 3, 18, 7);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 5, y + 10, 18, 6);
  ctx.fillStyle = "#f59f00";
  ctx.fillRect(x + 11, y + 7, 6, 7);
  ctx.strokeStyle = "#4a2c11";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y, 24, 16);
}

function drawMagnetItem(x, y) {
  ctx.fillStyle = "#e03131";
  ctx.fillRect(x + 4, y + 4, 6, 18);
  ctx.fillRect(x + 18, y + 4, 6, 18);
  ctx.fillRect(x + 4, y + 18, 20, 6);
  ctx.fillStyle = "#dee2e6";
  ctx.fillRect(x + 4, y + 2, 6, 5);
  ctx.fillRect(x + 18, y + 2, 6, 5);
}

function drawBackground() {
  const theme = LEVEL_THEMES[currentLevel] || LEVEL_THEMES[1];
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, theme.skyTop);
  sky.addColorStop(1, theme.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (currentLevel === 3) {
    ctx.fillStyle = "#fff3bf";
    ctx.beginPath();
    ctx.arc(820, 90, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 35; i++) {
      const sx = ((i * 197 - cameraX * 0.1) % canvas.width + canvas.width) % canvas.width;
      const sy = 30 + (i * 53) % 200;
      ctx.fillRect(sx, sy, 3, 3);
    }
    for (let i = 0; i < 12; i++) {
      const cx = i * 520 - cameraX * 0.35;
      ctx.fillStyle = "#2b2d42";
      ctx.fillRect(cx, GROUND_Y - 170, 140, 170);
      ctx.fillRect(cx - 20, GROUND_Y - 210, 40, 210);
      ctx.fillRect(cx + 120, GROUND_Y - 210, 40, 210);
      ctx.fillStyle = "#ffd43b";
      ctx.fillRect(cx + 35, GROUND_Y - 130, 18, 24);
      ctx.fillRect(cx + 85, GROUND_Y - 130, 18, 24);
    }
  } else if (currentLevel === 2) {
    ctx.fillStyle = "#fff3bf";
    ctx.beginPath();
    ctx.arc(790, 110, 42, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      const px = i * 540 - cameraX * 0.35;
      ctx.fillStyle = "#e67700";
      ctx.beginPath();
      ctx.moveTo(px, GROUND_Y);
      ctx.lineTo(px + 160, 230);
      ctx.lineTo(px + 320, GROUND_Y);
      ctx.fill();
      ctx.fillStyle = "#f59f00";
      ctx.beginPath();
      ctx.moveTo(px + 160, 230);
      ctx.lineTo(px + 220, GROUND_Y);
      ctx.lineTo(px + 320, GROUND_Y);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    for (let i = 0; i < 18; i++) {
      const cx = ((i * 420 - cameraX * 0.25) % (canvas.width + 300) + canvas.width + 300) % (canvas.width + 300) - 150;
      const cy = 65 + (i % 3) * 45;
      ctx.fillRect(cx, cy + 16, 96, 18);
      ctx.fillRect(cx + 18, cy, 56, 20);
      ctx.fillRect(cx + 32, cy - 12, 28, 14);
    }
    for (let i = 0; i < 12; i++) {
      const mx = i * 560 - cameraX * 0.35;
      ctx.fillStyle = "#9fb6c9";
      ctx.beginPath();
      ctx.moveTo(mx, GROUND_Y);
      ctx.lineTo(mx + 190, 210);
      ctx.lineTo(mx + 380, GROUND_Y);
      ctx.fill();
      ctx.fillStyle = "#eef6fb";
      ctx.beginPath();
      ctx.moveTo(mx + 148, 265);
      ctx.lineTo(mx + 190, 210);
      ctx.lineTo(mx + 232, 265);
      ctx.fill();
    }
    for (let i = 0; i < 24; i++) {
      const hx = i * 320 - cameraX * 0.65;
      ctx.fillStyle = i % 2 === 0 ? "#82c91e" : "#74b816";
      ctx.fillRect(hx, GROUND_Y - 70, 210, 70);
      ctx.fillRect(hx + 30, GROUND_Y - 95, 150, 25);
    }
  }
}

function drawGroundAndPits() {
  const theme = LEVEL_THEMES[currentLevel] || LEVEL_THEMES[1];
  let cursor = 0;
  const sortedPits = [...pits].sort((a, b) => a.x - b.x);

  const drawSegment = (startX, endX) => {
    const sx = startX - cameraX;
    const width = endX - startX;
    if (sx + width < 0 || sx > canvas.width) return;

    ctx.fillStyle = theme.groundTop;
    ctx.fillRect(sx, GROUND_Y, width, 14);
    ctx.fillStyle = theme.groundMid;
    ctx.fillRect(sx, GROUND_Y + 14, width, 6);
    ctx.fillStyle = theme.dirt;
    ctx.fillRect(sx, GROUND_Y + 20, width, canvas.height - GROUND_Y);

    ctx.fillStyle = theme.dirtBrick;
    for (let bx = Math.floor(startX / 36) * 36; bx < endX; bx += 36) {
      const drawX = bx - cameraX;
      ctx.fillRect(drawX, GROUND_Y + 26, 30, 12);
      ctx.fillRect(drawX + 16, GROUND_Y + 46, 30, 12);
      ctx.fillRect(drawX, GROUND_Y + 66, 30, 12);
    }
  };

  for (const p of sortedPits) {
    drawSegment(cursor, p.x);
    cursor = p.x + p.w;
  }
  drawSegment(cursor, WORLD_WIDTH);
}

function drawWorldObjects() {
  for (const p of platforms) {
    if (p.fallState === "respawning") continue;
    const shakeX = p.fallState === "shaking" ? (frameCount % 4 < 2 ? -3 : 3) : 0;
    const px = p.x - cameraX + shakeX;
    if (px + p.w < 0 || px > canvas.width) continue;
    const py = p.y + p.bumpOffset;

    if (p.moveType === "falling") {
      ctx.fillStyle = "#8d6e63";
      ctx.fillRect(px, py, p.w, p.h);
      ctx.strokeStyle = "#3e2723";
      ctx.lineWidth = 3;
      ctx.strokeRect(px, py, p.w, p.h);
      ctx.strokeStyle = "#2b1a0a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + p.w * 0.3, py);
      ctx.lineTo(px + p.w * 0.35, py + 12);
      ctx.lineTo(px + p.w * 0.28, py + p.h);
      ctx.moveTo(px + p.w * 0.7, py);
      ctx.lineTo(px + p.w * 0.65, py + 14);
      ctx.lineTo(px + p.w * 0.72, py + p.h);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.moveType !== "none" ? "#c96228" : "#b85423";
      ctx.fillRect(px, py, p.w, p.h);
      ctx.strokeStyle = p.moveType !== "none" ? "#ffd43b" : "#4a2c11";
      ctx.lineWidth = 3;
      ctx.strokeRect(px, py, p.w, p.h);
      ctx.fillStyle = "#d97742";
      for (let bx = 4; bx < p.w - 10; bx += 28) {
        ctx.fillRect(px + bx, py + 4, 22, 6);
      }
    }
  }

  for (const s of spikes) {
    const sx = s.x - cameraX;
    if (sx + s.w < 0 || sx > canvas.width) continue;
    for (let i = 0; i < 3; i++) {
      const tx = sx + i * 16;
      ctx.fillStyle = "#ced4da";
      ctx.beginPath();
      ctx.moveTo(tx, s.y + s.h);
      ctx.lineTo(tx + 8, s.y);
      ctx.lineTo(tx + 16, s.y + s.h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#343a40";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  for (const item of powerups) {
    if (item.collected) continue;
    const ix = item.x - cameraX;
    if (ix < -40 || ix > canvas.width + 40) continue;
    if (item.type === "magnet") drawMagnetItem(ix, item.y);
    else drawShieldItem(ix, item.y);
  }

  for (const cp of checkpoints) {
    const cx = cp.x - cameraX;
    if (cx < -80 || cx > canvas.width + 80) continue;
    ctx.fillStyle = "#5c3317";
    ctx.fillRect(cx - 10, GROUND_Y - 10, 28, 10);
    ctx.fillStyle = "#dee2e6";
    ctx.fillRect(cx, cp.y, 6, cp.h);
    ctx.fillStyle = cp.active ? "#ffd43b" : "#868e96";
    ctx.fillRect(cx - 3, cp.y - 8, 12, 10);

    const flagY = cp.active ? cp.y + 6 : cp.y + 38;
    ctx.fillStyle = cp.active ? "#2f9e44" : "#6c757d";
    ctx.fillRect(cx + 6, flagY, 44, 24);
    ctx.fillStyle = "#ffffff";
    ctx.font = "9px 'Press Start 2P'";
    ctx.textAlign = "left";
    ctx.fillText("CP", cx + 14, flagY + 16);
  }

  for (const b of questionBlocks) {
    const bx = b.x - cameraX;
    if (bx + b.w < 0 || bx > canvas.width) continue;
    const by = b.y + b.bumpOffset;

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#2b1a0a";
    ctx.lineWidth = 3;
    ctx.font = "12px 'Press Start 2P'";
    ctx.textAlign = "center";
    ctx.strokeText(String(b.index + 1), bx + b.w / 2, by - 8);
    ctx.fillText(String(b.index + 1), bx + b.w / 2, by - 8);

    ctx.fillStyle = b.used ? "#a89f91" : "#ffd43b";
    ctx.fillRect(bx, by, b.w, b.h);
    ctx.strokeStyle = "#4a2c11";
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, b.w, b.h);

    ctx.fillStyle = b.used ? "#5c554c" : "#4a2c11";
    ctx.font = "20px 'Press Start 2P'";
    ctx.fillText(b.used ? "✓" : "?", bx + b.w / 2, by + 30);
  }

  if (boss && !boss.defeated && bossAttackBlock) {
    const bx = bossAttackBlock.x - cameraX;
    const by = bossAttackBlock.y + bossAttackBlock.bumpOffset;
    if (bx > -60 && bx < canvas.width + 60) {
      ctx.fillStyle = "#e03131";
      ctx.fillRect(bx, by, bossAttackBlock.w, bossAttackBlock.h);
      ctx.strokeStyle = "#ffd43b";
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, bossAttackBlock.w, bossAttackBlock.h);
      ctx.fillStyle = "#ffffff";
      ctx.font = "18px 'Press Start 2P'";
      ctx.textAlign = "center";
      ctx.fillText("⚔", bx + bossAttackBlock.w / 2, by + 31);
    }
  }

  drawBoss();

  for (const proj of bossProjectiles) {
    const px = proj.x - cameraX;
    ctx.fillStyle = "#ff2a2a";
    ctx.beginPath();
    ctx.arc(px + proj.w / 2, proj.y + proj.h / 2, proj.w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffd43b";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  for (const blast of playerBlasts) {
    const bx = blast.x - cameraX;
    ctx.fillStyle = "#ffd43b";
    ctx.fillRect(bx, blast.y, blast.w, blast.h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bx + 4, blast.y + 4, blast.w - 8, blast.h - 8);
  }

  const coinWidth = 10 + Math.abs(Math.sin(frameCount * 0.1)) * 8;
  for (const c of coins) {
    if (c.collected) continue;
    const cx = c.x - cameraX;
    if (cx < -20 || cx > canvas.width + 20) continue;
    ctx.fillStyle = "#ffd43b";
    ctx.beginPath();
    ctx.ellipse(cx, c.y, coinWidth / 2, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  for (const e of enemies) {
    if (!e.alive) continue;
    const ex = e.x - cameraX;
    if (ex + e.w < 0 || ex > canvas.width) continue;
    ctx.fillStyle = "#862e9c";
    ctx.fillRect(ex, e.y, e.w, e.h);
    ctx.fillStyle = "#da77f2";
    ctx.fillRect(ex + 4, e.y + 4, e.w - 8, 8);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(ex + 6, e.y + 10, 6, 6);
    ctx.fillRect(ex + 20, e.y + 10, 6, 6);
    ctx.fillStyle = "#111";
    ctx.fillRect(ex + 8, e.y + 12, 3, 3);
    ctx.fillRect(ex + 22, e.y + 12, 3, 3);
  }

  const wingFlap = Math.sin(frameCount * 0.35) * 6;
  for (const f of flyers) {
    if (!f.alive) continue;
    const fx = f.x - cameraX;
    if (fx + f.w < -20 || fx > canvas.width + 20) continue;
    ctx.fillStyle = "#ffc9c9";
    ctx.fillRect(fx - 8, f.y + 4 + wingFlap, 10, 8);
    ctx.fillRect(fx + f.w - 2, f.y + 4 + wingFlap, 10, 8);
    ctx.fillStyle = "#c92a2a";
    ctx.fillRect(fx, f.y, f.w, f.h);
    ctx.fillStyle = "#ff8787";
    ctx.fillRect(fx + 4, f.y + 3, f.w - 8, 6);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(fx + 6, f.y + 9, 6, 6);
    ctx.fillRect(fx + 22, f.y + 9, 6, 6);
    ctx.fillStyle = "#111";
    ctx.fillRect(fx + 8, f.y + 11, 3, 3);
    ctx.fillRect(fx + 24, f.y + 11, 3, 3);
  }

  const fx = finishFlag.x - cameraX;
  if (fx > -120 && fx < canvas.width + 120) {
    ctx.fillStyle = "#7c431e";
    ctx.fillRect(fx - 18, GROUND_Y - 14, 48, 14);
    ctx.fillStyle = "#ced4da";
    ctx.fillRect(fx, finishFlag.y, 8, finishFlag.h);
    ctx.fillStyle = "#ffd43b";
    ctx.fillRect(fx - 4, finishFlag.y - 10, 16, 12);

    const isUnlocked = boss && boss.defeated;
    ctx.fillStyle = isUnlocked ? "#2f9e44" : "#868e96";
    ctx.fillRect(fx + 8, finishFlag.y + 8, 114, 46);
    ctx.fillStyle = "#ffffff";
    ctx.font = "12px 'Press Start 2P'";
    ctx.textAlign = "left";
    ctx.fillText(isUnlocked ? "FINISH!" : "🔒 LOCKED", fx + 14, finishFlag.y + 37);
  }

  ctx.font = "12px 'Press Start 2P'";
  ctx.textAlign = "center";
  for (const p of popups) {
    ctx.strokeStyle = "#2b1a0a";
    ctx.lineWidth = 3;
    ctx.strokeText(p.text, p.x - cameraX, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x - cameraX, p.y);
  }

}
function getCameraZoom() {
  // Zoom 1.32x khusus HP potret agar karakter lebih dekat tapi jarak pandang depan tetap luas
  const isMobilePortrait = window.innerWidth <= 768 && window.innerHeight > window.innerWidth;
  return isMobilePortrait ? 1.32 : 1;
}

function render() {
  const zoom = getCameraZoom();
  ctx.save();

  if (zoom > 1) {
    const camY = (canvas.height - canvas.height / zoom) * 0.88;
    ctx.scale(zoom, zoom);
    ctx.translate(0, -camY);
  }

  drawBackground();
  drawGroundAndPits();
  drawWorldObjects();

  if (player.hasShield) {
    const px = player.x - cameraX + player.w / 2;
    const py = player.y + player.h / 2;
    const pulse = 28 + Math.sin(frameCount * 0.15) * 3;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 212, 59, 0.9)";
    ctx.fillStyle = "rgba(255, 212, 59, 0.18)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (player.invincible === 0 || Math.floor(player.invincible / 5) % 2 === 0) {
    drawPixelHero(ctx, player.x - cameraX, player.y, 1, player.facing, Math.abs(player.vx) > 0.5 && player.onGround);
  }

  ctx.restore();
}

function gameLoop() {
  updateGame();
  render();
  requestAnimationFrame(gameLoop);
}

function drawTitleHero() {
  const pCanvas = document.getElementById("heroPreviewCanvas");
  if (!pCanvas) return;
  const pCtx = pCanvas.getContext("2d");
  pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
  drawPixelHero(pCtx, 24, 18, 3.6, 1, false);
}

// =========================================================
// EVENT LISTENER
// =========================================================
window.addEventListener("keydown", (e) => {
  if (document.activeElement === ui.playerNameInput) return;
  if (e.code === "Escape") {
    if (gameState === "playing") openPause();
    else if (gameState === "paused") closePause();
    return;
  }
  if (["ArrowLeft", "KeyA"].includes(e.code)) keys.left = true;
  if (["ArrowRight", "KeyD"].includes(e.code)) keys.right = true;
  if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
    keys.jump = true;
    if (gameState === "playing") e.preventDefault();
  }
});

window.addEventListener("keyup", (e) => {
  if (["ArrowLeft", "KeyA"].includes(e.code)) keys.left = false;
  if (["ArrowRight", "KeyD"].includes(e.code)) keys.right = false;
  if (["Space", "ArrowUp", "KeyW"].includes(e.code)) keys.jump = false;
});

function bindTouch(elId, keyName) {
  const el = document.getElementById(elId);
  if (!el) return;
  const start = (e) => { e.preventDefault(); keys[keyName] = true; };
  const end = (e) => { e.preventDefault(); keys[keyName] = false; };
  el.addEventListener("touchstart", start, { passive: false });
  el.addEventListener("touchend", end, { passive: false });
  el.addEventListener("touchcancel", end, { passive: false });
  el.addEventListener("mousedown", start);
  el.addEventListener("mouseup", end);
  el.addEventListener("mouseleave", end);
}

bindTouch("touch-left", "left");
bindTouch("touch-right", "right");
bindTouch("touch-jump", "jump");

function toggleSound() {
  SoundFX.enabled = !SoundFX.enabled;
  ui.btnSound.textContent = SoundFX.enabled ? "🔊 SUARA: ON" : "🔇 SUARA: OFF";
  ui.muteHud.textContent = SoundFX.enabled ? "🔊" : "🔇";
  if (ui.btnPauseSound) ui.btnPauseSound.textContent = SoundFX.enabled ? "🔊 SUARA: ON" : "🔇 SUARA: OFF";

  if (SoundFX.enabled && ["playing", "quiz", "shop"].includes(gameState)) {
    SoundFX.startBGM();
  } else {
    SoundFX.stopBGM();
  }
}

ui.btnSound.addEventListener("click", toggleSound);
ui.muteHud.addEventListener("click", toggleSound);
ui.btnPauseSound.addEventListener("click", toggleSound);

ui.btnAchievements.addEventListener("click", () => {
  renderAchievementsModal();
  ui.modalAchievements.classList.remove("hidden");
});
ui.btnCloseAchievements.addEventListener("click", () => ui.modalAchievements.classList.add("hidden"));

ui.btnPauseHud.addEventListener("click", openPause);
ui.btnResume.addEventListener("click", closePause);
ui.btnPauseRestart.addEventListener("click", async () => {
  if (hasActiveCheckpoint()) {
    continueFromCheckpoint();
  } else {
    ui.modalPause.classList.add("hidden");
    await resetGame(currentLevel);
    gameState = "playing";
    SoundFX.startBGM();
  }
});
ui.btnPauseMenu.addEventListener("click", () => {
  SoundFX.stopBGM();
  ui.bossHud.classList.add("hidden");
  ui.modalPause.classList.add("hidden");
  ui.hud.classList.add("hidden");
  ui.touchControls.classList.add("hidden");
  updateStartButtonLabel();
  ui.screenTitle.classList.remove("hidden");
  gameState = "title";
});

ui.selectTopic.addEventListener("change", (e) => {
  selectedTopic = e.target.value;
  updateStartButtonLabel();
});
ui.selectDifficulty.addEventListener("change", (e) => { selectedDifficulty = e.target.value; });

ui.btnLeaderboard.addEventListener("click", () => {
  renderLeaderboard();
  ui.modalLeaderboard.classList.remove("hidden");
});
ui.btnCloseLeaderboard.addEventListener("click", () => ui.modalLeaderboard.classList.add("hidden"));

ui.btnSaveScore.addEventListener("click", () => {
  const saved = saveToLeaderboard(ui.playerNameInput.value, finalDisplayedScore);
  if (!saved) {
    ui.playerNameInput.focus();
    ui.playerNameInput.placeholder = "Nama wajib diisi dulu!";
    return;
  }
  ui.saveScoreBox.classList.add("hidden");
  ui.saveScoreMsg.classList.remove("hidden");
  SoundFX.buy();
});

if (ui.btnSkin) {
  ui.btnSkin.addEventListener("click", () => {
    let next = (currentSkinIndex + 1) % SKINS.length;
    while (!unlockedSkins[next] && next !== currentSkinIndex) {
      next = (next + 1) % SKINS.length;
    }
    currentSkinIndex = next;
    ui.btnSkin.textContent = `👕 ${SKINS[currentSkinIndex].name}`;
    drawTitleHero();
  });
}

ui.btnShopHud.addEventListener("click", openShop);
ui.btnCloseShop.addEventListener("click", closeShop);

ui.buy5050.addEventListener("click", () => {
  if (stats.coins < 5) return;
  stats.coins -= 5;
  inventory.fiftyFifty++;
  SoundFX.buy();
  updateHUD();
  renderShop();
});

ui.buySkip.addEventListener("click", () => {
  if (stats.coins < 8) return;
  stats.coins -= 8;
  inventory.skip++;
  SoundFX.buy();
  updateHUD();
  renderShop();
});

ui.buyLife.addEventListener("click", () => {
  if (stats.coins < 10 || stats.lives >= 5) return;
  stats.coins -= 10;
  stats.lives++;
  SoundFX.buy();
  updateHUD();
  renderShop();
});

ui.btnUse5050.addEventListener("click", use5050);
ui.btnUseSkip.addEventListener("click", useSkip);

ui.btnHowto.addEventListener("click", () => ui.modalHowto.classList.remove("hidden"));
ui.btnCloseHowto.addEventListener("click", () => ui.modalHowto.classList.add("hidden"));

ui.btnStart.addEventListener("click", async () => {
  SoundFX.init();
  selectedTopic = ui.selectTopic.value;
  selectedDifficulty = ui.selectDifficulty.value;
  const startLevel = selectedTopic === "all" ? lastPlayedLevel : Number(selectedTopic);

  ui.screenTitle.classList.add("hidden");
  ui.hud.classList.remove("hidden");
  ui.touchControls.classList.remove("hidden");
  await resetGame(startLevel);
  gameState = "playing";
  SoundFX.startBGM();
});

ui.btnQuizNext.addEventListener("click", closeQuiz);
ui.btnContinueCp.addEventListener("click", continueFromCheckpoint);

ui.btnNextLevel.addEventListener("click", async () => {
  ui.modalEnd.classList.add("hidden");
  await resetGame(Math.min(3, currentLevel + 1));
  gameState = "playing";
  SoundFX.startBGM();
});

ui.btnReview.addEventListener("click", () => {
  ui.reviewList.innerHTML = "";
  if (answerHistory.length === 0) {
    ui.reviewList.innerHTML = "<p>Belum ada soal yang dijawab pada sesi ini.</p>";
  } else {
    answerHistory.forEach((item) => {
      const div = document.createElement("div");
      div.className = `review-item ${item.isCorrect ? "correct" : "wrong"}`;
      div.innerHTML = `
        <div class="review-q">${item.isCorrect ? "✅" : "❌"} Soal #${item.num} (${item.topic}): ${item.q}</div>
        <div class="review-meta">Jawabanmu: <strong>${item.chosenText}</strong> | Benar: <strong>${item.correctText}</strong></div>
        <div><em>Pembahasan:</em> ${item.explanation}</div>
      `;
      ui.reviewList.appendChild(div);
    });
  }
  ui.modalReview.classList.remove("hidden");
});

ui.btnCloseReview.addEventListener("click", () => ui.modalReview.classList.add("hidden"));

ui.btnRestart.addEventListener("click", async () => {
  ui.modalEnd.classList.add("hidden");
  await resetGame(currentLevel);
  gameState = "playing";
  SoundFX.startBGM();
});

ui.btnBackMenu.addEventListener("click", () => {
  ui.modalEnd.classList.add("hidden");
  ui.bossHud.classList.add("hidden");
  ui.hud.classList.add("hidden");
  ui.touchControls.classList.add("hidden");
  updateStartButtonLabel();
  ui.screenTitle.classList.remove("hidden");
  gameState = "title";
});

window.addEventListener("DOMContentLoaded", () => {
  loadAchievementsData();
  updateStartButtonLabel();
  buildLevel();
  drawTitleHero();
  render();
  gameLoop();
});