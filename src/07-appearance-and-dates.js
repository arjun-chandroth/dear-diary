let hv = false,
  tdD = td(),
  tdTab = "day",
  scTab = "habits",
  hlD = td(),
  affI = null,
  bqW = null,
  lkScope = "g";
const WMSG =
  "For little Appu ♡\nWho deserved all the love in the world and dreamed limitlessly, with all her heart. 🌷\nA little reminder that you deserve kindness, happiness and beautiful things.";
const FONTS = [
  "Quicksand",
  "Nunito",
  "Poppins",
  "Playfair Display",
  "Cormorant Garamond",
  "Caveat",
  "Dancing Script",
  "Sacramento",
  "Patrick Hand",
  "Fredoka",
  "Baloo 2",
  "Comfortaa",
  "Pacifico",
  "Kalam",
  "Lobster",
  "Indie Flower",
  "Shadows Into Light",
  "Amatic SC",
  "Satisfy",
  "Great Vibes",
  "Courgette",
  "Handlee",
];
const PAL = {
  home: ["#f7b6cf", "#fff8f0"],
  tasks: ["#a6e3c9", "#f1fbf6"],
  selfcare: ["#cbb8ff", "#f7f3ff"],
  calendar: ["#a8d4ff", "#f1f8ff"],
  ach: ["#ffd77a", "#fffaeb"],
  acad: ["#ffb88a", "#fff6ef"],
  content: ["#f7a6d9", "#fff2fa"],
  health: ["#9fe0b4", "#f2fcf5"],
  cycle: ["#ff9ec0", "#fff1f6"],
  notes: ["#ffe48a", "#fffbe8"],
  insights: ["#b9a6f5", "#f6f2ff"],
  search: ["#9bd7e8", "#f0fafd"],
  space: ["#d3b6ff", "#f8f3ff"],
  journal: ["#f7b6cf", "#fff6f9"],
  money: ["#bfe3a0", "#f6fbef"],
  settings: ["#f7b6cf", "#fff8f0"],
};
const hashN = (s) => {
  let h = 0;
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return h;
};
const lookOf = () =>
  Object.assign({}, (S.look || {}).g, ((S.look || {}).p || {})[V]);
function applyLook() {
  const L = lookOf(),
    r = document.documentElement.style,
    p = PAL[V] || PAL.home,
    dark = matchMedia("(prefers-color-scheme:dark)").matches;
  r.setProperty("--a", L.a || p[0]);
  r.setProperty("--b2", p[2] || "#ffe3b8");
  document.body.dataset.p = V;
  if (!dark) r.setProperty("--bg", L.bg || p[1]);
  const set = (k, v, f) =>
    v !== undefined && v !== ""
      ? r.setProperty(k, f ? f(v) : v)
      : r.removeProperty(k);
  set("--font", L.font, (v) => `'${v}'`);
  set("--hfont", L.hfont, (v) => `'${v}'`);
  set("--fs", L.size, (v) => v + "px");
  set("--fw", L.weight);
  set("--ls", L.ls, (v) => v + "px");
  set("--lh", L.lh);
  set("--ink", L.color);
  set("--rad", L.rad, (v) => v + "px");
  set("--bw", L.bw, (v) => v + "px");
  set("--bs", L.bs);
  set("--bc", L.bc);
  set("--gap", L.gap, (v) => v + "px");
}
const weekFlowers = (ws) =>
  rng(ws, addDays(ws, 6)).reduce(
    (s, d) => s + items("task").filter((x) => x.done && x.doneOn === d).length,
    0,
  );
const bqLabel = (ws) => {
  const n = weekFlowers(ws),
    cur = ws === wkStart();
  return (
    (n ? n + " flower" + (n > 1 ? "s" : "") : "No flowers yet") +
    " · week of " +
    ws +
    (cur ? " (this week)" : "") +
    (cur && new Date().getDay() == 0 && n ? " · ready! 💐" : "")
  );
};
const prevWeeks = () =>
  [...Array(8)]
    .map((_, i) => addDays(wkStart(), -7 * (i + 1)))
    .filter((w) => weekFlowers(w) > 0)
    .slice(0, 6);
const bloomAt = (x, y, k, s) => {
  const c = ["#ff9ec7", "#c9a8ff", "#ffb98a", "#9ad0ff", "#ffd54a"][k % 5],
    T = `<g transform="translate(${x} ${y}) scale(${s})">`;
  switch (k % 4) {
    case 0:
      return (
        T +
        [0, 45, 90, 135, 180, 225, 270, 315]
          .map(
            (a) =>
              `<ellipse cy="-6" rx="2.2" ry="5" fill="#fff" stroke="#ead6e6" stroke-width=".4" transform="rotate(${a})"/>`,
          )
          .join("") +
        '<circle r="2.6" fill="#ffd34d"/></g>'
      );
    case 1:
      return (
        T +
        `<path d="M-5 0Q-6 -9 -2 -11L0 -6L2 -11Q6 -9 5 0Q0 4 -5 0z" fill="${c}"/></g>`
      );
    case 2:
      return (
        T +
        [0, 72, 144, 216, 288]
          .map(
            (a) =>
              `<circle cy="-5" r="3.6" fill="${c}" transform="rotate(${a})"/>`,
          )
          .join("") +
        '<circle r="2.4" fill="#ffd34d"/></g>'
      );
    default:
      return (
        T +
        [...Array(10)]
          .map(
            (_, a) =>
              `<ellipse cy="-7" rx="2.4" ry="5" fill="#ffc933" transform="rotate(${a * 36})"/>`,
          )
          .join("") +
        '<circle r="4" fill="#7a4a21"/></g>'
      );
  }
};
const bqSVG = (ws, px) => {
  const n = Math.min(weekFlowers(ws), 24),
    sd = hashN(ws),
    pts = [...Array(n)].map((_, i) => {
      const r = 10.5 * Math.sqrt(i + 0.5),
        a = i * 2.4 + (sd % 7) * 0.4;
      return [150 + r * Math.cos(a) * 1.2, 64 + r * Math.sin(a) * 0.85];
    }),
    wc = ["#f9bde4", "#cdbcff", "#bfe9d6", "#ffe0b5"][sd % 4];
  return `<svg viewBox="0 0 300 180" width="${px}" role="img" aria-label="flower bouquet for the week of ${ws}">${pts.map(([x, y]) => `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${(150 + (x - 150) * 0.4).toFixed(1)} 112 150 132" stroke="#4fae6f" stroke-width="2" fill="none"/>`).join("")}<path d="M106 112L194 112L162 172L138 172z" fill="${wc}" stroke="#e87aa5" stroke-width="2"/><path d="M106 112L194 112L150 130z" fill="#fff" opacity=".6"/><ellipse cx="140" cy="134" rx="9" ry="5" fill="#e87aa5"/><ellipse cx="160" cy="134" rx="9" ry="5" fill="#e87aa5"/><circle cx="150" cy="134" r="3.5" fill="#c94f82"/>${pts.map(([x, y], i) => bloomAt(x.toFixed(1), y.toFixed(1), i + sd, 0.9)).join("")}</svg>`;
};
const dayCount = (d) =>
  S.items.filter(
    (i) =>
      !i.arch &&
      (i.t == "task" ? i.due === d : i.date === d) &&
      ["task", "event", "journal", "ach", "note", "appt", "idea"].includes(i.t),
  ).length + S.dates.filter((x) => dmatch(x, d)).length;
const dayInfo = (d) => {
  ens();
  const its = S.items.filter((i) => !i.arch),
    tk = its.filter((i) => i.t == "task" && i.due === d),
    ev = its.filter((i) => (i.t == "event" || i.t == "appt") && i.date === d),
    dt = S.dates.filter((x) => dmatch(x, d)),
    dy = its.filter(
      (i) => i.t == "journal" && i.date === d && i.j !== "Gratitude",
    ),
    gr = its.filter(
      (i) => i.t == "journal" && i.date === d && i.j === "Gratitude",
    ),
    nt = its.filter((i) => i.t == "note" && i.date === d),
    ac = its.filter((i) => i.t == "ach" && i.date === d),
    hs = S.habits.filter((h) => !h.arch && h.log[d]),
    gl = its.filter(
      (i) => i.t == "goal" && !i.done && i.date <= d && (!i.due || i.due >= d),
    ),
    hl = (S.hl2 || {})[d],
    sec = (h, b) =>
      b
        ? `<div class="muted" style="margin-top:6px"><b>${h}</b></div>${b}`
        : "";
  return (
    `<div class="card" style="box-shadow:none;background:var(--bg);margin:10px 0 0"><h3>${d}</h3>` +
    sec(
      "☑ To-do",
      tk
        .map(
          (x) =>
            `<div class="item ${x.done ? "done" : ""}"><input type="checkbox" ${x.done ? "checked" : ""} data-a="tdone" data-i="${x.id}"><span class="tx" style="flex:1">${esc(x.title)}</span></div>`,
        )
        .join(""),
    ) +
    `<div class="row"><input id="dt_task" placeholder="Add a task for this day" style="flex:1;min-width:0"><button class="btn s" data-a="dtask">+</button></div>` +
    sec(
      "📌 Plans & appointments",
      ev.map((x) => `<div>${esc(x.title)}</div>`).join(""),
    ) +
    `<div class="row"><input id="dt_ev" placeholder="Add a plan or appointment" style="flex:1;min-width:0"><button class="btn s" data-a="devent">+</button></div>` +
    sec("🎂 Dates", dt.map((x) => `<div>${esc(x.name)}</div>`).join("")) +
    sec("🌷 Habits done", hs.map((h) => esc(h.name)).join(", ")) +
    sec(
      "🎯 Goals",
      gl.map((g) => esc(g.title) + " (" + (g.prog || 0) + "%)").join("<br>"),
    ) +
    sec(
      "✨ Highlight",
      hl ? esc(typeof hl == "string" ? hl : hl.special || hl.moment || "") : "",
    ) +
    sec(
      "📖 Diary",
      dy
        .map(
          (x) =>
            `<div style="white-space:pre-wrap">${esc(x.title ? x.title + ": " : "")}${esc(x.body)}</div>`,
        )
        .join(""),
    ) +
    `<div class="row"><textarea id="dt_diary" placeholder="Write a diary entry for this day" style="min-height:60px"></textarea><button class="btn s" data-a="ddiary">Save</button></div>` +
    sec("♡ Gratitude", gr.map((x) => `<div>${esc(x.body)}</div>`).join("")) +
    sec("📝 Notes", nt.map((x) => `<div>${esc(x.title)}</div>`).join("")) +
    sec(
      "🏆 Achievements",
      ac.map((x) => `<div>${esc(x.title)}</div>`).join(""),
    ) +
    "</div>"
  );
};
