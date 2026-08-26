/* =========================================================
   KOTAK MISTERI IPAS — DATA SOAL & PENYIMPANAN
   File ini dipakai bersama oleh index.html (game) dan
   admin.html (halaman guru). Soal disimpan di localStorage
   browser, jadi soal yang ditambah/diubah guru akan otomatis
   dipakai oleh game tanpa perlu mengubah kode apa pun.
   ========================================================= */

const QSTORE_KEY = "kotakMisteriIPAS_soal_v1";

/* ---------------------------------------------------------
   SOAL BAWAAN (default)
   Sengaja dikosongkan — guru mengisi semua soal sendiri dari
   nol lewat Halaman Guru (admin.html). Array ini tetap ada
   sebagai jaring pengaman kalau suatu saat ingin diisi lagi.
   Setiap soal: { id, question, options: [4], correctIndex, explain }
   --------------------------------------------------------- */
const DEFAULT_QUESTIONS = [
  // Sengaja dikosongkan: guru mengisi soal sendiri dari nol
  // lewat Halaman Guru (admin.html). Tidak ada soal contoh bawaan.
];

/* ---------------------------------------------------------
   QuestionStore — API sederhana untuk baca/tulis soal
   --------------------------------------------------------- */
const QuestionStore = {

  /** Ambil semua soal yang tersimpan. Jika belum ada data
   *  tersimpan, isi otomatis dengan DEFAULT_QUESTIONS. */
  load() {
    try {
      const raw = localStorage.getItem(QSTORE_KEY);
      if (!raw) {
        this.save(DEFAULT_QUESTIONS);
        return [...DEFAULT_QUESTIONS];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        this.save(DEFAULT_QUESTIONS);
        return [...DEFAULT_QUESTIONS];
      }
      return parsed;
    } catch (e) {
      // localStorage tidak tersedia (mis. mode privat) -> pakai default di memori
      return [...DEFAULT_QUESTIONS];
    }
  },

  /** Simpan seluruh daftar soal. */
  save(list) {
    try {
      localStorage.setItem(QSTORE_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  },

  /** Tambah satu soal baru. Mengembalikan soal yang baru dibuat. */
  add(question) {
    const list = this.load();
    const newQuestion = {
      id: "custom-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      ...question
    };
    list.push(newQuestion);
    this.save(list);
    return newQuestion;
  },

  /** Ubah soal berdasarkan id. */
  update(id, updatedFields) {
    const list = this.load();
    const idx = list.findIndex((q) => q.id === id);
    if (idx === -1) return false;
    list[idx] = { ...list[idx], ...updatedFields, id };
    this.save(list);
    return true;
  },

  /** Hapus soal berdasarkan id. */
  remove(id) {
    const list = this.load().filter((q) => q.id !== id);
    this.save(list);
    return list;
  },

  /** Kembalikan seluruh daftar soal ke keadaan bawaan. */
  resetToDefault() {
    this.save(DEFAULT_QUESTIONS);
    return [...DEFAULT_QUESTIONS];
  },

  /** Cek apakah sebuah soal termasuk soal bawaan (bukan buatan guru). */
  isDefault(id) {
    return typeof id === "string" && id.startsWith("default-");
  }
};