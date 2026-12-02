import * as db from "./store.js";
import {
  $,
  esc,
  ar,
  skills,
  labels,
  levels,
  btn,
  pic,
  aud,
  notice,
  intro,
  app,
} from "./ui.js";
import { quiz, leave } from "./quiz.js";
import { results, teacher, review } from "./results.js";
let chapters, packs, u;
const colors = [
  "#fee0a7",
  "#d8edcf",
  "#ffd7cd",
  "#cfe8fa",
  "#eeddf6",
  "#dbedbb",
];
const getJSON = async (p) => {
  const r = await fetch("data/" + p + ".json");
  if (!r.ok) throw Error("Materi gagal dibuka.");
  return r.json();
};
function go(path) {
  location.hash = path;
}
function cards() {
  return (
    '<div class="tiles">' +
    chapters
      .map(
        (c, i) =>
          '<a class="tile" style="--t:' +
          colors[i] +
          '" href="#bab/' +
          c.id +
          '"><img alt="" src="' +
          c.words[[1, 2, 7, 0, 1, 1][i]].pic +
          '"><span class="eyebrow">Bab ' +
          c.id +
          "</span><h2>" +
          c.title +
          "</h2>" +
          ar(c.arabic) +
          "</a>",
      )
      .join("") +
    "</div>"
  );
}
function login() {
  app().innerHTML =
    intro(
      "Selamat datang di Kebun Bahasa",
      "Belajar bahasa Arab kelas III MI bersama teman-temanmu.",
    ) +
    (db.demo
      ? '<section class="panel"><h2>Pilih akun Mode Demo</h2><p>Semua nama dan hasil di ruang ini adalah contoh fiktif.</p><div class="row">' +
        db.people
          .map(
            (p) =>
              '<button data-person="' +
              p.id +
              '">' +
              p.name +
              " · " +
              p.class +
              "</button>",
          )
          .join("") +
        "</div></section>"
      : '<form id="login" class="panel form"><h2>Masuk ke sekolah</h2><label>Email<input type="email" name="email" required></label><label>Kata sandi<input type="password" name="password" required></label><button>Masuk</button></form><details class="panel form"><summary>Daftar sebagai siswa</summary><form id="signup"><label>Nama lengkap<input name="name" maxlength="100" required></label><label>Kelas<input name="class" maxlength="40" required></label><label>Email<input type="email" name="email" required></label><label>Kata sandi (minimal 8 karakter)<input type="password" minlength="8" name="password" required></label><button>Daftar</button></form></details>');
  async function enter(id, pw) {
    await db.login(id, pw);
    go("home");
    await render();
  }
  document
    .querySelectorAll("[data-person]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          enter(b.dataset.person).catch((e) => notice(e.message))),
    );
  if ($("#login"))
    $("#login").onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      try {
        await enter(f.get("email"), f.get("password"));
      } catch (e) {
        notice(e.message);
      }
    };
  if ($("#signup"))
    $("#signup").onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      try {
        await db.register(
          f.get("email"),
          f.get("password"),
          f.get("name"),
          f.get("class"),
        );
        notice("Pendaftaran diterima. Periksa email konfirmasi, lalu masuk.");
      } catch (e) {
        notice(e.message);
      }
    };
}
function chapter(c) {
  app().innerHTML =
    intro(
      "Bab " + c.id + " · " + c.title,
      "Setelah belajar, kamu bisa " + c.goal + ".",
    ) +
    '<section class="panel"><h2>Lima bagian belajar</h2><div class="row">' +
    skills
      .map((s, k) =>
        btn("materi/" + c.id + "/" + k, s + " · " + labels[k], true),
      )
      .join("") +
    '</div></section><section class="panel"><h2>Latihan wajib bab</h2><p>30 soal. Kamu boleh langsung mulai atau kembali mempelajari contoh.</p>' +
    btn("soal/b" + c.id + "-w", "Mulai latihan wajib") +
    '</section><h2>Kosakata bergambar</h2><div class="grid">' +
    c.words
      .map(
        (w) =>
          '<div class="vcard">' +
          pic(w.pic, w.idn) +
          ar(w.word) +
          "<b>" +
          w.idn +
          "</b>" +
          aud(w.sound) +
          "</div>",
      )
      .join("") +
    "</div>";
}
const guidance = [
  [
    "Dengarkan kata, lalu cari artinya. Saat mendengar dua kalimat, tunggu sampai kalimat terakhir selesai.",
    "Putar suara tanpa melihat teks.",
    "Buka contoh dan cocokkan bunyinya dengan kata yang dicetak.",
    "Putar kalimatnya. Temukan kembali kata tadi.",
  ],
  [
    "Baca dari kanan ke kiri. Cari kata yang sudah kamu kenal sebelum menerjemahkan seluruh kalimat.",
    "Baca kosakata yang disorot pada kartu.",
    "Baca kalimat perlahan dari kanan.",
    "Cocokkan artinya, lalu baca sekali lagi tanpa terjemahan.",
  ],
  [
    "Kamu menjadi penjawab. Temanmu bertanya dan kamu menjawab sesuai petunjuk.",
    "Dengarkan pertanyaan Teman dan perhatikan artinya.",
    "Dengarkan contoh jawaban Anak. Ulangi dengan suaramu sendiri.",
    "Coba jawab lagi tanpa melihat contoh.",
  ],
  [
    "Susun huruf dari kanan ke kiri. Kamu boleh memakai keyboard layar atau keyboard perangkat. Harakat boleh dikosongkan.",
    "Perhatikan urutan huruf pada kata.",
    "Bandingkan kata itu dengan bentuknya di dalam kalimat.",
    "Tutup contoh, lalu coba ketik kata atau kalimat pendek saat latihan.",
  ],
  [
    "Amati bagian kalimat yang tetap dan bagian yang dapat diganti.",
    "Baca pola bab dan contoh kalimat.",
    "Cocokkan bentuk kata dengan arti yang diberikan.",
    "Bandingkan dengan contoh berikutnya dan pilih bentuk yang sesuai.",
  ],
];
function worked(w, k) {
  const steps = [
    [
      "Dengarkan bunyi " + w.word + ".",
      "Kata yang kamu dengar berarti " + w.idn + ".",
      "Dalam contoh kalimat, pesan lengkapnya adalah “" + w.gloss + "”",
    ],
    [
      "Mulai dari kata " + w.line.split(" ")[0] + " di sebelah kanan.",
      "Temukan bagian " + w.piece + ". Di sini artinya “" + w.function + "”.",
      "Gabungkan maknanya: " + w.gloss,
    ],
    [
      "Teman ingin tahu: " + w.meaning,
      "Informasi yang perlu kamu sampaikan: " + w.gloss,
      "Ucapkan jawaban contoh " + w.line + ". Lalu coba tanpa melihat.",
    ],
    [
      "Kata sasaranmu adalah " + w.word + ".",
      "Mulai dengan huruf " +
        db.norm(w.word)[0] +
        ". Periksa pula huruf terakhirnya: " +
        db.norm(w.word).slice(-1) +
        ".",
      "Kalau diminta menulis kalimat, gunakan contoh lengkap " + w.line + ".",
    ],
    [
      "Cari bagian " + w.piece + " di kalimat.",
      "Artikan bagian itu sebagai “" + w.function + "”.",
      "Baca kembali kalimatnya: " + w.gloss,
    ],
  ];
  return (
    '<ol class="step">' +
    steps[k].map((t) => "<li>" + esc(t) + "</li>").join("") +
    "</ol>"
  );
}
function lesson(c, k) {
  const g = guidance[k];
  app().innerHTML =
    btn("bab/" + c.id, "← Bab " + c.id, true) +
    intro(skills[k] + " · " + labels[k], g[0]) +
    '<section class="panel"><h2>Belajar langkah demi langkah</h2><ol class="step">' +
    g
      .slice(1)
      .map((t) => "<li>" + t + "</li>")
      .join("") +
    "</ol><p>" +
    c.rule +
    "</p>" +
    (k === 2
      ? '<p>Pertanyaan latihan lain: <span lang="ar">مَا الْكَلِمَةُ؟</span> (Apa katanya?) dan <span lang="ar">مَاذَا تَقُولُ؟</span> (Apa yang kamu katakan?).</p>'
      : "") +
    "</section><h2>Contoh bersama</h2>" +
    c.words
      .map(
        (w, i) =>
          '<details class="panel" ' +
          (!i ? "open" : "") +
          "><summary>" +
          esc(w.idn) +
          "</summary>" +
          pic(w.pic, w.idn) +
          ar(w.word) +
          aud(w.sound) +
          (k === 2
            ? "<h3>Teman bertanya</h3>" +
              ar(w.question) +
              w.meaning +
              aud(w.ask) +
              "<h3>Anak menjawab</h3>"
            : "<h3>Dalam kalimat</h3>") +
          ar(w.line) +
          "<p>" +
          w.gloss +
          "</p><b>Dengarkan Contoh</b>" +
          aud(w.voice) +
          worked(w, k) +
          (k === 4
            ? '<p><span lang="ar">' +
              w.piece +
              "</span> berarti " +
              w.function +
              ".</p>"
            : "") +
          (k <= 1
            ? "<h3>Cerita pendek</h3>" +
              ar(w.scene) +
              aud(w.sceneAudio) +
              "<p>" +
              w.translation +
              "</p>"
            : "") +
          (k === 3
            ? '<p>Urutan huruf: <span lang="ar" dir="rtl">' +
              [...db.norm(w.word)].join(" · ") +
              "</span></p>"
            : "") +
          "</details>",
      )
      .join("") +
    '<section class="panel"><h2>Mulai Latihan</h2><p>Pilih satu paket untuk berlatih.</p><div class="row">' +
    levels
      .map((l, i) =>
        btn(
          "soal/b" + c.id + "-s" + (k + 1) + "-p" + (i + 1),
          "Paket " +
            (i + 1) +
            " · " +
            l +
            " (" +
            packs["b" + c.id + "-s" + (k + 1) + "-p" + (i + 1)].questions
              .length +
            " soal)",
        ),
      )
      .join("") +
    "</div></section><small>Rujukan cetak hlm. " +
    c.refs +
    ".</small>";
}
let version = 0;
async function render() {
  const seq = ++version;
  await leave();
  const path = location.hash.slice(1).split("/");
  u = await db.me();
  if (seq !== version) return;
  $("#mode").textContent = db.demo ? "Mode Demo" : "Sekolah";
  $("#who").textContent = u ? u.name + " · " + u.class : "";
  $("#nav").innerHTML = !u
    ? ""
    : (u.role === "guru"
        ? [
            ["guru", "Dashboard guru"],
            ["profil", "Profil"],
          ]
        : [
            ["home", "Beranda"],
            ["bab", "Belajar per Bab"],
            ["semua", "Latihan Keseluruhan"],
            ["nilai", "Nilai Saya"],
            ["profil", "Profil"],
          ]
      )
        .map(([id, t]) => '<a href="#' + id + '">' + t + "</a>")
        .join("") + '<a href="#keluar">Keluar</a>';
  if (!u) {
    login();
    return;
  }
  if (path[0] === "keluar") {
    try {
      await db.logout();
    } catch {
      notice("Sesi perangkat telah ditutup.");
    }
    location.hash = "masuk";
    return;
  }
  const [page, a, b] = path;
  const c = chapters[Number(a) - 1];
  if (page === "profil")
    app().innerHTML =
      intro("Profil", u.name + " · " + u.class) +
      '<section class="panel">Peran akun: ' +
      esc(u.role) +
      "</section>";
  else if (page === "hasil") await review(u, a, packs, chapters);
  else if (u.role === "guru") await teacher(u, packs, chapters);
  else if (page === "nilai") await results(u, packs);
  else if (page === "bab" && c) chapter(c);
  else if (page === "materi" && c && skills[Number(b)]) lesson(c, Number(b));
  else if (page === "soal" && packs[a]) await quiz(u, packs[a], chapters);
  else if (page === "semua")
    app().innerHTML =
      intro(
        "Latihan keseluruhan bab",
        "50 soal dari enam bab. Dengarkan, baca, rekam, dan tulis jawabanmu.",
      ) +
      '<section class="panel"><p>Bab 1 dan 2 masing-masing 9 soal. Bab 3–6 masing-masing 8 soal. Kamu dapat melanjutkan setelah beristirahat.</p>' +
      btn("soal/semua", "Mulai Latihan") +
      "</section>";
  else
    app().innerHTML =
      intro(
        page === "bab"
          ? "Belajar per bab"
          : "Halo, " + u.name.split(" ")[0] + "!",
        page === "bab"
          ? "Pilih tema yang ingin kamu pelajari."
          : "Hari ini mau belajar apa? Pilih gambar, dengarkan contohnya, lalu coba sendiri.",
      ) + cards();
  window.scrollTo(0, 0);
}
function fail(e) {
  app().innerHTML =
    '<section class="panel"><h2>Halaman belum terbuka</h2><p>' +
    esc(e.message) +
    '</p><button id="retry">Coba kembali</button></section>';
  $("#retry").onclick = () => render().catch(fail);
}
try {
  [chapters, packs] = await Promise.all([getJSON("materi"), getJSON("paket")]);
  await db.seed(packs, chapters);
  window.addEventListener("hashchange", () => render().catch(fail));
  await render();
} catch (e) {
  fail(e);
}
