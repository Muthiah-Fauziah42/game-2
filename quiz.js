import { read, put, del, saveSound, getSound, submit } from "./store.js";
import { $, ar, esc, skills, pic, aud, notice, valid, app } from "./ui.js";
let active = null;
function persist(s) {
  const data = structuredClone(s.d);
  // Keep the latest keystroke across a reload while IndexedDB commits.
  const snapshot = JSON.stringify(data);
  localStorage.setItem(s.journal, snapshot);
  s.queue = s.queue
    .catch(() => {})
    .then(async () => {
      await put(s.key, data);
      if (localStorage.getItem(s.journal) === snapshot)
        localStorage.removeItem(s.journal);
    });
  return s.queue;
}
function release(s) {
  s.stream?.getTracks().forEach((t) => t.stop());
  s.stream = null;
}
export async function leave() {
  const s = active;
  if (!s) return;
  active = null;
  if (s.rec?.state === "recording") s.rec.stop();
  release(s);
  s.urls.forEach(URL.revokeObjectURL);
  await s.queue;
}
function saved(s) {
  return s.d.answers.map(
    (a, i) => valid(a) && (s.p.questions[i].k !== 3 || /[ء-ي]/.test(a)),
  );
}
function position(s) {
  const flags = saved(s),
    n = flags.filter(Boolean).length,
    i = s.d.pos;
  $("#progress").textContent =
    n + " dari " + flags.length + " soal sudah dijawab.";
  $("#meter").value = n;
  document.querySelectorAll("[data-num]").forEach((b, j) => {
    b.className = j === i ? "now" : flags[j] ? "ok" : "";
    const label =
      "Nomor " +
      (j + 1) +
      " · " +
      (flags[j] ? "Sudah dijawab" : "Belum dijawab");
    b.title = label;
    b.setAttribute("aria-label", label);
    b.textContent = j + 1 + (flags[j] ? " ✓" : "");
    b.setAttribute("aria-current", j === i ? "step" : "false");
  });
}
async function change(s, j) {
  if (s.busy || s.rec?.state === "recording") {
    notice("Tekan Berhenti dan tunggu rekaman tersimpan.");
    return;
  }
  await s.queue;
  s.d.pos = j;
  await persist(s);
  paint(s);
  $("#question").scrollIntoView({ block: "start" });
}
function update(s, val) {
  s.d.answers[s.d.pos] = val;
  return persist(s)
    .then(() => {
      if (s === active) position(s);
    })
    .catch(() =>
      notice(
        "Penyimpanan perangkat gagal. Periksa ruang kosong, lalu coba lagi.",
      ),
    );
}
async function playback(s, path) {
  const blob = await getSound(path);
  if (!blob) throw Error("Rekaman belum tersedia.");
  if (s !== active) return;
  const url = URL.createObjectURL(blob);
  s.urls.push(url);
  $("#mine").src = url;
  $("#mine").hidden = false;
  await $("#mine").play();
}
async function storeRecording(s, blob, i) {
  const ext = blob.type.includes("mp4")
    ? "m4a"
    : blob.type.includes("ogg")
      ? "ogg"
      : "webm";
  const path = [s.u.id, s.d.id, i, crypto.randomUUID() + "." + ext].join("/");
  await saveSound(path, blob);
  s.d.answers[i] = path;
  await persist(s);
  await del(s.key + ":pending:" + i);
  if (active === s) {
    s.pending = null;
    notice("Jawabanmu sudah tersimpan.");
  }
}
function recordControls(s, i) {
  const retry = $("#retrySound"),
    rec = $("#rec"),
    stop = $("#stop"),
    again = $("#again"),
    play = $("#listen");
  const busy = (b) => {
    s.busy = b;
    rec.disabled = again.disabled = b;
    play.disabled = b || !s.d.answers[i];
  };
  async function upload(blob) {
    busy(true);
    try {
      await storeRecording(s, blob, i);
      if (active === s && s.d.pos === i) {
        retry.hidden = true;
        position(s);
      }
    } catch (e) {
      if (active === s) {
        retry.hidden = false;
        notice("Rekaman belum terkirim. Tekan Coba simpan lagi.");
      }
    } finally {
      if (active === s) busy(false);
    }
  }
  async function start() {
    busy(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw Error();
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (active !== s || s.d.pos !== i) {
        st.getTracks().forEach((t) => t.stop());
        return;
      }
      s.stream = st;
      const recdr = new MediaRecorder(st);
      s.rec = recdr;
      const chunks = [];
      recdr.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recdr.onstop = async () => {
        release(s);
        stop.disabled = true;
        const blob = new Blob(chunks, { type: recdr.mimeType || "audio/webm" });
        if (!blob.size || blob.size > 10485760) {
          busy(false);
          notice("Rekam jawaban pendek sekali lagi.");
          return;
        }
        s.pending = blob;
        try {
          await put(s.key + ":pending:" + i, blob);
          await upload(blob);
        } catch {
          busy(false);
          notice(
            "Ruang penyimpanan penuh. Rekam ulang setelah tersedia ruang.",
          );
        }
      };
      recdr.start();
      stop.disabled = false;
      notice("Mikrofon aktif. Ucapkan jawaban, lalu tekan Berhenti.");
    } catch {
      release(s);
      busy(false);
      notice(
        "Izinkan mikrofon di pengaturan browser, lalu tekan Rekam lagi. Gunakan localhost atau HTTPS.",
      );
    }
  }
  rec.onclick = again.onclick = start;
  stop.onclick = () => {
    if (s.rec?.state === "recording") s.rec.stop();
  };
  play.disabled = !s.d.answers[i];
  play.onclick = () =>
    playback(s, s.d.answers[i]).catch((e) => notice(e.message));
  retry.onclick = () => upload(s.pending);
  read(s.key + ":pending:" + i).then((b) => {
    if (b && active === s && s.d.pos === i) {
      s.pending = b;
      retry.hidden = false;
    }
  });
}
function paint(s) {
  const { p, d } = s,
    i = d.pos,
    q = p.questions[i],
    n = p.questions.length;
  s.urls.forEach(URL.revokeObjectURL);
  s.urls = [];
  s.pending = null;
  const content =
    (q.pic ? pic(q.pic, "Petunjuk gambar") : "") +
    (q.text ? ar(q.text) : "") +
    (q.audio
      ? "<b>" +
        (q.k === 2 ? "Dengarkan temanmu" : "Dengarkan audio") +
        "</b>" +
        aud(q.audio)
      : "");
  const tools =
    q.k === 2
      ? '<div class="row"><button class="record" id="rec">Rekam Jawabanku</button><button class="alt" id="stop" disabled>Berhenti</button><button class="alt" id="listen">Dengarkan Jawabanku</button><button class="record" id="again">Rekam Ulang</button></div><audio id="mine" controls hidden></audio><button id="retrySound" hidden>Coba simpan lagi</button>'
      : q.k === 3
        ? '<label>Jawabanmu<textarea class="ar" dir="rtl" lang="ar" id="answer" maxlength="350" autocomplete="off">' +
          esc(d.answers[i]) +
          '</textarea></label><div class="keys" aria-label="Keyboard Arab">' +
          [..."ابتثجحخدذرزسشصضطظعغفقكلمنهويءأإآؤئاةىًٌٍَُِّْٰ", "Spasi", "Hapus"]
            .map(
              (k) =>
                '<button data-key="' +
                k +
                '" aria-label="' +
                esc(k) +
                '">' +
                (k.match(/^[ً-ْٰ]$/) ? "◌" : "") +
                k +
                "</button>",
            )
            .join("") +
          "</div>"
        : '<div class="choices">' +
          q.options
            .map(
              (v, j) =>
                '<button data-opt="' +
                j +
                '" ' +
                (/[ء-ي]/.test(v) ? 'lang="ar" dir="rtl"' : "") +
                ' class="' +
                (d.answers[i] === v ? "selected" : "") +
                '">' +
                esc(v) +
                "</button>",
            )
            .join("") +
          "</div>";
  app().innerHTML =
    "<p>" +
    esc(p.name) +
    '</p><section class="panel" id="question"><span class="eyebrow">Nomor ' +
    (i + 1) +
    " / " +
    n +
    " · " +
    skills[q.k] +
    " · Bab " +
    q.c +
    "</span><h2>" +
    esc(q.prompt) +
    "</h2>" +
    content +
    tools +
    '</section><div class="row"><button class="alt" id="prev" ' +
    (!i ? "disabled" : "") +
    '>Sebelumnya</button><button id="next" ' +
    (i === n - 1 ? "disabled" : "") +
    '>Berikutnya</button><button id="finish">Selesai</button></div><section class="panel"><b id="progress"></b><br><progress id="meter" max="' +
    n +
    '"></progress><p>Abu-abu: Belum dijawab · ✓ Tersimpan · Biru: Sedang dibuka</p><div class="numbers">' +
    p.questions
      .map((_, j) => '<button data-num="' + j + '"></button>')
      .join("") +
    '</div><p id="msg" role="alert"></p></section>';
  position(s);
  document
    .querySelectorAll("[data-num]")
    .forEach((b) => (b.onclick = () => change(s, Number(b.dataset.num))));
  $("#prev").onclick = () => change(s, i - 1);
  $("#next").onclick = () => change(s, i + 1);
  document.querySelectorAll("[data-opt]").forEach(
    (b) =>
      (b.onclick = () => {
        document
          .querySelectorAll("[data-opt]")
          .forEach((x) => x.classList.toggle("selected", x === b));
        update(s, q.options[+b.dataset.opt]);
      }),
  );
  if (q.k === 3) {
    const input = $("#answer");
    input.oninput = () => update(s, input.value);
    document.querySelectorAll("[data-key]").forEach((b) => {
      b.onmousedown = (e) => e.preventDefault();
      b.onclick = () => {
        let a = input.selectionStart,
          z = input.selectionEnd,
          k = b.dataset.key;
        if (k === "Hapus" && a === z) a = Math.max(0, a - 1);
        input.setRangeText(
          k === "Hapus" ? "" : k === "Spasi" ? " " : k,
          a,
          z,
          "end",
        );
        input.focus();
        update(s, input.value);
      };
    });
  }
  if (q.k === 2) recordControls(s, i);
  $("#finish").onclick = async () => {
    if (s.busy) return;
    await s.queue;
    const missing = saved(s).flatMap((v, j) => (v ? [] : [j + 1]));
    if (missing.length) {
      const msg =
        "Nomor " +
        new Intl.ListFormat("id").format(missing.map(String)) +
        " masih kosong. Tekan nomornya untuk melanjutkan.";
      $("#msg").textContent = msg;
      notice(msg);
      return;
    }
    if (!confirm("Kirim semua jawaban sekarang?")) return;
    s.busy = true;
    app().inert = true;
    $("#finish").disabled = true;
    try {
      const id = await submit(s.u, p, d);
      await del(s.key);
      localStorage.removeItem(s.journal);
      location.hash = "hasil/" + id;
    } catch (e) {
      notice(e.message);
      s.busy = false;
      $("#finish").disabled = false;
    } finally {
      app().inert = false;
    }
  };
}
export async function quiz(u, p) {
  const key = "draft:" + u.id + ":" + p.id;
  const journal = [window.SCHOOL.mode, window.SCHOOL.url, key].join("|");
  const d = JSON.parse(localStorage.getItem(journal) || "null") ||
    (await read(key)) || {
      id: crypto.randomUUID(),
      pos: 0,
      answers: p.questions.map(() => ""),
    };
  const s = {
    key,
    journal,
    u,
    p,
    d,
    queue: Promise.resolve(),
    urls: [],
    busy: false,
  };
  active = s;
  await persist(s);
  paint(s);
}
