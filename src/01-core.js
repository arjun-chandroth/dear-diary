const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const td = (d = new Date()) => d.toLocaleDateString("en-CA"),
  uid8 = () => Math.random().toString(36).slice(2, 10);
const addDays = (s, n) => {
  const d = new Date(s + "T12:00");
  d.setDate(d.getDate() + n);
  return td(d);
};
const DEF = {
  name: "Appu",
  a: "#f7b6cf",
  bg: "#fff8f0",
  pin: "",
  cards: { tasks: 1, habits: 1, goals: 1, dump: 1, ach: 1 },
  journals: ["Daily Life", "Gratitude", "Brain Dump", "Random Thoughts"],
  items: [],
  habits: [],
  sections: [],
  ts: 0,
};
let S = JSON.parse(JSON.stringify(DEF)),
  V = "home",
  sub = null,
  q = "",
  edit = null,
  showArch = 0,
  locked = false,
  status = "",
  cy = new Date().getFullYear(),
  cm = new Date().getMonth(),
  cd = td(),
  fTask = "all";
const merge = (d) => Object.assign(JSON.parse(JSON.stringify(DEF)), d || {});
try {
  const l = JSON.parse(localStorage.getItem("dd") || "null");
  if (l) S = merge(l);
} catch (e) {}
let db = null,
  uid = null,
  timer;
function save() {
  S.ts = Date.now();
  try {
    localStorage.setItem("dd", JSON.stringify(S));
  } catch (e) {}
  status = "saving…";
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      if (db && uid) {
        await db
          .doc("data/users/" + uid + "/state")
          .set(JSON.parse(JSON.stringify(S)));
        status = "saved ✓";
      } else status = "saved on this device";
    } catch (e) {
      status = "saved on this device only";
    }
    const s = $("#st");
    if (s) s.textContent = status;
  }, 700);
}
async function init() {
  try {
    if (!window.claude) return;
    const u = await claude.use("user");
    db = await claude.use("db");
    if (u && db) {
      uid = await u.id();
      const sn = await db.doc("data/users/" + uid + "/state").get();
      if (sn.exists) {
        const d = sn.data();
        if ((d.ts || 0) > S.ts) {
          S = merge(d);
          try {
            localStorage.setItem("dd", JSON.stringify(S));
          } catch (e) {}
          render();
        }
      }
    }
  } catch (e) {}
}
const hash = (s) => {
  let h = 5381;
  for (const c of s) h = (h * 33) ^ c.charCodeAt(0);
  return String(h >>> 0);
};
const lighten = () => {
  document.documentElement.style.setProperty("--a", S.a);
  if (!matchMedia("(prefers-color-scheme:dark)").matches)
    document.documentElement.style.setProperty("--bg", S.bg);
};
const items = (t) => S.items.filter((i) => i.t === t && !i.arch);
const add = (o) => {
  S.items.push(
    Object.assign({ id: uid8(), created: Date.now(), date: td() }, o),
  );
  save();
};
const find = (id) => S.items.find((i) => i.id === id);
const val = (id) => {
  const e = document.getElementById(id);
  return e ? e.value.trim() : "";
};
function streak(h) {
  let d = td(),
    n = 0;
  if (!h.log[d]) d = addDays(d, -1);
  while (h.log[d]) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}
function pct(h) {
  let n = 0;
  for (let i = 0; i < 30; i++) if (h.log[addDays(td(), -i)]) n++;
  return Math.round((n / 30) * 100);
}
const taskRow = (t) =>
  `<div class="item ${t.done ? "done" : ""}"><input type="checkbox" ${t.done ? "checked" : ""} data-a="tdone" data-i="${t.id}"><span class="fi ${t.done ? "bl" : ""}">${t.done ? "🌸" : "🌱"}</span><div style="flex:1"><span class="tx">${esc(t.title)}</span>${t.due ? `<span class="tag">📅 ${t.due}</span>` : ""}${t.pr && t.pr != "medium" ? `<span class="tag">${t.pr}</span>` : ""}${t.cat ? `<span class="tag">${esc(t.cat)}</span>` : ""}${t.rep && t.rep != "none" ? `<span class="tag">↻ ${t.rep}</span>` : ""}</div><button class="btn x" title="Move to tomorrow" data-a="tmove" data-i="${t.id}">→</button><button class="btn x" data-a="tedit" data-i="${t.id}">✎</button><button class="btn x" data-a="del" data-i="${t.id}">🗑</button></div>`;
