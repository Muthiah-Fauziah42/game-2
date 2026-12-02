import * as db from "./store.js";
import {
  $,
  esc,
  ar,
  skills,
  btn,
  aud,
  date,
  schoolSkill,
  intro,
  notice,
  app,
} from "./ui.js";
const answerText = (t) => (/[ء-ي]/.test(t) ? ar(t) : "<p>" + esc(t) + "</p>");
const groups = {
  bagian: "Latihan per Bagian",
  bab: "Latihan per Bab",
  semua: "Latihan Keseluruhan Bab",
};
const status = (a) => (db.totals(a).wait ? "Menunggu guru" : "Selesai dinilai");
const score = (a) => db.totals(a).score ?? "—";
const latestFirst = (a, b) =>
  b.submitted.localeCompare(a.submitted) || b.id.localeCompare(a.id);
function table(rows, users, packs) {
  if (!rows.length) return "<p>Belum ada percobaan.</p>";
  return (
    '<div class="result"><table><thead><tr>' +
    [
      "Nama",
      "Kelas",
      "Paket",
      "Benar",
      "Salah",
      "Total",
      "Nilai akhir",
      "Status",
      "Dikirim",
      "",
    ]
      .map((x) => "<th>" + x + "</th>")
      .join("") +
    "</tr></thead><tbody>" +
    rows
      .map((a) => {
        const u = users.find((p) => p.id === a.student),
          s = db.totals(a);
        return (
          "<tr>" +
          [
            u?.name,
            u?.class,
            packs[a.pack].name,
            s.right,
            s.wrong,
            s.n,
            score(a),
            status(a),
            date(a.submitted),
          ]
            .map((x) => "<td>" + esc(x) + "</td>")
            .join("") +
          "<td>" +
          btn("hasil/" + a.id, "Lihat hasil", true) +
          "</td></tr>"
        );
      })
      .join("") +
    "</tbody></table></div>"
  );
}
export async function results(u, packs) {
  const list = (await db.history(u)).sort(latestFirst);
  app().innerHTML =
    intro(
      "Nilai Saya",
      "Buka salah satu percobaan untuk membaca pembahasannya.",
    ) +
    Object.entries(groups)
      .map(
        ([k, v]) =>
          '<section class="panel"><h2>' +
          v +
          "</h2>" +
          table(
            list.filter((a) => packs[a.pack].type === k),
            [u],
            packs,
          ) +
          "</section>",
      )
      .join("");
}
function splitStats(rows, packs) {
  function line(label, pred) {
    let correct = 0,
      wrong = 0,
      wait = 0;
    for (const a of rows)
      packs[a.pack].questions.forEach((q, i) => {
        if (pred(q)) {
          if (a.grades[i] === null) wait++;
          else if (a.grades[i]) correct++;
          else wrong++;
        }
      });
    return (
      "<tr><td>" +
      label +
      "</td><td>" +
      correct +
      "</td><td>" +
      wrong +
      "</td><td>" +
      wait +
      "</td></tr>"
    );
  }
  return (
    '<div class="result"><table><thead><tr><th>Cakupan</th><th>Benar</th><th>Salah</th><th>Menunggu</th></tr></thead><tbody>' +
    Array.from({ length: 6 }, (_, i) =>
      line("Bab " + (i + 1), (q) => q.c === i + 1),
    ).join("") +
    skills
      .slice(0, 4)
      .map((v, i) => line(v, (q) => q.k === i))
      .join("") +
    "</tbody></table></div>"
  );
}
const sel = (id, label, options) =>
  "<label>" +
  label +
  '<select id="' +
  id +
  '">' +
  options
    .map(([v, t]) => '<option value="' + esc(v) + '">' + esc(t) + "</option>")
    .join("") +
  "</select></label>";
let filters = { type: "bagian", c: "1", k: "0", p: "1", cls: "", search: "" };
export async function teacher(u, packs, chs) {
  if (u.role !== "guru") throw Error("Izin guru diperlukan.");
  const [all, userList] = await Promise.all([db.history(u), db.roster()]);
  const students = userList.filter((x) => x.role === "siswa");
  const f = filters;
  function draw() {
    const selected =
      f.type === "bagian"
        ? "b" + f.c + "-s" + (+f.k + 1) + "-p" + f.p
        : f.type === "bab"
          ? "b" + f.c + "-w"
          : "semua";
    const stu = students.filter(
      (p) =>
        (!f.cls || p.class === f.cls) &&
        p.name
          .toLocaleLowerCase("id")
          .includes(f.search.toLocaleLowerCase("id")),
    );
    const rows = all
      .filter((a) => a.pack === selected && stu.some((p) => p.id === a.student))
      .sort(latestFirst);
    const ranked = rows
      .filter((a) => !db.totals(a).wait)
      .sort(
        (a, b) => db.totals(b).right - db.totals(a).right || latestFirst(a, b),
      );
    const newest = stu
        .map((p) => rows.find((a) => a.student === p.id && !db.totals(a).wait))
        .filter(Boolean),
      scores = newest.map((a) => db.totals(a).score);
    const missing = stu.filter((p) => !rows.some((a) => a.student === p.id));
    const wrong = packs[selected].questions
      .map((_, i) => [
        i + 1,
        newest.filter((a) => a.grades[i] === false).length,
      ])
      .sort((a, b) => b[1] - a[1]);
    const sum = scores.reduce((a, b) => a + b, 0);
    const stats = [
      ["Jumlah siswa", stu.length],
      ["Sudah mengerjakan", stu.length - missing.length],
      ["Belum mengerjakan", missing.length],
      ["Total nilai", Math.round(sum * 100) / 100],
      [
        "Rata-rata kelas",
        scores.length ? (sum / scores.length).toFixed(1) : "—",
      ],
      ["Tertinggi", scores.length ? Math.max(...scores) : "—"],
      ["Terendah", scores.length ? Math.min(...scores) : "—"],
    ];
    app().innerHTML =
      intro(
        "Dashboard guru",
        "Pilih paket untuk melihat hasil, membandingkan percobaan, atau memeriksa jawaban lisan.",
      ) +
      '<section class="panel"><div class="row">' +
      Object.entries(groups)
        .map(
          ([k, v]) =>
            '<button data-type="' +
            k +
            '" class="' +
            (k === f.type ? "" : "alt") +
            '">' +
            v +
            "</button>",
        )
        .join("") +
      '</div><div class="filters">' +
      (f.type !== "semua"
        ? sel(
            "ch",
            "Bab",
            chs.map((c) => [c.id, c.title]),
          )
        : "") +
      (f.type === "bagian"
        ? sel(
            "sk",
            "Keterampilan",
            skills.map((s, i) => [i, s]),
          ) +
          sel(
            "pk",
            "Paket",
            [1, 2, 3].map((i) => [i, "Paket " + i]),
          )
        : "") +
      sel("cls", "Kelas", [
        ["", "Semua kelas"],
        ...[...new Set(students.map((p) => p.class))].map((x) => [x, x]),
      ]) +
      '<label>Nama siswa<input id="search" value="' +
      esc(f.search) +
      '" placeholder="Cari siswa"></label></div></section><section class="panel"><h2>' +
      esc(packs[selected].name) +
      '</h2><div class="row">' +
      stats
        .map(
          ([t, v]) => '<div class="stat">' + t + "<br><b>" + v + "</b></div>",
        )
        .join("") +
      "</div><p>Ringkasan nilai memakai percobaan terakhir yang selesai dinilai untuk setiap siswa.</p><p>Nomor paling sering salah: " +
      (wrong[0][1]
        ? wrong
            .filter((x) => x[1] === wrong[0][1])
            .map((x) => x[0])
            .join(", ") +
          " (" +
          wrong[0][1] +
          " siswa per nomor)"
        : "belum ada") +
      '.</p></section><section class="panel"><h2>Selesai dinilai</h2>' +
      table(ranked, stu, packs) +
      '</section><section class="panel"><h2>Menunggu penilaian</h2>' +
      table(
        rows.filter((a) => db.totals(a).wait),
        stu,
        packs,
      ) +
      '</section><section class="panel"><h2>Belum mengerjakan</h2><p>' +
      esc(
        missing.map((p) => p.name + " · " + p.class).join(", ") ||
          "Semua siswa dalam filter sudah mengerjakan.",
      ) +
      "</p></section>" +
      (f.type === "semua"
        ? '<section class="panel"><h2>Perkembangan per bab dan keterampilan</h2><p>Percobaan terbaru per siswa, termasuk yang menunggu pemeriksaan.</p>' +
          splitStats(
            stu
              .map((p) => rows.find((a) => a.student === p.id))
              .filter(Boolean),
            packs,
          ) +
          "</section>"
        : "") +
      (!db.demo
        ? '<details class="panel"><summary>Persetujuan akun guru</summary>' +
          sel(
            "target",
            "Akun yang sudah diverifikasi identitasnya",
            students.map((x) => [
              x.id,
              x.name + " · " + x.class + " · " + x.id,
            ]),
          ) +
          '<button id="promote">Setujui akses guru</button></details>'
        : "");
    document.querySelectorAll("[data-type]").forEach(
      (b) =>
        (b.onclick = () => {
          f.type = b.dataset.type;
          draw();
        }),
    );
    for (const [id, key] of [
      ["ch", "c"],
      ["sk", "k"],
      ["pk", "p"],
      ["cls", "cls"],
    ]) {
      const el = $("#" + id);
      if (el) {
        el.value = f[key];
        el.onchange = () => {
          f[key] = el.value;
          draw();
        };
      }
    }
    $("#search").oninput = (e) => {
      f.search = e.target.value;
      draw();
      $("#search").focus();
      $("#search").setSelectionRange(f.search.length, f.search.length);
    };
    if ($("#promote"))
      $("#promote").onclick = async () => {
        const id = $("#target").value;
        if (id && confirm("Berikan akses semua hasil siswa kepada akun ini?")) {
          try {
            await db.promote(id);
            await teacher(u, packs, chs);
          } catch (e) {
            notice(e.message);
          }
        }
      };
  }
  draw();
}
export async function review(u, id, packs, chs) {
  const a = await db.result(u, id);
  if (!a) throw Error("Hasil ini tidak tersedia untuk akunmu.");
  const p = packs[a.pack],
    s = db.totals(a),
    n = p.questions.length;
  const headline = s.wait
    ? s.n === s.wait
      ? "Bukti pengiriman · Semua rekaman menunggu guru."
      : s.right +
        " benar dari " +
        (s.n - s.wait) +
        " soal yang sudah diperiksa. Ada " +
        s.wait +
        " rekaman menunggu guru."
    : "Nilai akhir " + s.score + " / 100";
  const detail = (q, i) => {
    const g = a.grades[i];
    return (
      '<article class="panel"><span class="eyebrow">Nomor ' +
      (i + 1) +
      " · Bab " +
      q.c +
      " · " +
      skills[q.k] +
      '</span> <span class="pill ' +
      (g === null ? "pending" : g ? "good" : "bad") +
      '">' +
      (g === null ? "Menunggu guru" : g ? "Benar" : "Salah") +
      "</span><h3>" +
      esc(q.prompt) +
      "</h3>" +
      (q.pic
        ? '<img class="pic" alt="Petunjuk gambar" src="' + esc(q.pic) + '">'
        : "") +
      (q.text ? ar(q.text) : "") +
      (q.audio ? aud(q.audio) : "") +
      (q.transcript ? "<b>Transkrip</b>" + ar(q.transcript) : "") +
      "<p><b>Jawaban siswa</b></p>" +
      (q.k === 2
        ? '<button class="alt" data-play="' +
          i +
          '">Dengarkan rekaman siswa</button><audio controls hidden id="play' +
          i +
          '"></audio>'
        : answerText(a.answers[i])) +
      "<p><b>" +
      (q.k === 2 ? "Contoh jawaban yang diterima" : "Jawaban benar") +
      "</b></p>" +
      answerText(q.answers.join(" / ")) +
      "<p>" +
      esc(q.why) +
      "</p><small>Rujukan cetak hlm. " +
      esc(q.ref) +
      ".</small>" +
      (q.rubric ? "<p>" + esc(q.rubric) + "</p>" : "") +
      (a.notes[i] ? "<p><b>Catatan guru</b> " + esc(a.notes[i]) + "</p>" : "") +
      (u.role === "guru" && q.k === 2
        ? '<label>Catatan singkat<input id="note' +
          i +
          '" maxlength="500" value="' +
          esc(a.notes[i] || "") +
          '"></label><div class="row"><button data-grade="' +
          i +
          '" data-val="1">Nilai Benar</button><button class="alt" data-grade="' +
          i +
          '" data-val="0">Nilai Salah</button></div>'
        : "") +
      "</article>"
    );
  };
  const paired = [];
  for (let i = 0; i < n; i += 2)
    paired.push(
      '<section class="pair"><h2>Nomor ' +
        (i + 1) +
        (i + 1 < n ? " dan " + (i + 2) : "") +
        "</h2>" +
        p.questions
          .slice(i, i + 2)
          .map((q, j) => detail(q, i + j))
          .join("") +
        "</section>",
    );
  app().innerHTML =
    btn(u.role === "guru" ? "guru" : "nilai", "← Kembali ke rekap", true) +
    intro(p.name, headline) +
    '<section class="panel"><b>' +
    status(a) +
    " · " +
    date(a.submitted) +
    "</b><p>" +
    (p.c ? "Bab " + p.c : "Enam bab") +
    " · " +
    schoolSkill(p) +
    "</p><p>" +
    n +
    " soal · " +
    s.right +
    " benar · " +
    s.wrong +
    " salah · " +
    s.wait +
    " menunggu</p>" +
    (s.wait && s.right + s.wrong
      ? "<p>Nilai sementara: " +
        ((100 * s.right) / (s.right + s.wrong)).toFixed(1) +
        " / 100 dari nomor yang sudah diperiksa.</p>"
      : "") +
    "</section>" +
    (p.id === "semua"
      ? '<section class="panel"><h2>Rincian perkembangan</h2>' +
        splitStats([a], packs) +
        "</section>"
      : "") +
    "<h2>Pembahasan</h2>" +
    paired.join("");
  document.querySelectorAll("[data-play]").forEach(
    (b) =>
      (b.onclick = async () => {
        try {
          const el = $("#play" + b.dataset.play);
          if (!el.src) {
            const blob = await db.getSound(a.answers[+b.dataset.play]);
            if (!blob) throw Error("Rekaman belum tersedia");
            el.src = URL.createObjectURL(blob);
            window.addEventListener(
              "hashchange",
              () => URL.revokeObjectURL(el.src),
              { once: true },
            );
          }
          el.hidden = false;
          await el.play();
        } catch (e) {
          notice(e.message);
        }
      }),
  );
  document.querySelectorAll("[data-grade]").forEach(
    (b) =>
      (b.onclick = async () => {
        b.disabled = true;
        const i = +b.dataset.grade;
        try {
          await db.grade(u, a, i, b.dataset.val === "1", $("#note" + i).value);
          await review(u, id, packs, chs);
          notice("Nilai dan catatan tersimpan.");
        } catch (e) {
          notice(e.message);
          b.disabled = false;
        }
      }),
  );
}
