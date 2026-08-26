/* =========================================================
   KOTAK MISTERI IPAS — LOGIKA HALAMAN GURU (ADMIN)
   Semua data dibaca/ditulis lewat QuestionStore
   (lihat questions-data.js), yang tersimpan di localStorage
   browser ini. Soal yang ditambah/diedit/dihapus di sini
   akan otomatis dipakai oleh game di index.html.
   ========================================================= */

const MAX_BOXES_ADMIN = 24; // harus sama dengan MAX_BOXES di script.js

/* ---------------------------------------------------------
   REFERENSI ELEMEN DOM
   --------------------------------------------------------- */
const totalSoalCount = document.getElementById("totalSoalCount");
const usedPerSessionCount = document.getElementById("usedPerSessionCount");
const btnResetDefault = document.getElementById("btnResetDefault");

const questionForm = document.getElementById("questionForm");
const formTitle = document.getElementById("formTitle");
const inputQuestion = document.getElementById("inputQuestion");
const inputOptA = document.getElementById("inputOptA");
const inputOptB = document.getElementById("inputOptB");
const inputOptC = document.getElementById("inputOptC");
const inputOptD = document.getElementById("inputOptD");
const inputExplain = document.getElementById("inputExplain");
const formError = document.getElementById("formError");
const btnSubmitForm = document.getElementById("btnSubmitForm");
const btnCancelEdit = document.getElementById("btnCancelEdit");

const questionList = document.getElementById("questionList");

let editingId = null; // null = mode tambah baru, string = mode edit soal ini

/* ---------------------------------------------------------
   RENDER RINGKASAN
   --------------------------------------------------------- */
function renderSummary(list) {
  totalSoalCount.textContent = list.length;
  usedPerSessionCount.textContent = Math.min(list.length, MAX_BOXES_ADMIN);
}

/* ---------------------------------------------------------
   RENDER DAFTAR SOAL
   --------------------------------------------------------- */
function renderQuestionList() {
  const list = QuestionStore.load();
  renderSummary(list);

  questionList.innerHTML = "";

  if (list.length === 0) {
    questionList.innerHTML = `<p class="empty-list-msg">Belum ada soal. Tambahkan soal pertama lewat form yang disediakan. 📝</p>`;
    return;
  }

  const labels = ["A", "B", "C", "D"];

  list.forEach((q, i) => {
    const isDefault = QuestionStore.isDefault(q.id);
    const item = document.createElement("div");
    item.className = "question-item";

    const optionsHtml = q.options
      .map((opt, idx) => {
        const correctClass = idx === q.correctIndex ? "is-correct" : "";
        return `<div class="question-item-option ${correctClass}">${labels[idx]}. ${escapeHtml(opt)}</div>`;
      })
      .join("");

    item.innerHTML = `
      <div class="question-item-top">
        <span class="question-item-number">Soal ${i + 1}</span>
        <span class="badge ${isDefault ? "badge-default" : "badge-custom"}">
          ${isDefault ? "Bawaan" : "Buatan Guru"}
        </span>
      </div>
      <p class="question-item-text">${escapeHtml(q.question)}</p>
      <div class="question-item-options">${optionsHtml}</div>
      <div class="question-item-explain">💡 ${q.explain}</div>
      <div class="question-item-actions">
        <button class="mini-btn mini-btn-edit" data-action="edit" data-id="${q.id}">✏️ Edit</button>
        <button class="mini-btn mini-btn-delete" data-action="delete" data-id="${q.id}">🗑️ Hapus</button>
      </div>
    `;
    questionList.appendChild(item);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------------------------------------------------------
   AKSI EDIT / HAPUS (event delegation)
   --------------------------------------------------------- */
questionList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;

  if (btn.dataset.action === "edit") {
    startEdit(id);
  } else if (btn.dataset.action === "delete") {
    handleDelete(id);
  }
});

function startEdit(id) {
  const list = QuestionStore.load();
  const q = list.find((item) => item.id === id);
  if (!q) return;

  editingId = id;
  inputQuestion.value = q.question;
  inputOptA.value = q.options[0];
  inputOptB.value = q.options[1];
  inputOptC.value = q.options[2];
  inputOptD.value = q.options[3];
  inputExplain.value = q.explain.replace(/<b>|<\/b>/g, ""); // sederhanakan tampilan saat diedit
  document.querySelector(`input[name="correctOption"][value="${q.correctIndex}"]`).checked = true;

  formTitle.textContent = "✏️ Edit Soal";
  btnSubmitForm.textContent = "💾 Simpan Perubahan";
  btnCancelEdit.classList.remove("hidden");
  hideError();

  questionForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleDelete(id) {
  const list = QuestionStore.load();
  const q = list.find((item) => item.id === id);

  const isLastOne = list.length === 1;
  const confirmMsg = isLastOne
    ? `Ini soal terakhir. Menghapusnya akan membuat daftar soal kosong (0 soal) dan siswa belum bisa bermain sampai ada soal baru ditambahkan.\n\nHapus soal ini?\n\n"${q ? q.question : ""}"`
    : `Hapus soal ini?\n\n"${q ? q.question : ""}"`;

  if (!confirm(confirmMsg)) return;

  QuestionStore.remove(id);
  if (editingId === id) resetForm();
  renderQuestionList();
}

/* ---------------------------------------------------------
   BATAL EDIT
   --------------------------------------------------------- */
btnCancelEdit.addEventListener("click", () => {
  resetForm();
});

function resetForm() {
  editingId = null;
  questionForm.reset();
  document.getElementById("radioA").checked = true;
  formTitle.textContent = "➕ Tambah Soal Baru";
  btnSubmitForm.textContent = "➕ Tambah Soal";
  btnCancelEdit.classList.add("hidden");
  hideError();
}

/* ---------------------------------------------------------
   VALIDASI & SUBMIT FORM
   --------------------------------------------------------- */
function showError(msg) {
  formError.textContent = "⚠️ " + msg;
  formError.classList.add("active");
}
function hideError() {
  formError.textContent = "";
  formError.classList.remove("active");
}

questionForm.addEventListener("submit", (e) => {
  e.preventDefault();
  hideError();

  const question = inputQuestion.value.trim();
  const options = [inputOptA.value.trim(), inputOptB.value.trim(), inputOptC.value.trim(), inputOptD.value.trim()];
  const explain = inputExplain.value.trim();
  const correctRadio = document.querySelector('input[name="correctOption"]:checked');

  if (!question) return showError("Pertanyaan tidak boleh kosong.");
  if (options.some((opt) => !opt)) return showError("Semua 4 pilihan jawaban harus diisi.");
  if (!explain) return showError("Penjelasan singkat tidak boleh kosong.");
  if (!correctRadio) return showError("Pilih salah satu jawaban yang benar.");

  const correctIndex = parseInt(correctRadio.value, 10);
  const payload = { question, options, correctIndex, explain };

  if (editingId) {
    QuestionStore.update(editingId, payload);
  } else {
    QuestionStore.add(payload);
  }

  resetForm();
  renderQuestionList();
});

/* ---------------------------------------------------------
   RESET (HAPUS SEMUA SOAL)
   Karena tidak ada soal bawaan, "reset" di sini berarti
   mengosongkan seluruh daftar soal kembali ke 0.
   --------------------------------------------------------- */
btnResetDefault.addEventListener("click", () => {
  const ok = confirm(
    "Hapus SEMUA soal dan mulai dari 0 lagi?\n\nTindakan ini tidak bisa dibatalkan. Semua soal yang sudah dibuat akan hilang."
  );
  if (!ok) return;
  QuestionStore.resetToDefault();
  resetForm();
  renderQuestionList();
});

/* ---------------------------------------------------------
   START
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  renderQuestionList();
});