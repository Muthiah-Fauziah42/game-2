export const $ = (s) => document.querySelector(s);
export const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const ar = (s) =>
  '<div class="ar" lang="ar" dir="rtl">' + esc(s) + "</div>";
export const skills = ["Istima’", "Qira’ah", "Kalam", "Kitabah", "Qawaid"];
export const labels = [
  "Menyimak",
  "Membaca",
  "Berbicara",
  "Menulis",
  "Pola bahasa",
];
export const levels = ["Pengenalan", "Pemahaman", "Penggunaan"];
export const btn = (url, title, alt = false) =>
  '<a class="btn ' +
  (alt ? "alt" : "") +
  '" href="#' +
  url +
  '">' +
  esc(title) +
  "</a>";
export const pic = (src, alt) =>
  '<img class="pic" src="' + esc(src) + '" alt="' + esc(alt) + '">';
export const aud = (src) =>
  '<audio controls preload="none" aria-label="Dengarkan audio bahasa Arab" src="' +
  esc(src.replace(/^audio\//, window.SCHOOL.audioBase)) +
  '"></audio>';
export const valid = (v) => typeof v === "string" && !!v.trim();
export function date(s) {
  const zone = window.SCHOOL.timeZone || "Asia/Jakarta",
    d = new Date(s);
  const opts = { timeZone: zone };
  const time = d.toLocaleTimeString("id-ID", {
    ...opts,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return (
    time +
    " " +
    ({
      "Asia/Jakarta": "WIB",
      "Asia/Pontianak": "WIB",
      "Asia/Makassar": "WITA",
      "Asia/Jayapura": "WIT",
    }[zone] || zone) +
    " · " +
    d.toLocaleDateString("en-GB", opts)
  );
}
let timer;
export function notice(s) {
  clearTimeout(timer);
  $("#notice").textContent = s;
  timer = setTimeout(() => ($("#notice").textContent = ""), 6500);
}
export function schoolSkill(p) {
  return p.k >= 0 ? skills[p.k] : "Istima’, Qira’ah, Kalam, Kitabah";
}
export function intro(title, body) {
  return (
    '<section class="hero"><h1>' +
    esc(title) +
    "</h1><p>" +
    esc(body) +
    "</p></section>"
  );
}
export const app = () => $("#app");
