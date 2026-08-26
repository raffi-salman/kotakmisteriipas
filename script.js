/* =========================================================
   KOTAK MISTERI IPAS — GAME LOGIC
   Vanilla JavaScript — tanpa framework/library eksternal
   ========================================================= */

/* ---------------------------------------------------------
   1. SUMBER SOAL
   Soal tidak lagi ditulis langsung di file ini. Semua soal
   (bawaan + tambahan dari guru) diambil dari QuestionStore,
   yang didefinisikan di questions-data.js dan tersimpan di
   localStorage browser. Lihat admin.html untuk mengelola soal.
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   2. STATE GLOBAL PERMAINAN
   --------------------------------------------------------- */
const MAX_BOXES = 24;      // batas atas kotak per sesi agar tampilan tetap nyaman
const TIME_PER_QUESTION = 30;

let TOTAL_BOXES = 18;      // dihitung ulang setiap initGame() sesuai jumlah soal tersedia
let gameQuestions = [];    // soal terpilih & teracak untuk sesi ini
let score = 0;
let correctCount = 0;
let wrongCount = 0;
let boxesOpened = 0;
let currentBoxIndex = null;
let selectedOption = null;
let timerInterval = null;
let timeLeft = TIME_PER_QUESTION;
let musicOn = true;
let musicTimer = null;
let audioCtx = null;

/* ---------------------------------------------------------
   3. REFERENSI ELEMEN DOM
   --------------------------------------------------------- */
const screenStart = document.getElementById("screen-start");
const screenGame = document.getElementById("screen-game");
const screenResult = document.getElementById("screen-result");

const btnMulai = document.getElementById("btnMulai");
const btnReset = document.getElementById("btnReset");
const btnBackHome = document.getElementById("btnBackHome");
const btnMainLagi = document.getElementById("btnMainLagi");
const musicToggle = document.getElementById("musicToggle");
const musicIcon = document.getElementById("musicIcon");

const boxGrid = document.getElementById("boxGrid");
const scoreValue = document.getElementById("scoreValue");
const correctValue = document.getElementById("correctValue");
const wrongValue = document.getElementById("wrongValue");
const progressFill = document.getElementById("progressFill");
const progressCount = document.getElementById("progressCount");
const totalBoxesLabel = document.getElementById("totalBoxesLabel");
const startHint = document.getElementById("startHint");

const modalOverlay = document.getElementById("modalOverlay");
const modalQuestionNumber = document.getElementById("modalQuestionNumber");
const modalQuestionText = document.getElementById("modalQuestionText");
const modalOptions = document.getElementById("modalOptions");
const modalBody = document.getElementById("modalBody");
const btnJawab = document.getElementById("btnJawab");
const timerValue = document.getElementById("timerValue");
const timerRingFg = document.getElementById("timerRingFg");

const modalFeedback = document.getElementById("modalFeedback");
const feedbackIcon = document.getElementById("feedbackIcon");
const feedbackTitle = document.getElementById("feedbackTitle");
const feedbackPoint = document.getElementById("feedbackPoint");
const feedbackExplain = document.getElementById("feedbackExplain");
const btnLanjut = document.getElementById("btnLanjut");

const resultScore = document.getElementById("resultScore");
const resultCorrect = document.getElementById("resultCorrect");
const resultWrong = document.getElementById("resultWrong");
const resultPercent = document.getElementById("resultPercent");
const resultStars = document.getElementById("resultStars");
const resultMessage = document.getElementById("resultMessage");

const confettiLayer = document.getElementById("confettiLayer");

const TIMER_CIRCUMFERENCE = 2 * Math.PI * 19; // r=19 pada SVG

/* ---------------------------------------------------------
   4. UTILITAS
   --------------------------------------------------------- */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showScreen(screenEl) {
  [screenStart, screenGame, screenResult].forEach((s) => s.classList.remove("active"));
  screenEl.classList.add("active");
}

function bumpElement(el) {
  el.classList.remove("bump");
  void el.offsetWidth; // reset animasi
  el.classList.add("bump");
}

/* ---------------------------------------------------------
   5. AUDIO — SFX klik & musik latar (Web Audio API, tanpa file eksternal)
   --------------------------------------------------------- */
function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(freq, duration, type, volume) {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) { /* audio tidak tersedia, abaikan */ }
}

function playClickSound() {
  playTone(520, 0.08, "square", 0.08);
}

function playCorrectSound() {
  playTone(660, 0.12, "sine", 0.12);
  setTimeout(() => playTone(880, 0.18, "sine", 0.12), 100);
}

function playWrongSound() {
  playTone(220, 0.25, "sawtooth", 0.08);
}

const MUSIC_NOTES = [392, 440, 494, 523, 494, 440]; // melodi pendek & ceria
let musicStep = 0;
function musicTick() {
  if (!musicOn) return;
  playTone(MUSIC_NOTES[musicStep % MUSIC_NOTES.length], 0.35, "sine", 0.03);
  musicStep++;
}

function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(musicTick, 500);
}
function stopMusic() {
  clearInterval(musicTimer);
  musicTimer = null;
}

musicToggle.addEventListener("click", () => {
  musicOn = !musicOn;
  musicIcon.textContent = musicOn ? "🔊" : "🔇";
  musicToggle.classList.toggle("muted", !musicOn);
  if (musicOn) startMusic(); else stopMusic();
});

/* ---------------------------------------------------------
   6. CONFETTI SEDERHANA (CSS + JS)
   --------------------------------------------------------- */
const CONFETTI_COLORS = ["#3E8EFF", "#22C55E", "#FFC93C", "#FF6B6B", "#FFFFFF"];

function launchConfetti(amount) {
  const count = amount || 40;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    const size = 6 + Math.random() * 6;
    piece.style.width = size + "px";
    piece.style.height = size * 0.4 + "px";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    const duration = 2.2 + Math.random() * 1.6;
    piece.style.animationDuration = duration + "s";
    piece.style.animationDelay = (Math.random() * 0.4) + "s";
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), (duration + 0.6) * 1000);
  }
}

/* ---------------------------------------------------------
   7. INISIALISASI PERMAINAN
   --------------------------------------------------------- */
function initGame() {
  // ambil pool soal (bawaan + tambahan guru) dari penyimpanan.
  // Semua soal yang tersimpan dipakai, berapa pun jumlahnya —
  // hanya jatuh ke DEFAULT_QUESTIONS kalau penyimpanan benar-benar kosong.
  const pool = QuestionStore.load();
  const usablePool = pool.length > 0 ? pool : DEFAULT_QUESTIONS;

  if (usablePool.length === 0) {
    alert("Belum ada soal sama sekali. Tambahkan soal dulu lewat Halaman Guru sebelum bermain.");
    return false;
  }

  TOTAL_BOXES = Math.min(usablePool.length, MAX_BOXES);

  // acak & ambil soal untuk sesi ini
  gameQuestions = shuffleArray(usablePool).slice(0, TOTAL_BOXES).map((q) => ({
    ...q,
    opened: false,
    isCorrect: null
  }));

  score = 0;
  correctCount = 0;
  wrongCount = 0;
  boxesOpened = 0;
  currentBoxIndex = null;
  selectedOption = null;

  scoreValue.textContent = "0";
  correctValue.textContent = "0";
  wrongValue.textContent = "0";
  totalBoxesLabel.textContent = TOTAL_BOXES;
  updateProgress();
  renderBoxGrid();
  return true;
}

/** Tentukan jumlah kolom grid berdasarkan lebar layar & jumlah kotak,
 *  lalu hitung jumlah baris agar semua kotak selalu pas dalam satu
 *  layar (tinggi grid tetap, tidak pernah perlu scroll). */
function layoutBoxGrid(total) {
  const width = window.innerWidth;
  let columns;
  if (width <= 500) columns = 2;
  else if (width <= 900) columns = 3;
  else columns = 6;
  columns = Math.max(1, Math.min(columns, total));
  const rows = Math.ceil(total / columns);
  boxGrid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
  boxGrid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
}

function renderBoxGrid() {
  boxGrid.innerHTML = "";
  layoutBoxGrid(TOTAL_BOXES);
  for (let i = 0; i < TOTAL_BOXES; i++) {
    const box = document.createElement("div");
    box.className = "mystery-box";
    box.dataset.index = i;
    box.innerHTML = `
      <div class="box-number">${i + 1}</div>
      <div class="box-lid">📦<div class="box-shine"></div></div>
    `;
    box.addEventListener("click", () => onBoxClick(i, box));
    boxGrid.appendChild(box);
  }
}

window.addEventListener("resize", () => {
  if (screenGame.classList.contains("active")) {
    layoutBoxGrid(TOTAL_BOXES);
  }
});

function updateProgress() {
  const pct = Math.round((boxesOpened / TOTAL_BOXES) * 100);
  progressFill.style.width = pct + "%";
  progressCount.textContent = boxesOpened;
}

/* ---------------------------------------------------------
   8. INTERAKSI KOTAK
   --------------------------------------------------------- */
function onBoxClick(index, boxEl) {
  if (gameQuestions[index].opened) return;
  playClickSound();


  boxEl.classList.add("opening");
  boxEl.classList.add("locked");

  setTimeout(() => {
    currentBoxIndex = index;
    openQuestionModal(index);
  }, 380);
}

/* ---------------------------------------------------------
   9. MODAL SOAL
   --------------------------------------------------------- */
function openQuestionModal(index) {
  const q = gameQuestions[index];
  selectedOption = null;

  modalQuestionNumber.textContent = `Soal ${index + 1}`;
  modalQuestionText.textContent = q.question;
  modalOptions.innerHTML = "";

  const labels = ["A", "B", "C", "D"];
  q.options.forEach((optText, i) => {
    const optBtn = document.createElement("button");
    optBtn.className = "option-btn";
    optBtn.innerHTML = `<span class="opt-label">${labels[i]}</span><span>${optText}</span>`;
    optBtn.addEventListener("click", () => selectOption(i, optBtn));
    modalOptions.appendChild(optBtn);
  });

  btnJawab.disabled = true;
  modalBody.classList.remove("hidden");
  modalFeedback.classList.remove("active", "wrong");
  modalOverlay.classList.add("active");

  startTimer();
}

function selectOption(i, btnEl) {
  selectedOption = i;
  document.querySelectorAll(".option-btn").forEach((b) => b.classList.remove("selected"));
  btnEl.classList.add("selected");
  btnJawab.disabled = false;
  playClickSound();
}

btnJawab.addEventListener("click", () => {
  if (selectedOption === null) return;
  submitAnswer(selectedOption);
});

/* ---------------------------------------------------------
   10. TIMER 30 DETIK
   --------------------------------------------------------- */
function startTimer() {
  clearInterval(timerInterval);
  timeLeft = TIME_PER_QUESTION;
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      // waktu habis -> otomatis dianggap salah
      submitAnswer(-1);
    }
  }, 1000);
}

function updateTimerDisplay() {
  timerValue.textContent = timeLeft;
  const ratio = timeLeft / TIME_PER_QUESTION;
  timerRingFg.style.strokeDashoffset = TIMER_CIRCUMFERENCE * (1 - ratio);
  timerRingFg.style.stroke = ratio > 0.33 ? "#22C55E" : "#FF6B6B";
}

/* ---------------------------------------------------------
   11. PROSES JAWABAN
   --------------------------------------------------------- */
function submitAnswer(chosenIndex) {
  clearInterval(timerInterval);
  const index = currentBoxIndex;
  const q = gameQuestions[index];
  const isCorrect = chosenIndex === q.correctIndex;

  q.opened = true;
  q.isCorrect = isCorrect;
  boxesOpened++;

  // tandai pilihan pada tampilan
  document.querySelectorAll(".option-btn").forEach((b, i) => {
    b.disabled = true;
    if (i === q.correctIndex) b.classList.add("correct");
    if (i === chosenIndex && !isCorrect) b.classList.add("wrong");
  });

  if (isCorrect) {
    score += 10;
    correctCount++;
    playCorrectSound();
    launchConfetti(28);
  } else {
    wrongCount++;
    playWrongSound();
  }

  scoreValue.textContent = score;
  correctValue.textContent = correctCount;
  wrongValue.textContent = wrongCount;
  bumpElement(scoreValue);
  bumpElement(isCorrect ? correctValue : wrongValue);
  updateProgress();

  // perbarui tampilan kotak di grid
  const boxEl = boxGrid.querySelector(`.mystery-box[data-index="${index}"]`);
  boxEl.classList.remove("opening", "locked");
  boxEl.classList.add("opened");
  if (!isCorrect) boxEl.classList.add("wrong");

  // tampilkan feedback
  setTimeout(() => showFeedback(isCorrect, q, chosenIndex), 500);
}

function showFeedback(isCorrect, q, chosenIndex) {
  modalBody.classList.add("hidden");
  modalFeedback.classList.add("active");
  modalFeedback.classList.toggle("wrong", !isCorrect);

  if (isCorrect) {
    feedbackIcon.textContent = "🎉";
    feedbackTitle.textContent = "Benar!";
    feedbackPoint.textContent = "+10 poin ⭐ Hebat!";
    feedbackExplain.innerHTML = q.explain;
  } else {
    feedbackIcon.textContent = "❌";
    feedbackTitle.textContent = chosenIndex === -1 ? "Waktu habis!" : "Jawaban kurang tepat";
    feedbackPoint.textContent = "+0 poin";
    const labels = ["A", "B", "C", "D"];
    feedbackExplain.innerHTML =
      `Jawaban yang benar: <b>${labels[q.correctIndex]}. ${q.options[q.correctIndex]}</b><br><br>${q.explain}`;
  }
}

btnLanjut.addEventListener("click", () => {
  modalOverlay.classList.remove("active");
  currentBoxIndex = null;

  if (boxesOpened >= TOTAL_BOXES) {
    setTimeout(showResult, 300);
  }
});

/* ---------------------------------------------------------
   12. HALAMAN HASIL
   --------------------------------------------------------- */
function showResult() {
  const percent = Math.round((correctCount / TOTAL_BOXES) * 100);

  resultScore.textContent = score;
  resultCorrect.textContent = correctCount;
  resultWrong.textContent = wrongCount;
  resultPercent.textContent = percent + "%";

  const { stars, message } = getStarRating(percent);
  resultStars.textContent = stars;
  resultMessage.textContent = message;

  showScreen(screenResult);
  launchConfetti(90);
  setTimeout(() => launchConfetti(60), 400);
}

function getStarRating(percent) {
  // Rating dihitung dari persentase jawaban benar, karena jumlah
  // soal per sesi bisa berubah-ubah tergantung soal yang dibuat guru.
  if (percent >= 90) return { stars: "★★★★★", message: "Luar biasa! Kamu Bintang IPAS sejati! 🌟" };
  if (percent >= 70) return { stars: "★★★★☆", message: "Kerja bagus! Sedikit lagi menuju sempurna! 👏" };
  if (percent >= 50) return { stars: "★★★☆☆", message: "Bagus! Terus berlatih ya! 💪" };
  if (percent >= 30) return { stars: "★★☆☆☆", message: "Lumayan! Yuk belajar lagi sedikit! 📚" };
  return { stars: "★☆☆☆☆", message: "Jangan menyerah, coba lagi ya! 🌱" };
}

/* ---------------------------------------------------------
   13. TOMBOL NAVIGASI & RESET
   --------------------------------------------------------- */
function updateStartHint() {
  const pool = QuestionStore.load();
  const usable = pool.length > 0 ? pool : DEFAULT_QUESTIONS;
  const count = Math.min(usable.length, MAX_BOXES);

  // startHint bersifat opsional: pada versi kustomisasi tertentu
  // elemen ini bisa jadi tidak ada di HTML, jadi selalu dicek dulu
  // supaya tidak menyebabkan error yang menghentikan skrip lain.
  if (startHint) {
    startHint.textContent =
      count === 0
        ? "Belum ada soal. Guru bisa menambahkannya di Halaman Guru 📝"
        : `${count} kotak · ${count} pertanyaan tersedia!`;
  }

  // Nonaktifkan tombol Mulai Bermain selama belum ada satu pun soal,
  // supaya siswa tidak menekan tombol yang pasti gagal.
  btnMulai.disabled = count === 0;
}

btnMulai.addEventListener("click", () => {
  playClickSound();
  if (initGame()) {
    showScreen(screenGame);
  }
});

btnMainLagi.addEventListener("click", () => {
  playClickSound();
  // Kembali ke halaman awal setelah permainan selesai.
  // Permainan baru akan disiapkan (initGame) saat pemain menekan "Mulai Bermain".
  updateStartHint();
  showScreen(screenStart);
});

btnReset.addEventListener("click", () => {
  playClickSound();
  if (confirm("Mulai ulang permainan dari awal?")) {
    initGame();
  }
});

btnBackHome.addEventListener("click", () => {
  playClickSound();
  if (confirm("Kembali ke halaman awal? Progres permainan saat ini akan hilang.")) {
    clearInterval(timerInterval);
    updateStartHint();
    showScreen(screenStart);
  }
});

/* ---------------------------------------------------------
   14. START
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  updateStartHint();
  showScreen(screenStart);
  startMusic();
});