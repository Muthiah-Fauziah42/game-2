import { people, examples } from "./data/demo.js";
const cfg = window.SCHOOL;
export const demo = cfg.mode === "demo";
const scope = demo ? "mi-demo-v1" : "mi-school-" + cfg.url;
const open = new Promise((resolve, reject) => {
  const r = indexedDB.open(scope, 1);
  r.onupgradeneeded = () => r.result.createObjectStore("data");
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});
async function entry(mode, op) {
  const db = await open;
  return new Promise((ok, no) => {
    const tx = db.transaction("data", mode),
      req = op(tx.objectStore("data"));
    tx.oncomplete = () => ok(req.result);
    tx.onabort = tx.onerror = () => no(tx.error || Error("Penyimpanan gagal"));
  });
}
export const read = (k) => entry("readonly", (s) => s.get(k));
export const put = (k, v) => entry("readwrite", (s) => s.put(v, k));
export const del = (k) => entry("readwrite", (s) => s.delete(k));
const all = () =>
  entry("readonly", (s) => s.getAll(IDBKeyRange.bound("r:", "r;")));
export { people };
const sessionKey = scope + "-login";
let session = JSON.parse(sessionStorage.getItem(sessionKey) || "null"),
  refreshing = null;
function sessionSet(v) {
  session = v;
  if (v) sessionStorage.setItem(sessionKey, JSON.stringify(v));
  else sessionStorage.removeItem(sessionKey);
}
export async function logout() {
  try {
    if (!demo && session) await request("/auth/v1/logout?scope=local", "POST");
  } finally {
    sessionSet(null);
  }
}
async function request(path, method = "GET", body = null, auth = true) {
  if (!cfg.url || !cfg.publishableKey)
    throw Error("Isi konfigurasi sekolah terlebih dahulu.");
  if (
    auth &&
    session?.refresh_token &&
    Date.now() / 1000 > session.expires_at - 60
  ) {
    refreshing ??= request(
      "/auth/v1/token?grant_type=refresh_token",
      "POST",
      { refresh_token: session.refresh_token },
      false,
    )
      .then(sessionSet)
      .finally(() => (refreshing = null));
    await refreshing;
  }
  const h = { apikey: cfg.publishableKey };
  if (auth && session?.access_token)
    h.Authorization = "Bearer " + session.access_token;
  const blob = body instanceof Blob;
  if (body !== null)
    h["Content-Type"] = blob ? body.type.split(";")[0] : "application/json";
  const r = await fetch(cfg.url.replace(/\/$/, "") + path, {
    method,
    headers: h,
    body: body === null ? undefined : blob ? body : JSON.stringify(body),
  });
  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    throw Error(
      e.message ||
        e.msg ||
        e.error_description ||
        "Permintaan gagal. Coba lagi.",
    );
  }
  if (path.startsWith("/storage/v1/object/authenticated/")) return r.blob();
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
export async function login(id, password) {
  if (demo) {
    if (!people.some((x) => x.id === id)) throw Error("Pilih akun demo");
    sessionSet({ id });
    return;
  }
  sessionSet(
    await request(
      "/auth/v1/token?grant_type=password",
      "POST",
      { email: id, password },
      false,
    ),
  );
}
export async function register(email, password, name, cls) {
  await request(
    "/auth/v1/signup",
    "POST",
    { email, password, data: { name, class: cls } },
    false,
  );
}
async function rows(table, filter = "") {
  let out = [];
  for (let off = 0; ; off += 500) {
    const r = await request(
      "/rest/v1/" +
        table +
        "?select=*" +
        filter +
        "&order=id&limit=500&offset=" +
        off,
    );
    out.push(...r);
    if (r.length < 500) return out;
  }
}
export async function me() {
  if (!session) return null;
  if (demo) return people.find((x) => x.id === session.id);
  return (await rows("profiles", "&id=eq." + session.user.id))[0];
}
export const roster = () => (demo ? Promise.resolve(people) : rows("profiles"));
export async function history(u) {
  return demo
    ? (await all()).filter(
        (x) => x?.submitted && (u.role === "guru" || x.student === u.id),
      )
    : rows("attempts", u.role === "guru" ? "" : "&student=eq." + u.id);
}
export async function result(u, id) {
  if (demo) {
    const a = await read("r:" + id);
    return a && (u.role === "guru" || a.student === u.id) ? a : null;
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return (await rows("attempts", "&id=eq." + id))[0];
}
export const norm = (t) =>
  t
    .normalize("NFC")
    .replace(/[\u064b-\u065f\u0670ـ]/g, "")
    .trim()
    .replace(/\s+/g, " ");
export function compute(p, answers) {
  return p.questions.map((q, i) =>
    q.k === 2
      ? null
      : q.answers.some((a) =>
          q.k === 3 ? norm(a) === norm(answers[i]) : a === answers[i],
        ),
  );
}
export function totals(a) {
  const right = a.grades.filter((x) => x === true).length,
    wrong = a.grades.filter((x) => x === false).length,
    n = a.grades.length,
    wait = n - right - wrong;
  return {
    right,
    wrong,
    n,
    wait,
    score: wait ? null : Math.round((right / n) * 10000) / 100,
  };
}
export async function submit(u, p, d) {
  if (!demo)
    return request("/rest/v1/rpc/submit_mi", "POST", {
      aid: d.id,
      pid: p.id,
      vals: d.answers,
    });
  if (!(await read("r:" + d.id))) {
    const r = await fetch("/demo-time", { cache: "no-store" });
    if (!r.ok) throw Error("Jalankan demo.py agar waktu kirim tersedia.");
    const { time } = await r.json();
    await put("r:" + d.id, {
      id: d.id,
      student: u.id,
      pack: p.id,
      answers: d.answers,
      grades: compute(p, d.answers),
      notes: {},
      submitted: time,
    });
  }
  return d.id;
}
export async function grade(u, a, i, correct, note) {
  if (u.role !== "guru") throw Error("Izin guru diperlukan.");
  if (!demo)
    return request("/rest/v1/rpc/grade_mi", "POST", {
      aid: a.id,
      idx: i,
      correct,
      note,
    });
  const fresh = await read("r:" + a.id);
  fresh.grades[i] = correct;
  fresh.notes[i] = note;
  await put("r:" + a.id, fresh);
}
export async function promote(id) {
  await request("/rest/v1/rpc/approve_teacher", "POST", { target: id });
}
export async function saveSound(path, blob) {
  if (demo) return put("sound:" + path, blob);
  return request("/storage/v1/object/kalam/" + path, "POST", blob);
}
export async function getSound(path) {
  if (demo) {
    if (path.startsWith("sample:")) return (await fetch(path.slice(7))).blob();
    return read("sound:" + path);
  }
  return request("/storage/v1/object/authenticated/kalam/" + path);
}
export async function seed(packs, chs) {
  if (!demo || (await read("seed"))) return;
  for (const [num, person, pid, day] of examples) {
    const p = packs[pid],
      answers = p.questions.map((q, i) =>
        q.k === 2
          ? "sample:" + chs[q.c - 1].words[q.v].voice
          : q.options && i % (num + 2) === 1
            ? q.options.find((x) => x !== q.answers[0])
            : q.answers[0],
      );
    const id = "contoh-" + num;
    await put("r:" + id, {
      id,
      student: person,
      pack: pid,
      submitted: "2026-01-0" + day + "T01:00:00Z",
      answers,
      grades: compute(p, answers),
      notes: {},
    });
  }
  await put("seed", true);
}
