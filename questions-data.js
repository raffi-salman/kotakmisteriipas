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
   Ini dipakai saat pertama kali dibuka, atau saat guru
   menekan tombol "Kembalikan Soal Bawaan".
   Setiap soal: { id, question, options: [4], correctIndex, explain }
   --------------------------------------------------------- */
const DEFAULT_QUESTIONS = [
  // {
  //   id: "default-1",
  //   question: "Apa fungsi utama akar pada tumbuhan? 🌱",
  //   options: [
  //     "Menyerap air dan zat hara dari tanah",
  //     "Membuat makanan melalui fotosintesis",
  //     "Menarik perhatian serangga",
  //     "Menyimpan udara untuk bernapas"
  //   ],
  //   correctIndex: 0,
  //   explain: "Akar tumbuh ke dalam tanah untuk <b>menyerap air dan zat hara</b>, lalu menyalurkannya ke seluruh bagian tumbuhan."
  // },
  // {
  //   id: "default-2",
  //   question: "Batang tumbuhan berfungsi untuk...  🌳",
  //   options: [
  //     "Menyerap sinar matahari langsung",
  //     "Mengangkut air dan menopang tumbuhan",
  //     "Menghasilkan biji",
  //     "Menyerap oksigen dari tanah"
  //   ],
  //   correctIndex: 1,
  //   explain: "Batang berperan <b>mengangkut air serta zat hara</b> dari akar ke daun, dan juga menopang tubuh tumbuhan agar berdiri tegak."
  // },
  // {
  //   id: "default-3",
  //   question: "Hewan yang berkembang biak dengan bertelur disebut...  🐣",
  //   options: ["Vivipar", "Ovipar", "Ovovivipar", "Herbivor"],
  //   correctIndex: 1,
  //   explain: "Hewan <b>ovipar</b> berkembang biak dengan cara bertelur, contohnya ayam, burung, dan penyu."
  // },
  // {
  //   id: "default-4",
  //   question: "Sumber energi panas terbesar bagi Bumi adalah...  ☀️",
  //   options: ["Api unggun", "Matahari", "Lampu", "Kompor"],
  //   correctIndex: 1,
  //   explain: "<b>Matahari</b> adalah sumber energi panas dan cahaya terbesar yang menyinari Bumi setiap hari."
  // },
  // {
  //   id: "default-5",
  //   question: "Cahaya matahari yang mengenai cermin akan mengalami...  🔦",
  //   options: ["Penyerapan total", "Pemantulan", "Pembekuan", "Penguapan"],
  //   correctIndex: 1,
  //   explain: "Permukaan cermin yang mengilap menyebabkan cahaya mengalami <b>pemantulan</b>."
  // },
  // {
  //   id: "default-6",
  //   question: "Urutan daur air yang benar adalah...  💧",
  //   options: [
  //     "Evaporasi → Kondensasi → Presipitasi",
  //     "Presipitasi → Evaporasi → Kondensasi",
  //     "Kondensasi → Presipitasi → Evaporasi",
  //     "Evaporasi → Presipitasi → Kondensasi"
  //   ],
  //   correctIndex: 0,
  //   explain: "Air menguap (<b>evaporasi</b>), membentuk awan (<b>kondensasi</b>), lalu turun sebagai hujan (<b>presipitasi</b>)."
  // },
  // {
  //   id: "default-7",
  //   question: "Indra yang digunakan untuk mengecap rasa makanan adalah...  👅",
  //   options: ["Mata", "Telinga", "Lidah", "Hidung"],
  //   correctIndex: 2,
  //   explain: "<b>Lidah</b> adalah panca indra pengecap yang dapat merasakan manis, asin, asam, dan pahit."
  // },
  // {
  //   id: "default-8",
  //   question: "Gaya yang menyebabkan buah jatuh ke bawah disebut gaya...  🍎",
  //   options: ["Gaya magnet", "Gaya gravitasi", "Gaya gesek", "Gaya otot"],
  //   correctIndex: 1,
  //   explain: "<b>Gaya gravitasi</b> bumi menarik semua benda ke bawah, itulah sebabnya buah selalu jatuh ke tanah."
  // },
  // {
  //   id: "default-9",
  //   question: "Air yang dimasukkan ke dalam freezer akan berubah menjadi...  🧊",
  //   options: ["Gas", "Padat (es)", "Cair", "Uap"],
  //   correctIndex: 1,
  //   explain: "Suhu yang sangat dingin membuat air membeku dan berubah wujud menjadi <b>benda padat</b>, yaitu es."
  // },
  // {
  //   id: "default-10",
  //   question: "Salah satu cara menjaga lingkungan adalah...  🌍",
  //   options: [
  //     "Membuang sampah ke sungai",
  //     "Menebang pohon sembarangan",
  //     "Memilah dan mendaur ulang sampah",
  //     "Membakar sampah plastik di rumah"
  //   ],
  //   correctIndex: 2,
  //   explain: "<b>Memilah dan mendaur ulang sampah</b> membantu mengurangi pencemaran dan menjaga kelestarian lingkungan."
  // },
  // {
  //   id: "default-11",
  //   question: "Daun pada tumbuhan berperan penting sebagai tempat...  🍃",
  //   options: ["Menyimpan air saja", "Fotosintesis", "Menyerap hara dari tanah", "Berkembang biak"],
  //   correctIndex: 1,
  //   explain: "Daun mengandung klorofil dan menjadi tempat berlangsungnya <b>fotosintesis</b>, yaitu proses pembuatan makanan tumbuhan."
  // },
  // {
  //   id: "default-12",
  //   question: "Benda yang bentuknya selalu mengikuti wadahnya dan dapat mengalir disebut benda...  🥤",
  //   options: ["Padat", "Cair", "Gas", "Kristal"],
  //   correctIndex: 1,
  //   explain: "Benda <b>cair</b> memiliki volume tetap tetapi bentuknya berubah mengikuti wadah yang ditempatinya."
  // },
  // {
  //   id: "default-13",
  //   question: "Telinga adalah panca indra yang berfungsi untuk...  👂",
  //   options: ["Melihat", "Mencium bau", "Mendengar", "Meraba"],
  //   correctIndex: 2,
  //   explain: "<b>Telinga</b> merupakan indra pendengaran yang menangkap gelombang suara di sekitar kita."
  // },
  // {
  //   id: "default-14",
  //   question: "Contoh sumber energi panas selain matahari adalah...  🔥",
  //   options: ["Bulan", "Api", "Bintang jatuh", "Awan"],
  //   correctIndex: 1,
  //   explain: "<b>Api</b>, misalnya dari kompor atau lilin, juga menghasilkan energi panas yang bisa kita rasakan."
  // },
  // {
  //   id: "default-15",
  //   question: "Hewan yang melahirkan anaknya disebut...  🐄",
  //   options: ["Ovipar", "Vivipar", "Herbivor", "Karnivor"],
  //   correctIndex: 1,
  //   explain: "Hewan <b>vivipar</b> berkembang biak dengan cara melahirkan, contohnya sapi, kucing, dan kambing."
  // },
  // {
  //   id: "default-16",
  //   question: "Mata adalah panca indra yang berfungsi untuk...  👁️",
  //   options: ["Mencium bau", "Melihat", "Mendengar suara", "Mengecap rasa"],
  //   correctIndex: 1,
  //   explain: "<b>Mata</b> adalah indra penglihatan yang memungkinkan kita melihat bentuk, warna, dan gerakan benda di sekitar."
  // },
  // {
  //   id: "default-17",
  //   question: "Hidung berfungsi sebagai indra untuk...  👃",
  //   options: ["Meraba permukaan", "Mencium bau", "Melihat warna", "Mendengar bunyi"],
  //   correctIndex: 1,
  //   explain: "<b>Hidung</b> adalah indra penciuman yang peka terhadap berbagai macam aroma dan bau di sekitar kita."
  // },
  // {
  //   id: "default-18",
  //   question: "Gaya gesek yang besar terjadi pada permukaan yang...  🛞",
  //   options: ["Licin", "Kasar", "Basah", "Lembut"],
  //   correctIndex: 1,
  //   explain: "Permukaan yang <b>kasar</b> menghasilkan gaya gesek yang lebih besar dibandingkan permukaan yang licin."
  // }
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
