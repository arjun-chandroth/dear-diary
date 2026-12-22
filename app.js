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

const V_ = {
  home() {
    const t = td(),
      tasks = items("task").filter((x) => !x.done && (!x.due || x.due <= t)),
      hs = S.habits.filter((h) => !h.paused && !h.arch),
      goals = items("goal").filter((g) => !g.done),
      ach = items("ach").slice(-3).reverse();
    const wk = items("journal").filter((j) => j.date >= addDays(t, -6)).length,
      c = S.cards;
    return `<div class="top"><h2>Welcome back, ${esc(S.name)}! ✿</h2><span class="muted">${new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span></div>
<div class="card" style="background:linear-gradient(135deg,var(--lav),var(--peach))">🌸 ${tasks.length} tasks for today · ${hs.filter((h) => h.log[t]).length}/${hs.length} habits done · ${wk} journal entries this week</div><div class="grid">
${c.dump ? `<div class="card"><h3>🦋 Brain dump</h3><textarea id="qd" placeholder="Anything on your mind…" style="min-height:80px"></textarea><div class="row"><button class="btn" data-a="qdump">Save</button></div></div>` : ""}
${c.tasks ? `<div class="card"><h3>⭐ Today's tasks</h3>${tasks.slice(0, 6).map(taskRow).join("") || '<span class="muted">Nothing due ☁</span>'}</div>` : ""}
${c.habits ? `<div class="card"><h3>🌷 Habits today</h3>${hs.map((h) => `<div class="item"><input type="checkbox" ${h.log[t] ? "checked" : ""} data-a="hlog" data-i="${h.id}" data-d="${t}"> ${esc(h.name)}</div>`).join("") || '<span class="muted">Add habits in Habits</span>'}</div>` : ""}
${
  c.goals
    ? `<div class="card"><h3>🎀 Current goals</h3>${
        goals
          .slice(0, 4)
          .map(
            (g) =>
              `<div>${esc(g.title)}<div class="bar"><i style="width:${g.prog || 0}%"></i></div></div>`,
          )
          .join("") ||
        '<span class="muted">No goals yet. You decide when ♥</span>'
      }</div>`
    : ""
}
${c.ach ? `<div class="card"><h3>🏆 Recent achievements</h3>${ach.map((a) => `<div>✨ ${esc(a.title)} <span class="muted">${a.date}</span></div>`).join("") || '<span class="muted">Nothing yet</span>'}</div>` : ""}</div>`;
  },
  journal() {
    sub = S.journals.includes(sub) ? sub : S.journals[0];
    const e = edit && find(edit),
      list = items("journal")
        .filter(
          (i) =>
            i.j === sub &&
            (!q || (i.title + i.body).toLowerCase().includes(q.toLowerCase())),
        )
        .sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created);
    return `<div class="top"><h2>My Journal</h2></div><div class="tabs">${S.journals.map((j) => `<button class="tab ${j === sub ? "on" : ""}" data-a="jtab" data-i="${esc(j)}">${esc(j)}</button>`).join("")}<button class="tab" data-a="jnew">+ new journal</button></div>
<div class="card"><div class="row"><input type="date" id="jd" value="${e ? e.date : td()}"><input id="jt" placeholder="Title (optional)" value="${esc(e?.title)}" style="flex:1"></div><textarea id="jb" placeholder="Write freely…">${esc(e?.body)}</textarea><div class="row"><button class="btn" data-a="jsave">${e ? "Update" : "Save"}</button>${e ? '<button class="btn s" data-a="cancel">Cancel</button>' : ""}<span style="flex:1"></span><button class="btn x" data-a="jren">rename journal</button><button class="btn x" data-a="jdel">remove tab</button></div></div>
<div class="row"><input placeholder="🔍 search this journal" value="${esc(q)}" data-a="srch"></div>
${list.map((i) => `<div class="card"><div class="muted">${i.date} · ${new Date(i.created).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>${i.title ? `<h3>${esc(i.title)}</h3>` : ""}<div style="white-space:pre-wrap">${esc(i.body)}</div><div class="row"><button class="btn x" data-a="jedit" data-i="${i.id}">✎ edit</button><button class="btn x" data-a="del" data-i="${i.id}">🗑 delete</button></div></div>`).join("") || '<p class="muted">No entries yet ☁</p>'}`;
  },
  tasks() {
    const cats = [
        ...new Set(
          items("task")
            .map((t) => t.cat)
            .filter(Boolean),
        ),
      ],
      f = fTask;
    let l = items("task")
      .filter(
        (t) =>
          (!q || t.title.toLowerCase().includes(q.toLowerCase())) &&
          (f == "all" ||
            (f == "open" && !t.done) ||
            (f == "done" && t.done) ||
            t.cat == f),
      )
      .sort(
        (a, b) => a.done - b.done || (a.due || "9").localeCompare(b.due || "9"),
      );
    const n = items("task");
    return `<div class="top"><h2>To-do</h2><span class="muted">${n.filter((t) => t.done).length}/${n.length} done</span></div><div class="card"><div class="row"><input id="tt" placeholder="New task" style="flex:1;min-width:160px"><input type="date" id="td"><select id="tp"><option>medium</option><option>high</option><option>low</option></select><input id="tc" placeholder="category" list="cl" size="10"><datalist id="cl">${cats.map((c) => `<option>${esc(c)}`).join("")}</datalist><select id="tr"><option value="none">no repeat</option><option>daily</option><option>weekly</option><option>monthly</option></select><button class="btn" data-a="tadd">Add</button></div></div>
<div class="row"><input placeholder="🔍 search" value="${esc(q)}" data-a="srch"><select data-a="tfil"><option value="all">all</option><option value="open" ${f == "open" ? "selected" : ""}>open</option><option value="done" ${f == "done" ? "selected" : ""}>completed history</option>${cats.map((c) => `<option ${f == c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div><div class="card">${l.map(taskRow).join("") || '<span class="muted">No tasks ☁</span>'}</div>`;
  },
  habits() {
    const days = [...Array(7)].map((_, i) => addDays(td(), i - 6)),
      act = S.habits.filter((h) => !h.arch),
      arc = S.habits.filter((h) => h.arch);
    const row = (h) => {
      const s = streak(h);
      return `<div class="item" style="align-items:center;flex-wrap:wrap"><div style="width:150px"><b>${esc(h.name)}</b>${h.paused ? '<span class="tag">paused</span>' : ""}<div class="muted">${s ? `🔥 ${s} day streak` : Object.keys(h.log).length ? "🌱 fresh start today" : "new"} · ${pct(h)}% (30d)</div></div><div class="row" style="flex:1">${days.map((d) => `<label class="muted" style="text-align:center">${new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "narrow" })}<br><input type="checkbox" ${h.log[d] ? "checked" : ""} data-a="hlog" data-i="${h.id}" data-d="${d}"></label>`).join("")}</div><button class="btn x" data-a="hpause" data-i="${h.id}">${h.paused ? "resume" : "pause"}</button><button class="btn x" data-a="harch" data-i="${h.id}">${h.arch ? "restart" : "archive"}</button><button class="btn x" data-a="hdel" data-i="${h.id}">🗑</button></div>`;
    };
    return `<div class="top"><h2>Habits</h2></div><div class="card"><div class="row"><input id="hn" placeholder="New habit" style="flex:1"><button class="btn" data-a="hadd">Add</button></div><p class="muted">Missed a day? No problem. Just tick today and start fresh 🌱</p></div><div class="card">${act.map(row).join("") || '<span class="muted">No habits yet</span>'}</div>${arc.length ? `<div class="card"><h3>Archived</h3>${arc.map(row).join("")}</div>` : ""}`;
  },
  goals() {
    const g = items("goal"),
      open = g.filter((x) => !x.done),
      dn = g.filter((x) => x.done);
    const card = (x) =>
      `<div class="card ${x.done ? "done" : ""}"><h3>${esc(x.title)}${x.hz ? `<span class="tag">${x.hz}</span>` : ""}</h3><div class="muted">${esc(x.body)} ${x.due ? `· deadline ${x.due}` : ""} · started ${x.date}</div><div class="row"><input type="range" min="0" max="100" value="${x.prog || 0}" data-a="gprog" data-i="${x.id}" style="flex:1"><b>${x.prog || 0}%</b></div><div class="row"><button class="btn s" data-a="gdone" data-i="${x.id}">${x.done ? "reopen" : "✓ complete"}</button><button class="btn x" data-a="garch" data-i="${x.id}">archive</button><button class="btn x" data-a="gpin" data-i="${x.id}">${x.home ? "★ on Home" : "☆ pin to Home"}</button><button class="btn x" data-a="del" data-i="${x.id}">🗑</button></div></div>`;
    return `<div class="top"><h2>Goals</h2></div><div class="card"><div class="row"><input id="gt" placeholder="My goal" style="flex:1"><select id="gh"><option>daily</option><option selected>weekly</option><option>monthly</option><option>yearly</option><option>long-term</option></select><input type="date" id="gd" title="deadline (optional)"></div><textarea id="gb" placeholder="Description, milestones, notes…" style="min-height:60px"></textarea><div class="row"><button class="btn" data-a="gadd">Add goal</button></div></div>${open.map(card).join("") || '<p class="muted">Your goals will appear here once you add them ♥</p>'}${dn.length ? '<h3 class="hand">Completed 🎉</h3>' + dn.map(card).join("") : ""}`;
  },
  calendar() {
    const first = new Date(cy, cm, 1).getDay(),
      dim = new Date(cy, cm + 1, 0).getDate(),
      all = S.items.filter((i) => !i.arch);
    const on = (d) =>
      all.filter(
        (i) =>
          ((i.t == "task" ? i.due : i.date) === d &&
            i.t !== "goal" &&
            i.t !== "space") ||
          (i.t == "space" && i.date === d),
      );
    const ms = [...Array(12)]
      .map(
        (_, i) =>
          `<option value="${i}" ${i == cm ? "selected" : ""}>${new Date(2000, i).toLocaleString(undefined, { month: "long" })}</option>`,
      )
      .join("");
    let cells = "";
    for (let i = 0; i < first; i++) cells += "<span></span>";
    for (let d = 1; d <= dim; d++) {
      const ds = `${cy}-${String(cm + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
        n = on(ds).length + S.habits.filter((h) => h.log[ds]).length;
      cells += `<button class="day ${ds == td() ? "t" : ""} ${ds == cd ? "sel" : ""}" data-a="cday" data-i="${ds}">${d}<br><span class="dot">${"●".repeat(Math.min(n, 4))}</span></button>`;
    }
    const sel = on(cd),
      hh = S.habits.filter((h) => h.log[cd]);
    return `<div class="top"><h2>Calendar</h2><button class="btn s" data-a="cyr" data-i="-1">‹ year</button><input type="number" id="cyv" value="${cy}" style="width:90px" data-a="cyset"><button class="btn s" data-a="cyr" data-i="1">year ›</button><select data-a="cmset">${ms}</select></div>
<div class="two"><div class="card"><div class="cal">${"SMTWTFS"
      .split("")
      .map((x) => `<b>${x}</b>`)
      .join(
        "",
      )}${cells}</div></div><div class="card"><h3>${cd}</h3><div class="row"><input id="ce" placeholder="Add event / birthday / reminder" style="flex:1"><button class="btn" data-a="cadd">+</button></div>
${sel.map((i) => `<div class="item"><span>${{ journal: "📖", task: i.done ? "✅" : "⭐", ach: "🏆", event: "📌" }[i.t] || "🌸"}</span><div style="flex:1">${esc(i.title || i.body.slice(0, 60) || i.j)}<div class="muted">${i.t == "journal" ? i.j : i.t}</div></div></div>`).join("")}${hh.length ? `<div class="muted">Habits: ${hh.map((h) => esc(h.name)).join(", ")}</div>` : ""}${sel.length || hh.length ? "" : '<span class="muted">Nothing on this day</span>'}</div></div>`;
  },
  ach() {
    const l = items("ach").sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="top"><h2>Achievements 🏆</h2></div><div class="card"><div class="row"><input id="at" placeholder="What did you achieve?" style="flex:1"><input type="date" id="ad" value="${td()}"></div><textarea id="ab" placeholder="Notes or memories" style="min-height:60px"></textarea><button class="btn" data-a="aadd">Add</button></div>${l.map((a) => `<div class="card"><h3>✨ ${esc(a.title)}</h3><div class="muted">${a.date}</div><div>${esc(a.body)}</div><button class="btn x" data-a="del" data-i="${a.id}">🗑</button></div>`).join("")}`;
  },
  space() {
    const secs = S.sections.filter((s) => !s.hidden);
    const sec = S.sections.find((s) => s.id === sub);
    if (!sec)
      return `<div class="top"><h2>My Space</h2></div><div class="card"><div class="row"><input id="sn" placeholder="Create any new page: Books to Read, Travel…" style="flex:1"><button class="btn" data-a="sadd">Create</button></div></div>${S.sections.map((s) => `<div class="card"><b>${esc(s.name)}</b> ${s.hidden ? '<span class="tag">hidden</span>' : ""} <span class="muted">${S.items.filter((i) => i.j === s.id).length} items</span><div class="row">${s.hidden ? "" : `<button class="btn s" data-a="sopen" data-i="${s.id}">open</button>`}<button class="btn x" data-a="sren" data-i="${s.id}">rename</button><button class="btn x" data-a="shide" data-i="${s.id}">${s.hidden ? "restore" : "hide"}</button><button class="btn x" data-a="sup" data-i="${s.id}">↑</button><button class="btn x" data-a="sdel" data-i="${s.id}">delete</button></div></div>`).join("") || '<p class="muted">Nothing here yet. Create your first page ♥</p>'}`;
    const l = S.items.filter((i) => i.j === sec.id && !i.arch);
    return `<div class="top"><h2>${esc(sec.name)}</h2><button class="btn s" data-a="sopen" data-i="">‹ My Space</button></div><div class="card"><div class="row"><input id="st1" placeholder="Title" style="flex:1"><input type="date" id="sd" value="${td()}"></div><textarea id="sb" placeholder="Notes" style="min-height:70px"></textarea><button class="btn" data-a="siadd">Add</button></div>${l.map((i) => `<div class="card ${i.done ? "done" : ""}"><div class="item" style="border:0"><input type="checkbox" ${i.done ? "checked" : ""} data-a="idone" data-i="${i.id}"><div class="tx" style="flex:1"><b>${esc(i.title)}</b> <span class="muted">${i.date}</span><div style="white-space:pre-wrap">${esc(i.body)}</div></div><button class="btn x" data-a="del" data-i="${i.id}">🗑</button></div></div>`).join("")}`;
  },
  search() {
    const L = S.items.filter(
      (i) =>
        !i.arch &&
        (i.title + " " + i.body).toLowerCase().includes(q.toLowerCase()),
    );
    return `<div class="top"><h2>Search “${esc(q)}”</h2></div>${L.map((i) => `<div class="card"><span class="tag">${i.t == "journal" ? esc(i.j) : i.t}</span> <span class="muted">${i.date}</span><div><b>${esc(i.title)}</b> ${esc((i.body || "").slice(0, 160))}</div></div>`).join("") || '<p class="muted">No matches</p>'}`;
  },
  settings() {
    const c = S.cards,
      names = {
        dump: "Brain dump",
        tasks: "Tasks",
        habits: "Habits",
        goals: "Goals",
        ach: "Achievements",
      };
    return `<div class="top"><h2>Settings</h2></div><div class="card"><h3>About me</h3><div class="row"><input id="nm" value="${esc(S.name)}"><button class="btn" data-a="setname">Save name</button></div></div>
<div class="card"><h3>Look</h3><div class="row">Accent <input type="color" id="ca" value="${S.a}"> Background <input type="color" id="cb" value="${S.bg}"><button class="btn" data-a="setcol">Apply</button><button class="btn s" data-a="resetcol">Reset</button></div></div>
<div class="card"><h3>Home cards</h3><div class="row">${Object.keys(names)
      .map(
        (k) =>
          `<label><input type="checkbox" ${c[k] ? "checked" : ""} data-a="card" data-i="${k}"> ${names[k]}</label>`,
      )
      .join("")}</div></div>
<div class="card"><h3>Privacy</h3><div class="row"><input id="pn" type="password" placeholder="${S.pin ? "change PIN" : "set a PIN"}" size="8"><button class="btn" data-a="setpin">Save PIN</button>${S.pin ? '<button class="btn s" data-a="nopin">Remove PIN</button>' : ""}</div><p class="muted">The PIN is a casual lock on the screen. Your data itself is private to your account.</p></div>
<div class="card"><h3>Backup</h3><div class="row"><button class="btn" data-a="exp">Export backup</button><label class="btn s">Import backup<input type="file" accept=".json" id="imp" hidden></label></div><p class="muted">Where is my data? Every change is saved on this device and, when you're signed in, to your private account storage. Hiding or removing a page never deletes its entries. Deleting an entry asks first. Export a backup now and then to keep your own copy.</p></div>`;
  },
};

let gHz = "weekly",
  qi = null;
const QUOTES = [
  "Gratitude turns what we have into enough.",
  "Small steps, soft heart, big glow.",
  "Notice one good thing today.",
  "Be gentle with yourself, you are growing.",
  "Joy hides in tiny moments.",
  "Your pace is your own.",
  "Plant seeds today, bloom later.",
  "Every day is a fresh page.",
  "Thankful hearts see more magic.",
  "You can rest and still be proud.",
  "Soft days are good days too.",
  "What you appreciate grows.",
];
const AFF = [
  "My habits are love letters to my future self.",
  "I grow at my own beautiful pace.",
  "I choose what matters to me.",
  "Little by little, I bloom.",
  "I am proud of how far I have come.",
];
const dayIdx = () => Math.floor(Date.now() / 864e5),
  COL = ["#e87aa5", "#6fc79b", "#f5a56a", "#a98bec", "#6aaee8"];
const ring = (p, c, ic, sz = 54) =>
  `<svg width="${sz}" height="${sz}" viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="22" cy="22" r="18" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${((113 * p) / 100).toFixed(1)} 113" transform="rotate(-90 22 22)"/><text x="22" y="26" text-anchor="middle" font-size="11" fill="currentColor">${ic}</text></svg>`;
const xp = () =>
  S.items.filter((i) => i.t == "task" && i.done).length * 10 +
  S.habits.reduce((n, h) => n + Object.keys(h.log).length * 5, 0) +
  S.items.filter((i) => i.t == "journal").length * 8 +
  S.items.filter((i) => i.t == "ach").length * 20;
const SCENE =
  '<svg viewBox="0 0 200 150" width="190" aria-hidden="true"><path d="M40 140V70a60 60 0 0 1 120 0v70z" fill="#ffe3d3" stroke="#7a5a6a" stroke-width="3"/><circle cx="110" cy="72" r="16" fill="#ffd27a"/><path d="M43 122Q80 98 118 116T158 108V138H43z" fill="#cfeedd"/><path d="M100 20v118M43 90h114" stroke="#7a5a6a" stroke-width="3"/><ellipse cx="165" cy="34" rx="12" ry="7" fill="#f7a6c6" transform="rotate(-25 165 34)"/><ellipse cx="180" cy="44" rx="12" ry="7" fill="#f7a6c6" transform="rotate(25 180 44)"/><circle cx="172" cy="39" r="5" fill="#e87aa5"/><path d="M14 140h22l-3-26H17z" fill="#f7c6d9" stroke="#7a5a6a" stroke-width="2"/><path d="M25 114V84M25 98q-9-6-9-16M25 94q9-6 9-14" stroke="#6fc79b" stroke-width="3" fill="none"/><circle cx="16" cy="80" r="6" fill="#e87aa5"/><circle cx="34" cy="78" r="6" fill="#f5a56a"/></svg>';
V_.home = function () {
  S.mood = S.mood || {};
  S.water = S.water || {};
  S.tops = S.tops || {};
  const t = td(),
    c = S.cards,
    hr = new Date().getHours(),
    gr = hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
  const hs = S.habits.filter((h) => !h.paused && !h.arch),
    hdone = hs.filter((h) => h.log[t]).length,
    tops = S.tops[t] || [],
    late = items("task").filter((x) => !x.done && x.due && x.due < t);
  const w = S.water[t] || 0,
    mood = S.mood[t],
    X = xp(),
    lv = Math.floor(X / 200) + 1,
    tdn = tops.filter((x) => x.done).length;
  const sc = [
      tops.length ? (tdn / tops.length) * 100 : 0,
      hs.length ? (hdone / hs.length) * 100 : 0,
      items("task").filter((x) => x.due === t).length
        ? (items("task").filter((x) => x.due === t && x.done).length /
            items("task").filter((x) => x.due === t).length) *
          100
        : 0,
      S.hl && S.hl[t] ? 100 : 0,
    ],
    score = Math.round(sc[0] * 0.25 + sc[1] * 0.35 + sc[2] * 0.2 + sc[3] * 0.2);
  const wk = [...Array(7)].map((_, i) => addDays(t, i - 6)),
    dn = (d) =>
      new Date(d + "T12:00").toLocaleDateString(undefined, {
        weekday: "narrow",
      });
  const hp = (d) =>
      hs.length
        ? (S.habits.filter((h) => !h.arch && !h.paused && h.log[d]).length /
            hs.length) *
          100
        : 0,
    wv = wk.map(hp);
  const bars = `<svg viewBox="0 0 210 90" width="100%" aria-label="habits this week">${wv.map((v, i) => `<rect x="${i * 30 + 6}" y="${70 - v * 0.6}" width="20" height="${v * 0.6 + 2}" rx="8" fill="${wk[i] == t ? "#e87aa5" : "var(--a)"}"/><text x="${i * 30 + 16}" y="86" font-size="9" text-anchor="middle" fill="var(--soft)">${dn(wk[i])}</text>`).join("")}</svg>`;
  const mv = [...Array(30)].map((_, i) => hp(addDays(t, i - 29)));
  const line = `<svg viewBox="0 0 300 80" width="100%" aria-label="habits last 30 days"><polyline fill="none" stroke="#a98bec" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${mv.map((v, i) => `${i * 10.3 + 3},${72 - v * 0.62}`).join(" ")}"/></svg>`;
  const HZ = ["daily", "weekly", "monthly", "yearly", "long-term"],
    gl = items("goal").filter((g) => !g.done && (g.hz || "long-term") == gHz);
  const upc = S.items
    .filter(
      (i) =>
        !i.arch &&
        ((i.t == "event" && i.date >= t && i.date <= addDays(t, 7)) ||
          (i.t == "task" && !i.done && i.due >= t && i.due <= addDays(t, 7))),
    )
    .sort((a, b) => (a.due || a.date).localeCompare(b.due || b.date))
    .slice(0, 6);
  const ach = items("ach").slice(-3).reverse(),
    MO = ["😣", "🙁", "😐", "🙂", "🤩"],
    MN = ["Awful", "Low", "Okay", "Good", "Glowing"];
  const fl = [
    ["✿", 4, 8],
    ["★", 30, 70],
    ["♥", 55, 12],
    ["🦋", 78, 60],
    ["☁", 90, 15],
    ["🎀", 66, 78],
  ]
    .map(
      ([e, x, y], i) =>
        `<span class="fl" style="left:${x}%;top:${y}%;animation-delay:${i * 0.7}s">${e}</span>`,
    )
    .join("");
  return `${late.length ? `<div class="card row">☑ ${late.length} unfinished task${late.length > 1 ? "s" : ""} from earlier days <span style="flex:1"></span><button class="btn" data-a="bring">Bring them to today</button></div>` : ""}
<div class="ban">${fl}<div style="flex:1;min-width:240px;position:relative"><div class="muted" style="letter-spacing:.1em">${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}</div><h1>${gr}, ${esc(S.name)}.</h1><div class="muted">Welcome back, ${esc(S.name)}! Small steps, soft heart, big glow.</div><div class="aff"><div class="muted">✦ TODAY'S AFFIRMATION</div><div class="hand" style="line-height:1.1">${AFF[dayIdx() % AFF.length]}</div></div><div class="row">${ring((X % 200) / 2, "#e87aa5", "♥", 44)}<div class="muted">Level ${lv} · Dreamer<br>${X} sparkle points · ${200 - (X % 200)} to next level</div></div></div>${SCENE}</div>
<div class="grid">
<div class="card"><h3>✧ Top 3 <span class="tag">${tdn}/${tops.length}</span></h3><div class="muted">What matters most today</div>${tops.map((x, i) => `<div class="item ${x.done ? "done" : ""}"><input type="checkbox" ${x.done ? "checked" : ""} data-a="topdone" data-i="${i}"><span class="tx" style="flex:1">${esc(x.t)}</span><button class="btn x" data-a="topdel" data-i="${i}">✕</button></div>`).join("")}${tops.length < 3 ? `<div class="row"><input id="tp3" placeholder="Add a top priority" style="flex:1"><button class="btn" data-a="topadd">+</button></div>` : ""}</div>
<div class="card"><h3>🌷 Habits today <span class="tag">${hdone} of ${hs.length}</span></h3><div class="grid" style="grid-template-columns:1fr 1fr;gap:8px">${hs.map((h, i) => `<button class="hab" data-a="htog" data-i="${h.id}">${ring(h.log[t] ? 100 : pct(h), COL[i % 5], h.log[t] ? "✓" : pct(h) + "%")}<span>${esc(h.name)}<br><span class="muted">${streak(h) ? "🔥 " + streak(h) + " days" : "🌱 fresh start"}</span></span></button>`).join("") || '<span class="muted">Add habits in Habits</span>'}</div></div>
<div class="card"><h3>✨ Sparkle score</h3><div class="row">${ring(score, "#e87aa5", score, 96)}<div style="flex:1">${["Top 3", "Habits", "Tasks", "Highlight"].map((n, i) => `<div class="muted">${n}</div><div class="bar"><i style="width:${sc[i]}%"></i></div>`).join("")}</div></div></div>
<div class="card wide"><h3>📈 My habit graphs</h3><div class="grid"><div><div class="muted">This week (% of habits done)</div>${bars}</div><div><div class="muted">Last 30 days</div>${line}</div><div>${hs.map((h, i) => `<div class="muted">${esc(h.name)} · ${pct(h)}%</div><div class="bar"><i style="width:${pct(h)}%;background:${COL[i % 5]}"></i></div>`).join("") || '<span class="muted">Graphs appear once you add habits 🌱</span>'}</div></div></div>
<div class="card"><h3>💧 Water <span class="tag">${w} of 8</span></h3><div class="row" style="gap:4px">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<button class="gl ${n <= w ? "on" : ""}" data-a="water" data-i="${n}" aria-label="${n} glasses"></button>`).join("")}</div><div class="muted">This week: ${wk.map((d) => S.water[d] || 0).join(" · ")}</div></div>
<div class="card"><h3>💗 Mood</h3><div class="muted">How do you feel?</div><div class="row" style="gap:2px">${MO.map((e, i) => `<button class="md ${mood == i + 1 ? "on" : ""}" title="${MN[i]}" data-a="mood" data-i="${i + 1}">${e}</button>`).join("")}</div><div class="muted">This week: ${wk.map((d) => (S.mood[d] ? MO[S.mood[d] - 1] : "·")).join(" ")}</div></div>
<div class="card" style="background:linear-gradient(135deg,var(--yel),var(--mint))"><h3>🌼 Gratitude quote</h3><div class="hand" style="line-height:1.1">“${QUOTES[qi ?? dayIdx() % QUOTES.length]}”</div><div class="row"><button class="btn s" data-a="nq">another ✿</button></div><div class="row"><input id="gi" placeholder="Today I'm grateful for…" style="flex:1"><button class="btn" data-a="grat">♥</button></div></div>
${c.goals ? `<div class="card"><h3>🎀 My goals</h3><div class="tabs">${HZ.map((h) => `<button class="tab ${h == gHz ? "on" : ""}" data-a="ghz" data-i="${h}">${h}</button>`).join("")}</div>${gl.map((g) => `<div>${esc(g.title)}<div class="bar"><i style="width:${g.prog || 0}%"></i></div></div>`).join("") || '<span class="muted">No ' + gHz + " goals yet. Add them in Goals ♥</span>"}</div>` : ""}
<div class="card"><h3>🗓 Coming up</h3><div class="muted">Next 7 days</div>${upc.map((i) => `<div class="item">${i.t == "event" ? "📌" : "⭐"} <span style="flex:1">${esc(i.title)}</span><span class="muted">${i.due || i.date}</span></div>`).join("") || '<span class="muted">Nothing planned ☁</span>'}</div>
${c.dump ? `<div class="card"><h3>🦋 Brain dump</h3><textarea id="qd" placeholder="Anything on your mind…" style="min-height:80px"></textarea><div class="row"><button class="btn" data-a="qdump">Save</button></div></div>` : ""}
${c.ach ? `<div class="card"><h3>🏆 Recent achievements</h3>${ach.map((a) => `<div>✨ ${esc(a.title)} <span class="muted">${a.date}</span></div>`).join("") || '<span class="muted">Nothing yet</span>'}</div>` : ""}</div>`;
};

const NAV = [
  ["home", "🏠 Home"],
  ["journal", "📖 Journal"],
  ["tasks", "⭐ To-do"],
  ["habits", "🌷 Habits"],
  ["goals", "🎀 Goals"],
  ["calendar", "🗓 Calendar"],
  ["ach", "🏆 Achievements"],
  ["space", "🦋 My Space"],
  ["settings", "⚙ Settings"],
];
let pour = 0,
  sdt = "",
  ccy = new Date().getFullYear(),
  ccm = new Date().getMonth(),
  pT = "week";
const PHOTO =
  '<div style="text-align:center;position:relative;padding:6px"><img src="./assets/portrait.svg" alt="Little Appu" style="width:120px;height:120px;border-radius:50%;object-fit:cover;border:5px solid #fff;box-shadow:0 6px 16px rgba(150,100,140,.3)"><div style="position:absolute;top:-6px;right:0;font-size:1.7em">🌻</div><div class="hand" style="font-size:1.1em">for little me ♥</div></div>';
const ens = () => {
  S.dates = S.dates || [];
  S.cyc = S.cyc || { p: [], l: {} };
  S.tops = S.tops || {};
  S.water = S.water || {};
  S.mood = S.mood || {};
};
const dmatch = (x, ds) =>
  x.yearly ? x.date.slice(5) === ds.slice(5) : x.date === ds;
const dd = (a, b) =>
  Math.round((new Date(a + "T12:00") - new Date(b + "T12:00")) / 864e5);
const daysTo = (x) => {
  const t = td();
  let d = x.date;
  if (x.yearly) {
    const y = +t.slice(0, 4);
    d = y + x.date.slice(4);
    if (d < t) d = y + 1 + x.date.slice(4);
  }
  return d < t ? -1 : dd(d, t);
};
const remBanner = () => {
  const L = S.dates
    .map((x) => [x, daysTo(x)])
    .filter(([x, n]) => n >= 0 && n <= (x.remind ?? 3))
    .sort((a, b) => a[1] - b[1]);
  return L.length
    ? `<div class="card" style="background:linear-gradient(135deg,var(--yel),var(--peach))"><h3>🔔 Reminders</h3>${L.map(([x, n]) => `<div>${x.kind == "birthday" ? "🎂" : "📌"} <b>${esc(x.name)}</b> ${n == 0 ? "is today! 🎉" : n == 1 ? "is tomorrow" : "in " + n + " days"}</div>`).join("")}</div>`
    : "";
};
const gardenP = () => {
  ens();
  const t = td(),
    tk = items("task").filter((x) => x.due === t || x.doneOn === t),
    tp = S.tops[t] || [],
    hs = S.habits.filter((h) => !h.paused && !h.arch);
  return [
    tk.filter((x) => x.done).length +
      tp.filter((x) => x.done).length +
      hs.filter((h) => h.log[t]).length,
    tk.length + tp.length + hs.length,
  ];
};
const garden = () => {
  const [dn, tot] = gardenP(),
    p = tot ? dn / tot : 0,
    bloom = tot > 0 && dn >= tot,
    h = 20 + p * 70,
    pr = Date.now() - pour < 2600;
  const head = bloom
    ? `<g transform="translate(60 ${110 - h})">${[...Array(12)].map((_, i) => `<ellipse cx="0" cy="-17" rx="6" ry="12" fill="#ffc933" transform="rotate(${i * 30})"/>`).join("")}<circle r="11" fill="#7a4a21"/><circle r="5" fill="#5a3416"/></g>`
    : p > 0
      ? `<ellipse cx="60" cy="${108 - h}" rx="7" ry="10" fill="#8fd3a0"/>`
      : "";
  const svg = `<svg viewBox="0 0 150 130" width="150" role="img" aria-label="sunflower garden"><ellipse cx="60" cy="118" rx="38" ry="8" fill="#b98a62"/>${p > 0 ? `<path d="M60 116V${110 - h}" stroke="#4fae6f" stroke-width="5" stroke-linecap="round"/><ellipse cx="46" cy="${100 - h * 0.4}" rx="12" ry="6" fill="#6fc79b" transform="rotate(-25 46 ${100 - h * 0.4})"/><ellipse cx="74" cy="${92 - h * 0.5}" rx="12" ry="6" fill="#6fc79b" transform="rotate(25 74 ${92 - h * 0.5})"/>` : '<circle cx="60" cy="114" r="3" fill="#7a4a21"/>'}${head}<g transform="translate(100 14)"><rect x="0" y="10" width="26" height="22" rx="5" fill="#9ccbe8" stroke="#6a9bbd" stroke-width="2"/><path d="M26 14q10 0 10 10" stroke="#6a9bbd" stroke-width="3" fill="none"/><path d="M0 16l-14-6v10l14 4z" fill="#9ccbe8"/>${pr ? '<g fill="#7fc4ef"><circle class="dr" cx="-17" cy="20" r="2.5"/><circle class="dr" style="animation-delay:.3s" cx="-20" cy="26" r="2.5"/><circle class="dr" style="animation-delay:.55s" cx="-15" cy="22" r="2.5"/></g>' : ""}</g></svg>`;
  return `<div class="card"><h3>🌻 My sunflower</h3><div class="row">${svg}<div class="muted" style="flex:1;min-width:120px">${bloom ? "It bloomed! Everything for today is done 🌻" : tot ? `${dn} of ${tot} done today. Each finished task waters it 💧` : "Add tasks, a top 3 or habits to start growing it"}</div></div></div>`;
};
const _home = V_.home;
V_.home = function () {
  ens();
  let h = _home();
  h = h.replace('<div class="grid">', '<div class="grid">');
  {
    const i = h.indexOf("<h3>💧 Water");
    if (i > 0) {
      const a = h.lastIndexOf('<div class="card">', i),
        j = h.indexOf("<h3>🌼", i),
        b = h.lastIndexOf('<div class="card"', j);
      if (a > 0 && b > a) h = h.slice(0, a) + hlCard() + "\n" + h.slice(b);
    }
  }
  {
    const i = h.indexOf("<h3>✨ Sparkle score");
    if (i > 0) {
      const a = h.lastIndexOf('<div class="card">', i),
        j = h.indexOf('<div class="card wide"><h3>📈', i);
      if (a > 0 && j > a) h = h.slice(0, a) + h.slice(j);
    }
  }
  return (
    '<div class="hw"><div class="hm">' +
    remBanner() +
    h +
    '</div><aside class="hs">' +
    sidePanel() +
    "</aside></div>"
  );
};
const _cal = V_.calendar;
V_.calendar = function () {
  ens();
  let h = _cal();
  const x = S.dates.filter((y) => dmatch(y, cd));
  if (x.length)
    h = h.replace(
      '<div class="row"><input id="ce"',
      x
        .map(
          (y) =>
            `<div>${y.kind == "birthday" ? "🎂" : "📌"} <b>${esc(y.name)}</b></div>`,
        )
        .join("") + '<div class="row"><input id="ce"',
    );
  return h;
};
V_.cycle = function () {
  ens();
  const P = S.cyc.p.slice().sort((a, b) => a.s.localeCompare(b.s)),
    t = td();
  const gaps = P.slice(1).map((x, i) => dd(x.s, P[i].s)),
    avg = gaps.length
      ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length)
      : 28,
    lens = P.filter((x) => x.e).map((x) => dd(x.e, x.s) + 1),
    pl = lens.length
      ? Math.round(lens.reduce((a, b) => a + b, 0) / lens.length)
      : 5;
  const last = P[P.length - 1],
    next = last ? addDays(last.s, avg) : null,
    nd = next ? dd(next, t) : null,
    mark = {};
  P.forEach((x) => {
    const n = x.e ? dd(x.e, x.s) + 1 : pl;
    for (let i = 0; i < n; i++) mark[addDays(x.s, i)] = "p";
  });
  if (next)
    for (let i = 0; i < pl; i++) {
      const d = addDays(next, i);
      if (!mark[d]) mark[d] = "f";
    }
  const first = new Date(ccy, ccm, 1).getDay(),
    dim = new Date(ccy, ccm + 1, 0).getDate();
  let cells = "";
  for (let i = 0; i < first; i++) cells += "<span></span>";
  for (let d = 1; d <= dim; d++) {
    const ds = `${ccy}-${String(ccm + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      m = mark[ds];
    cells += `<div class="day ${ds == t ? "t" : ""}" style="cursor:default;${m == "p" ? "background:#f7a6c6;color:#4a2a3b" : m == "f" ? "border:2px dashed #f7a6c6" : ""}">${d}${S.cyc.l[ds] ? '<br><span class="dot">●</span>' : ""}</div>`;
  }
  return `<div class="top"><h2>Cycle 🌙</h2></div><div class="grid"><div class="card"><h3>Next period</h3>${next ? `<div class="hand">${nd >= 0 ? "in " + nd + " days" : "about " + -nd + " days past the estimate"}</div><div class="muted">around ${next} · average cycle ${avg} days · period ${pl} days</div>` : '<span class="muted">Log your first period start to see an estimate</span>'}<p class="muted">Only an estimate from your own logs. Cycles vary naturally. This is private to your account.</p></div><div class="card"><h3>Log</h3><div class="row"><input type="date" id="ps" value="${t}"><button class="btn" data-a="pstart">Period started</button><button class="btn s" data-a="pend">Period ended</button></div><div class="row"><input type="date" id="pd" value="${t}"><select id="pf"><option value="">no flow</option><option>light</option><option>medium</option><option>heavy</option></select><input id="pn2" placeholder="how I feel / notes" style="flex:1;min-width:120px"><button class="btn" data-a="plog">Save day</button></div></div></div>
<div class="card"><div class="row"><button class="btn s" data-a="pcal" data-i="-1">‹</button><b>${new Date(ccy, ccm).toLocaleString(undefined, { month: "long", year: "numeric" })}</b><button class="btn s" data-a="pcal" data-i="1">›</button><span class="muted">pink = period · dashed = expected · dot = note</span></div><div class="cal">${"SMTWTFS"
    .split("")
    .map((x) => `<b>${x}</b>`)
    .join("")}${cells}</div></div>
<div class="card"><h3>History</h3>${
    P.slice()
      .reverse()
      .map(
        (x) =>
          `<div class="item"><span style="flex:1">${x.s} → ${x.e || "ongoing"}</span><button class="btn x" data-a="pdel" data-i="${x.id}">🗑</button></div>`,
      )
      .join("") || '<span class="muted">Nothing logged yet</span>'
  }${Object.keys(S.cyc.l)
    .sort()
    .reverse()
    .slice(0, 10)
    .map(
      (d) =>
        `<div class="item"><span style="flex:1">${d} · ${esc(S.cyc.l[d].flow)} ${esc(S.cyc.l[d].note)}</span><button class="btn x" data-a="pldel" data-i="${d}">🗑</button></div>`,
    )
    .join("")}</div>`;
};
V_.dates = function () {
  ens();
  const L = S.dates
    .map((x) => [x, daysTo(x)])
    .sort((a, b) => (a[1] < 0) - (b[1] < 0) || a[1] - b[1]);
  return `<div class="top"><h2>Birthdays & Dates 🎂</h2></div><div class="card"><div class="row"><input id="dn" placeholder="Name or occasion" style="flex:1;min-width:160px"><input type="date" id="dd"><select id="dk"><option value="birthday">birthday</option><option value="date">other date</option></select></div><div class="row"><label><input type="checkbox" id="dy" checked> repeats every year</label>Remind me <select id="dr"><option value="0">on the day</option><option value="1">1 day before</option><option value="3" selected>3 days before</option><option value="7">a week before</option><option value="14">2 weeks before</option></select><button class="btn" data-a="dadd">Add</button></div><p class="muted">Reminders show on your Home page whenever you open the app. They can't pop up while it's closed.</p></div><div class="card">${L.map(([x, n]) => `<div class="item"><span>${x.kind == "birthday" ? "🎂" : "📌"}</span><div style="flex:1"><b>${esc(x.name)}</b> <span class="muted">${x.date}${x.yearly ? " · yearly" : ""}</span></div><span class="tag">${n < 0 ? "passed" : n == 0 ? "today 🎉" : n + " days"}</span><button class="btn x" data-a="ddel" data-i="${x.id}">🗑</button></div>`).join("") || '<span class="muted">Add the first birthday ♥</span>'}</div>`;
};
V_.notes = function () {
  const e = edit && find(edit),
    COLS = [
      "var(--yel)",
      "var(--mint)",
      "var(--peach)",
      "var(--lav)",
      "var(--card)",
    ],
    l = items("note")
      .filter(
        (i) => !q || (i.title + i.body).toLowerCase().includes(q.toLowerCase()),
      )
      .sort((a, b) => (b.pin || 0) - (a.pin || 0) || b.created - a.created);
  return `<div class="top"><h2>Notes 📝</h2></div><div class="card"><input id="nt" placeholder="Title" value="${esc(e?.title)}" style="width:100%;margin-bottom:6px"><textarea id="nb" placeholder="Write a note…">${esc(e?.body)}</textarea><div class="row"><select id="nc">${COLS.map((c, i) => `<option value="${i}" ${e && e.col == i ? "selected" : ""}>colour ${i + 1}</option>`).join("")}</select><button class="btn" data-a="nsave">${e ? "Update" : "Add note"}</button>${e ? '<button class="btn s" data-a="cancel">Cancel</button>' : ""}</div></div><div class="row"><input placeholder="🔍 search notes" value="${esc(q)}" data-a="srch"></div><div class="grid">${l.map((i) => `<div class="card" style="background:${COLS[i.col || 0]}"><b>${i.pin ? "📌 " : ""}${esc(i.title)}</b><div style="white-space:pre-wrap">${esc(i.body)}</div><div class="muted">${i.date}</div><div class="row"><button class="btn x" data-a="npin" data-i="${i.id}">pin</button><button class="btn x" data-a="nedit" data-i="${i.id}">✎</button><button class="btn x" data-a="del" data-i="${i.id}">🗑</button></div></div>`).join("")}</div>`;
};
const act = (d) => ({
    t: S.items.filter((i) => i.t == "task" && i.doneOn === d).length,
    h: S.habits.filter((h) => h.log[d]).length,
    j: S.items.filter((i) => i.t == "journal" && i.date === d).length,
    a: S.items.filter((i) => i.t == "ach" && i.date === d).length,
  }),
  tot = (o) => o.t + o.h + o.j + o.a;
const rng = (a, b) => {
    const r = [];
    let d = a;
    while (d <= b) {
      r.push(d);
      d = addDays(d, 1);
    }
    return r;
  },
  yd = (y) =>
    [...Array(12)].map((_, m) =>
      rng(
        `${y}-${String(m + 1).padStart(2, "0")}-01`,
        `${y}-${String(m + 1).padStart(2, "0")}-${String(new Date(y, m + 1, 0).getDate()).padStart(2, "0")}`,
      ),
    );
V_.insights = function () {
  ens();
  const t = td(),
    y = +t.slice(0, 4),
    P = pT;
  let B, Pv, L;
  if (P == "day") {
    B = [[t]];
    Pv = [addDays(t, -1)];
    L = ["today"];
  } else if (P == "week") {
    B = rng(addDays(t, -6), t).map((d) => [d]);
    Pv = rng(addDays(t, -13), addDays(t, -7));
    L = B.map((b) =>
      new Date(b[0] + "T12:00").toLocaleDateString(undefined, {
        weekday: "narrow",
      }),
    );
  } else if (P == "month") {
    B = rng(addDays(t, -29), t).map((d) => [d]);
    Pv = rng(addDays(t, -59), addDays(t, -30));
    L = B.map((b, i) => (i % 5 == 0 ? b[0].slice(8) : ""));
  } else {
    B = yd(y);
    Pv = yd(y - 1).flat();
    L = "JFMAMJJASOND".split("");
  }
  const cur = B.flat(),
    sum = (ds) =>
      ds.reduce(
        (o, d) => {
          const a = act(d);
          o.t += a.t;
          o.h += a.h;
          o.j += a.j;
          o.a += a.a;
          return o;
        },
        { t: 0, h: 0, j: 0, a: 0 },
      ),
    C = sum(cur),
    ct = tot(C),
    pt = tot(sum(Pv)),
    vals = B.map((b) => tot(sum(b))),
    mx = Math.max(1, ...vals),
    bw = 300 / vals.length;
  const chart = `<svg viewBox="0 0 300 100" width="100%" role="img" aria-label="activity chart">${vals.map((v, i) => `<rect x="${i * bw + bw * 0.15}" y="${80 - (v / mx) * 70}" width="${bw * 0.7}" height="${(v / mx) * 70 + 1}" rx="${Math.min(6, bw / 3)}" fill="var(--a)"/><text x="${i * bw + bw / 2}" y="94" font-size="8" text-anchor="middle" fill="var(--soft)">${L[i] || ""}</text>`).join("")}</svg>`;
  const ww = cur.filter((d) => S.water[d]),
    wavg = ww.length
      ? (ww.reduce((s, d) => s + S.water[d], 0) / ww.length).toFixed(1)
      : "–",
    mm = cur.filter((d) => S.mood[d]),
    mav = mm.length
      ? ["😣", "🙁", "😐", "🙂", "🤩"][
          Math.round(mm.reduce((s, d) => s + S.mood[d], 0) / mm.length) - 1
        ]
      : "–";
  const nm = {
      day: "yesterday",
      week: "the week before",
      month: "the month before",
      year: "last year",
    }[P],
    diff = pt ? Math.round(((ct - pt) / pt) * 100) : null;
  return `<div class="top"><h2>My Growth 📈</h2></div><div class="tabs">${["day", "week", "month", "year"].map((p) => `<button class="tab ${p == P ? "on" : ""}" data-a="ptab" data-i="${p}">${p}</button>`).join("")}</div><div class="card"><div class="hand">${diff === null ? "Your journey so far 🌱" : diff >= 0 ? diff + "% more activity than " + nm + " 🌷" : "A softer stretch than " + nm + ", and that is okay 🌙"}</div>${chart}</div><div class="grid">${[
    ["⭐ Tasks completed", C.t],
    ["🌷 Habit ticks", C.h],
    ["📖 Journal entries", C.j],
    ["🏆 Achievements", C.a],
    [
      "📝 Highlights written",
      Object.keys(S.hl || {}).filter((d) => cur.includes(d)).length,
    ],
    [
      "🎓 Study minutes",
      cur.reduce((s, d) => s + ((S.study || {})[d] || 0), 0),
    ],
  ]
    .map(
      ([n, v]) =>
        `<div class="card"><div class="muted">${n}</div><div class="hand" style="font-size:2.2em">${v}</div></div>`,
    )
    .join(
      "",
    )}</div><p class="muted">This is about noticing your journey, not judging it.</p>`;
};
V_.search = function () {
  ens();
  const L = S.items.filter(
      (i) =>
        !i.arch &&
        (!q ||
          (i.title + " " + i.body).toLowerCase().includes(q.toLowerCase())) &&
        (!sdt || i.date === sdt || i.due === sdt || i.doneOn === sdt),
    ),
    HB = sdt ? S.habits.filter((h) => h.log[sdt]) : [],
    DD = sdt ? S.dates.filter((x) => dmatch(x, sdt)) : [];
  return `<div class="top"><h2>Find 🔍</h2></div><div class="card"><div class="row">By date <input type="date" id="sdt" value="${sdt}"><button class="btn s" data-a="sclear">clear</button></div><div class="muted">Use the search box on the left to search words. Combine both if you like.</div></div>${DD.map((x) => `<div class="card">${x.kind == "birthday" ? "🎂" : "📌"} ${esc(x.name)}</div>`).join("")}${HB.length ? `<div class="card">🌷 Habits done: ${HB.map((h) => esc(h.name)).join(", ")}</div>` : ""}${L.map((i) => `<div class="card"><span class="tag">${i.t == "journal" ? esc(i.j) : i.t}</span> <span class="muted">${i.due && i.t == "task" ? "due " + i.due : i.date}${i.done ? " · done" : ""}</span><div><b>${esc(i.title)}</b> ${esc((i.body || "").slice(0, 160))}</div></div>`).join("") || (q || sdt ? '<p class="muted">No matches</p>' : "")}`;
};
NAV.splice(
  7,
  0,
  ["cycle", "🌙 Cycle"],
  ["dates", "🎂 Dates"],
  ["notes", "📝 Notes"],
  ["insights", "📈 Growth"],
  ["search", "🔍 Find by date"],
);

let cPl = "yt",
  MM = td().slice(0, 7);
const STG = ["idea", "scripting", "filming", "editing", "scheduled", "posted"],
  FC = ["#ff9ec7", "#c9a8ff", "#ffb98a", "#ffffff", "#ffe27a"],
  CUR = "₹",
  inr = (n) => CUR + Number(n || 0).toLocaleString("en-IN");
const rnd = (n) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const stars = (n) =>
  [...Array(n)]
    .map(
      (_, i) =>
        `<span class="st" style="left:${Math.round(rnd(i + 1) * 96)}%;top:${Math.round(rnd(i + 50) * 88)}%;font-size:${8 + Math.round(rnd(i + 9) * 10)}px;animation-delay:${(rnd(i + 3) * 3).toFixed(1)}s">${["★", "✦", "✧", "✵"][i % 4]}</span>`,
    )
    .join("");
const polaroid = () =>
  `<div class="card pol"><span class="tape"></span><img src="./assets/polaroid.svg" alt="Little Appu" style="width:100%;display:block;border-radius:4px"><div class="hand" style="text-align:center;margin-top:6px;color:#4a3b52">little Appu ♥</div>${stars(8)}</div>`;
const flower = (x, y, open, c, s) =>
  `<path d="M${x} 198V${y}" stroke="#3f9a6a" stroke-width="3"/>` +
  (open
    ? `<g transform="translate(${x} ${y}) scale(${s})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-9" rx="5.5" ry="9" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="4.5" fill="#ffd34d"/></g>`
    : `<ellipse cx="${x}" cy="${y - 5}" rx="4" ry="7.5" fill="${c}"/><path d="M${x - 5} ${y + 1}q5-7 10 0z" fill="#4fae6f"/>`);
const garden2 = () => {
  const [dn, tot] = gardenP(),
    p = tot ? dn / tot : 0,
    bloom = tot > 0 && dn >= tot,
    pr = Date.now() - pour < 2600,
    N = 14,
    nb = Math.round(p * (N - 5));
  let bl = 0,
    bu = 0;
  const fl = [...Array(N)]
    .map((_, i) => {
      const x = 14 + i * 28.5,
        y = 148 + Math.round(rnd(i + 20) * 32);
      if (Math.abs(x - 200) < 20) return "";
      const open = i < 5 || i - 5 < nb;
      open ? bl++ : bu++;
      return flower(x, y, open, FC[i % 5], 0.9 + rnd(i) * 0.4);
    })
    .join("");
  const sy = 190 - (25 + p * 80),
    sf =
      `<path d="M200 198V${sy}" stroke="#4fae6f" stroke-width="6" stroke-linecap="round"/><ellipse cx="184" cy="${sy + 40}" rx="13" ry="6" fill="#6fc79b" transform="rotate(-25 184 ${sy + 40})"/><ellipse cx="216" cy="${sy + 28}" rx="13" ry="6" fill="#6fc79b" transform="rotate(25 216 ${sy + 28})"/>` +
      (bloom
        ? `<g transform="translate(200 ${sy})">${[...Array(12)].map((_, i) => `<ellipse cy="-19" rx="6" ry="13" fill="#ffc933" transform="rotate(${i * 30})"/>`).join("")}<circle r="12" fill="#7a4a21"/><circle r="5" fill="#5a3416"/></g>`
        : `<ellipse cx="200" cy="${sy - 6}" rx="8" ry="11" fill="#8fd3a0"/>`);
  const sk = [...Array(48)]
    .map(
      (_, i) =>
        `<circle class="tk" cx="${(rnd(i + 1) * 400).toFixed(0)}" cy="${(rnd(i + 80) * 125).toFixed(0)}" r="${(0.6 + rnd(i + 7) * 1.4).toFixed(1)}" fill="#fff" style="animation-delay:${(rnd(i) * 3).toFixed(1)}s"/>`,
    )
    .join("");
  const fx = [
      [40, 36, "✦"],
      [110, 70, "✧"],
      [290, 28, "✦"],
      [70, 128, "🦋"],
      [318, 120, "🦋"],
      [150, 24, "☁"],
      [255, 88, "♥"],
      [20, 90, "✿"],
    ]
      .map(
        ([x, y, e]) =>
          `<text class="tk" x="${x}" y="${y}" font-size="13" fill="#fff3c4">${e}</text>`,
      )
      .join(""),
    ff = [
      [60, 170],
      [130, 160],
      [270, 165],
      [340, 150],
    ]
      .map(
        ([x, y], i) =>
          `<circle class="tk" cx="${x}" cy="${y}" r="2.2" fill="#fff59d" style="animation-delay:${i * 0.6}s"/>`,
      )
      .join("");
  const can = `<g transform="translate(250 46)"><rect x="0" y="10" width="26" height="22" rx="5" fill="#9ccbe8" stroke="#6a9bbd" stroke-width="2"/><path d="M26 14q10 0 10 10" stroke="#6a9bbd" stroke-width="3" fill="none"/><path d="M0 16l-14-6v10l14 4z" fill="#9ccbe8"/>${pr ? '<g fill="#7fc4ef"><circle class="dr" cx="-17" cy="20" r="2.5"/><circle class="dr" style="animation-delay:.3s" cx="-20" cy="26" r="2.5"/><circle class="dr" style="animation-delay:.55s" cx="-15" cy="22" r="2.5"/></g>' : ""}</g>`;
  return `<div class="card wide" style="padding:10px;background:#2b2457"><h3 style="color:#fff;margin:2px 6px 6px">🌻 My dream garden</h3><svg viewBox="0 0 400 220" width="100%" role="img" aria-label="night garden with flowers and a sunflower" style="display:block;border-radius:16px"><defs><linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241f55"/><stop offset=".6" stop-color="#6b4f9e"/><stop offset="1" stop-color="#e9a6c8"/></linearGradient></defs><rect width="400" height="220" fill="url(#ng)"/>${sk}<circle cx="345" cy="44" r="28" fill="#ffe9a8" opacity=".25"/><circle cx="345" cy="44" r="18" fill="#fff3c4"/>${fx}<path d="M0 200Q90 150 190 188T400 172V225H0z" fill="#3f7f6b"/><path d="M0 215Q120 180 240 206T400 200V225H0z" fill="#56a384"/>${fl}${sf}${ff}${can}</svg><div style="color:#e9defa;font-size:.85em;padding:6px 8px">${bloom ? "It all bloomed! Everything for today is done 🌻" : tot ? `${dn} of ${tot} done today. Each finished task waters the garden 💧` : "Add tasks, a top 3 or habits to make it grow"} · ${bl} blooms, ${bu} buds</div></div>`;
};

const sel = (id, a, cur) =>
    `<select id="${id}">${a.map((x) => `<option ${x == cur ? "selected" : ""}>${x}</option>`).join("")}</select>`,
  bars = (vs, lb, col) => {
    const mx = Math.max(1, ...vs);
    return `<svg viewBox="0 0 210 80" width="100%">${vs.map((v, i) => `<rect x="${i * 30 + 6}" y="${58 - (v / mx) * 50}" width="20" height="${(v / mx) * 50 + 1}" rx="7" fill="${col}"/><text x="${i * 30 + 16}" y="76" font-size="9" text-anchor="middle" fill="var(--soft)">${lb[i]}</text>`).join("")}</svg>`;
  },
  wkd = () => [...Array(7)].map((_, i) => addDays(td(), i - 6)),
  wl = (ds) =>
    ds.map((d) =>
      new Date(d + "T12:00").toLocaleDateString(undefined, {
        weekday: "narrow",
      }),
    );
V_.acad = function () {
  S.subs = S.subs || [];
  S.study = S.study || {};
  const t = td(),
    as = items("acad"),
    up = as
      .filter((x) => !x.done)
      .sort((a, b) => (a.due || "9").localeCompare(b.due || "9")),
    sn = (id) => (S.subs.find((s) => s.id === id) || { name: "?" }).name,
    w = wkd(),
    sv = w.map((d) => S.study[d] || 0);
  return `<div class="top"><h2>Academics 🎓</h2></div><div class="grid"><div class="card"><h3>Subjects</h3><div class="row"><input id="sn2" placeholder="Add a subject" style="flex:1"><button class="btn" data-a="subadd">+</button></div>${
    S.subs
      .map((s) => {
        const a = as.filter((x) => x.j === s.id);
        return `<div class="item"><span style="flex:1">${esc(s.name)} <span class="muted">${a.filter((x) => x.done).length}/${a.length} done</span></span><button class="btn x" data-a="subdel" data-i="${s.id}">🗑</button></div>`;
      })
      .join("") || '<span class="muted">Add your first subject</span>'
  }</div><div class="card"><h3>Study time</h3><div class="row"><input id="sm" type="number" min="1" placeholder="minutes" style="width:100px"><button class="btn" data-a="study">Log today</button></div><div class="muted">Today: ${S.study[t] || 0} min · last 7 days</div>${bars(sv, wl(w), "#a98bec")}</div></div>
<div class="card"><h3>Add assignment, exam or project</h3><div class="row">${S.subs.length ? `<select id="as2">${S.subs.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select>` : '<span class="muted">Add a subject first</span>'}<input id="at2" placeholder="What is it?" style="flex:1;min-width:140px"><input type="date" id="ad2">${sel("ak2", ["assignment", "exam", "project", "other"])}<button class="btn" data-a="acadd">Add</button></div></div>
<div class="card"><h3>Coming up</h3>${up.map((x) => `<div class="item"><input type="checkbox" data-a="idone" data-i="${x.id}"><div style="flex:1">${esc(x.title)} <span class="tag">${esc(sn(x.j))}</span><span class="tag">${x.kind}</span></div><span class="muted">${x.due ? x.due + " (" + dd(x.due, t) + "d)" : ""}</span><button class="btn x" data-a="del" data-i="${x.id}">🗑</button></div>`).join("") || '<span class="muted">Nothing pending ☁</span>'}</div>`;
};
V_.health = function () {
  S.health = S.health || {};
  const t = td(),
    w = wkd(),
    sl = w.map((d) => +S.health[d]?.sleep || 0),
    ac = w.map((d) => +S.health[d]?.act || 0),
    ap = items("appt").sort((a, b) => a.date.localeCompare(b.date));
  return `<div class="top"><h2>Health 💗</h2></div><div class="card"><h3>Today's check-in</h3><div class="row"><input type="date" id="hd" value="${t}"><input id="hs" type="number" step="0.5" min="0" placeholder="sleep (hours)" style="width:130px" value="${S.health[t]?.sleep || ""}"><input id="ha" type="number" min="0" placeholder="activity (min)" style="width:130px" value="${S.health[t]?.act || ""}"></div><textarea id="hn2" placeholder="How is your body feeling? Notes…" style="min-height:60px">${esc(S.health[t]?.note)}</textarea><button class="btn" data-a="hsave">Save</button><p class="muted">Your own record, with no targets set for you.</p></div><div class="grid"><div class="card"><h3>😴 Sleep, last 7 days</h3>${bars(sl, wl(w), "#a98bec")}</div><div class="card"><h3>🏃 Activity (min)</h3>${bars(ac, wl(w), "#6fc79b")}</div></div><div class="card"><h3>Appointments</h3><div class="row"><input id="apt" placeholder="Doctor, dentist, check-up…" style="flex:1"><input type="date" id="apd"><button class="btn" data-a="apadd">+</button></div>${ap.map((x) => `<div class="item"><span style="flex:1">🩺 ${esc(x.title)}</span><span class="muted">${x.date}</span><button class="btn x" data-a="del" data-i="${x.id}">🗑</button></div>`).join("") || '<span class="muted">None yet</span>'}</div>`;
};
V_.content = function () {
  const l = items("idea")
    .filter((i) => i.plat == cPl)
    .sort((a, b) => STG.indexOf(a.stage) - STG.indexOf(b.stage));
  return `<div class="top"><h2>Content 🎬</h2></div><div class="tabs"><button class="tab ${cPl == "yt" ? "on" : ""}" data-a="cpl" data-i="yt">▶ YouTube</button><button class="tab ${cPl == "ig" ? "on" : ""}" data-a="cpl" data-i="ig">📸 Instagram</button></div><div class="card"><div class="row"><input id="ct" placeholder="Content idea" style="flex:1;min-width:160px"><input id="cf" placeholder="format (video, reel…)" size="14">${sel("cs", STG)}<input type="date" id="cdt" title="post date"></div><textarea id="cb" placeholder="Hook, script notes, links…" style="min-height:60px"></textarea><button class="btn" data-a="idadd">Add idea</button></div><div class="row">${STG.map((s) => `<span class="tag">${s}: ${l.filter((i) => i.stage == s).length}</span>`).join("")}</div><div class="grid">${l.map((i) => `<div class="card"><b>${esc(i.title)}</b> ${i.fmt ? `<span class="tag">${esc(i.fmt)}</span>` : ""}<div class="row"><select data-a="stage" data-i="${i.id}">${STG.map((s) => `<option ${s == i.stage ? "selected" : ""}>${s}</option>`).join("")}</select>${i.date ? `<span class="muted">📅 ${i.date}</span>` : ""}</div><div style="white-space:pre-wrap" class="muted">${esc(i.body)}</div>${(i.tasks || []).map((k, n) => `<div class="item ${k.done ? "done" : ""}"><input type="checkbox" ${k.done ? "checked" : ""} data-a="itdone" data-i="${i.id}|${n}"><span class="tx" style="flex:1">${esc(k.t)}</span><button class="btn x" data-a="itdel" data-i="${i.id}|${n}">✕</button></div>`).join("")}<div class="row"><input id="it_${i.id}" placeholder="Add a task for this idea" style="flex:1"><button class="btn s" data-a="itadd" data-i="${i.id}">+</button><button class="btn x" data-a="del" data-i="${i.id}">🗑</button></div></div>`).join("") || '<p class="muted">No ideas yet. Start with one ✨</p>'}</div>`;
};
V_.money = function () {
  const l = items("money")
      .filter((i) => i.date.slice(0, 7) == MM)
      .sort((a, b) => b.date.localeCompare(a.date)),
    sm = (L, k) => L.filter((i) => i.kind == k).reduce((s, i) => s + i.amt, 0),
    inc = sm(l, "in"),
    out = sm(l, "out"),
    all = items("money"),
    srcs = [...new Set(all.map((i) => i.src).filter(Boolean))],
    by = {};
  l.filter((i) => i.kind == "in").forEach(
    (i) => (by[i.src || "other"] = (by[i.src || "other"] || 0) + i.amt),
  );
  const ms = [...Array(6)].map((_, i) => {
      const d = new Date(+MM.slice(0, 4), +MM.slice(5) - 1 - 5 + i, 1);
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    }),
    vi = ms.map((m) =>
      sm(
        all.filter((x) => x.date.slice(0, 7) == m),
        "in",
      ),
    ),
    vo = ms.map((m) =>
      sm(
        all.filter((x) => x.date.slice(0, 7) == m),
        "out",
      ),
    ),
    mx = Math.max(1, ...vi, ...vo);
  const ch = `<svg viewBox="0 0 210 90" width="100%">${ms.map((m, i) => `<rect x="${i * 34 + 4}" y="${66 - (vi[i] / mx) * 58}" width="13" height="${(vi[i] / mx) * 58 + 1}" rx="5" fill="#6fc79b"/><rect x="${i * 34 + 18}" y="${66 - (vo[i] / mx) * 58}" width="13" height="${(vo[i] / mx) * 58 + 1}" rx="5" fill="#f5a56a"/><text x="${i * 34 + 17}" y="82" font-size="8" text-anchor="middle" fill="var(--soft)">${new Date(m + "-01T12:00").toLocaleString(undefined, { month: "short" })}</text>`).join("")}</svg>`;
  return `<div class="top"><h2>Money 💰</h2><button class="btn s" data-a="mmov" data-i="-1">‹</button><b>${new Date(MM + "-01T12:00").toLocaleString(undefined, { month: "long", year: "numeric" })}</b><button class="btn s" data-a="mmov" data-i="1">›</button></div><div class="grid"><div class="card"><div class="muted">Earned</div><div class="hand" style="font-size:2.2em">${inr(inc)}</div></div><div class="card"><div class="muted">Spent</div><div class="hand" style="font-size:2.2em">${inr(out)}</div></div><div class="card"><div class="muted">Left this month</div><div class="hand" style="font-size:2.2em">${inr(inc - out)}</div></div></div>
<div class="card"><div class="row"><input type="date" id="md" value="${td()}"><select id="mk"><option value="in">earned</option><option value="out">spent</option></select><input id="ma" type="number" min="0" placeholder="amount ${CUR}" style="width:120px"><input id="mw" list="ml" placeholder="work / source (brand deal, tuition…)" style="flex:1;min-width:160px"><datalist id="ml">${srcs.map((s) => `<option>${esc(s)}`).join("")}</datalist></div><div class="row"><input id="mn" placeholder="note" style="flex:1"><button class="btn" data-a="madd">Add</button></div></div>
<div class="grid"><div class="card"><h3>Last 6 months</h3>${ch}<div class="muted">green earned · orange spent</div></div><div class="card"><h3>Earned by work</h3>${
    Object.entries(by)
      .sort((a, b) => b[1] - a[1])
      .map(
        ([k, v]) =>
          `<div class="muted">${esc(k)} · ${inr(v)}</div><div class="bar"><i style="width:${(v / inc) * 100}%"></i></div>`,
      )
      .join("") || '<span class="muted">Nothing yet this month</span>'
  }</div></div><div class="card">${l.map((i) => `<div class="item"><span>${i.kind == "in" ? "🟢" : "🟠"}</span><div style="flex:1">${esc(i.src)} <span class="muted">${esc(i.body)}</span></div><b>${inr(i.amt)}</b><span class="muted">${i.date.slice(5)}</span><button class="btn x" data-a="del" data-i="${i.id}">🗑</button></div>`).join("") || '<span class="muted">No entries this month</span>'}</div>`;
};
NAV.splice(
  7,
  0,
  ["acad", "🎓 Academics"],
  ["content", "🎬 Content"],
  ["money", "💰 Money"],
  ["health", "💗 Health"],
);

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

const WN = {
  welcome: "Welcome",
  minical: "My Mini Calendar",
  garden: "My Little Garden",
  tasks: "Today’s Tasks & Bouquet",
  hl: "Today’s Highlights",
  grat: "Gratitude Corner",
  goals: "My Goals",
  aff: "Affirmations",
  quick: "Quick Access",
};
const hwInit = () => {
  if (!S.hw)
    S.hw = [
      ["welcome", 2],
      ["minical", 2],
      ["garden", 1],
      ["tasks", 2],
      ["hl", 1],
      ["grat", 1],
      ["goals", 1],
      ["aff", 1],
      ["quick", 2],
    ].map(([id, s]) => ({ id, show: 1, size: s, col: "" }));
};
const WG = {
  welcome() {
    const h = new Date().getHours(),
      gr =
        S.greetTxt ||
        (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening") +
          ", " +
          S.name +
          "!";
    return `<div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:14px"><div style="text-align:center;flex:none"><img src="${S.pic || "./assets/polaroid.svg"}" alt="Appu as a child" style="width:96px;height:96px;object-fit:cover;border-radius:18px;border:3px solid #fff;box-shadow:0 4px 12px rgba(150,100,140,.25)"><div><button class="btn x" data-a="pic">change photo</button><input type="file" accept="image/*" id="picin" hidden></div></div><div style="flex:1;min-width:0"><div class="muted">${new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div><div class="hh" style="font-size:2.3em;line-height:1">${esc(gr)}</div><div class="hand" style="font-size:1.2em;line-height:1.15;margin-top:6px;white-space:pre-line">${esc(S.wmsg || WMSG)}</div><div class="row"><button class="btn x" data-a="wgreet">✎ greeting</button><button class="btn x" data-a="wmsg">✎ message</button></div></div></div>`;
  },
  minical() {
    const wk0 = addDays(cd, -new Date(cd + "T12:00").getDay()),
      days = [...Array(7)].map((_, i) => addDays(wk0, i)),
      t = td();
    return `<h3>🗓️ My Mini Calendar</h3><div class="row"><button class="btn x" data-a="mc" data-i="y-1">«y</button><button class="btn x" data-a="mc" data-i="m-1">«m</button><button class="btn x" data-a="mc" data-i="w-1">‹ week</button><b style="flex:1;text-align:center">${new Date(cd + "T12:00").toLocaleString(undefined, { month: "long", year: "numeric" })}</b><button class="btn x" data-a="mc" data-i="w1">week ›</button><button class="btn x" data-a="mc" data-i="m1">m»</button><button class="btn x" data-a="mc" data-i="y1">y»</button><input type="date" data-a="mcj" value="${cd}" aria-label="jump to date"></div><div class="cal">${days
      .map((d) => {
        const n = dayCount(d),
          bd = S.dates.some((x) => dmatch(x, d));
        return `<button class="mcell ${d == t ? "t" : ""} ${d == cd ? "sel" : ""}" data-a="cday" data-i="${d}" style="${bd ? "background:#ffe0ec" : ""}"><div class="muted">${new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "short" })}</div><b>${+d.slice(8)}</b><div class="dot">${"●".repeat(Math.min(n, 4))}${bd ? "🎂" : ""}</div></button>`;
      })
      .join("")}</div>${dayInfo(cd)}`;
  },
  garden() {
    const done = items("task")
        .filter((x) => x.done)
        .sort(
          (a, b) =>
            (a.doneOn || "").localeCompare(b.doneOn || "") ||
            a.created - b.created,
        ),
      n = done.length,
      fl = done
        .slice(-42)
        .map((x, i) => {
          const h = hashN(x.id),
            px = 10 + ((i * 37 + (h % 11)) % 280),
            b = 118 - (i % 3) * 8,
            hh = 22 + (h % 18),
            y = b - hh;
          return `<g class="sw" style="animation-delay:${(i % 7) * 0.5}s"><path d="M${px} ${b}V${y}" stroke="#4fae6f" stroke-width="1.8"/><ellipse cx="${px + 4}" cy="${(b - hh * 0.4).toFixed(1)}" rx="4" ry="1.8" fill="#6fc79b" transform="rotate(25 ${px + 4} ${(b - hh * 0.4).toFixed(1)})"/>${bloomAt(px, y, h, 1)}</g>`;
        })
        .join("");
    return `<h3>🌻 My Little Garden <span class="tag">${n} flowers</span></h3><svg viewBox="0 0 300 130" width="100%" role="img" aria-label="garden with a flower for every finished task" style="border-radius:14px;display:block"><defs><linearGradient id="gs2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9ee"/><stop offset="1" stop-color="#fff1e6"/></linearGradient></defs><rect width="300" height="130" fill="url(#gs2)"/><g class="drift"><ellipse cx="50" cy="20" rx="20" ry="7" fill="#fff"/><ellipse cx="66" cy="16" rx="12" ry="6" fill="#fff"/></g><path d="M0 112Q80 98 160 110T300 104V130H0z" fill="#a7dfb4"/><path d="M0 124Q100 110 200 122T300 118V130H0z" fill="#86cf9c"/>${fl}<text class="bf" x="30" y="60" font-size="13">🦋</text><text class="tk" x="250" y="30" font-size="10" fill="#ffb84d">✦</text><text class="tk" x="120" y="40" font-size="9" fill="#e87aa5" style="animation-delay:1s">✦</text></svg><div class="muted">${n ? "Every finished task grows a flower, and they stay here 🌷" : "Finish a task to grow your first flower 🌱"}</div>`;
  },
  tasks() {
    const t = td(),
      l = items("task")
        .filter(
          (x) =>
            x.due === t || x.doneOn === t || (!x.done && (!x.due || x.due < t)),
        )
        .sort((a, b) => a.done - b.done),
      dn = l.filter((x) => x.done).length,
      pc = l.length ? Math.round((dn / l.length) * 100) : 0,
      ws = bqW || wkStart();
    return `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))"><div><h3>☑ Today’s tasks</h3><div class="bar"><i style="width:${pc}%"></i></div><div class="muted">${pc}% done · ${dn}/${l.length}</div>${
      l
        .slice(0, 7)
        .map(
          (x, i) =>
            `<div class="item ${x.done ? "done" : ""}"><input type="checkbox" ${x.done ? "checked" : ""} data-a="tdone" data-i="${x.id}"><span class="tx" style="flex:1">${esc(x.title)}</span><span class="fi ${x.done ? "bl" : ""}">${x.done ? FL[i % 5] : "🌱"}</span></div>`,
        )
        .join("") || '<span class="muted">Nothing due ☁</span>'
    }<div class="row"><input id="tq" placeholder="Add a task" style="flex:1;min-width:0"><button class="btn" data-a="tquick">+</button></div><button class="btn x" data-a="nav" data-i="tasks">Open To-do List ›</button></div><div><h3>💐 Weekly bouquet</h3>${bqSVG(ws, 150)}<div class="muted">${bqLabel(ws)}</div>${bqW ? '<button class="btn x" data-a="bqnow">↩ this week</button>' : ""}<div class="row" style="gap:2px">${prevWeeks()
      .map(
        (w) =>
          `<button class="btn x" title="week of ${w}" data-a="bqw" data-i="${w}">${bqSVG(w, 44)}</button>`,
      )
      .join("")}</div></div></div>`;
  },
  hl() {
    S.hl2 = S.hl2 || {};
    const d = hlD,
      e =
        S.hl2[d] ||
        (S.hl && typeof S.hl[d] == "string" ? { special: S.hl[d] } : {}),
      F = [
        ["special", "What made today special?"],
        ["moment", "My favourite moment"],
        ["done", "Something I accomplished"],
        ["smile", "Something that made me smile"],
        ["note", "A short note"],
      ];
    return `<h3>✨ Today’s Highlights</h3><div class="row"><input type="date" data-a="hld" value="${d}" aria-label="highlight date"></div>${F.map(([k, p]) => `<div class="row" style="margin:4px 0"><input id="hl_${k}" placeholder="${p}" value="${esc(e[k])}" style="flex:1;min-width:0"></div>`).join("")}<button class="btn" data-a="hl2save">Save</button><div class="muted" style="margin-top:6px">${Object.keys(
      S.hl2,
    )
      .sort()
      .reverse()
      .slice(0, 3)
      .map(
        (x) =>
          `<div><button class="btn x" data-a="hld" data-i="${x}">${x}</button> ${esc(S.hl2[x].special || S.hl2[x].moment || "")}</div>`,
      )
      .join("")}</div>`;
  },
  grat() {
    const l = items("journal")
      .filter((i) => i.j === "Gratitude")
      .sort((a, b) => b.created - a.created)
      .slice(0, 4);
    return `<h3>♡ Gratitude Corner</h3><div class="muted">Three little things I appreciate today</div>${[1, 2, 3].map((n) => `<div class="row" style="margin:4px 0"><input id="gr${n}" placeholder="${n}. I’m grateful for…" style="flex:1;min-width:0"></div>`).join("")}<button class="btn" data-a="gratsave">Save</button>${l.map((x) => `<div class="muted">${x.date} · ${esc(x.body)}</div>`).join("")}<button class="btn x" data-a="gotoGrat">View all ›</button>`;
  },
  goals() {
    const g = items("goal").filter((x) => !x.done),
      pin = g.filter((x) => x.home),
      l = (pin.length ? pin : g).slice(0, 5);
    return `<h3>🌷 My Goals</h3>${l.map((x) => `<div style="margin:6px 0">${esc(x.title)} <span class="tag">${x.hz || "long-term"}</span><div class="bar"><i style="width:${x.prog || 0}%"></i></div><span class="muted">${x.prog || 0}%</span></div>`).join("") || '<span class="muted">Add goals in Self-care & Goals ♥</span>'}<button class="btn x" data-a="goSelf">Open Self-care & Goals ›</button>`;
  },
  aff() {
    S.affc = S.affc || [];
    S.favq = S.favq || [];
    const all = [...AFF, ...QUOTES, ...S.affc],
      cur = all[(affI ?? dayIdx()) % all.length],
      fav = S.favq.includes(cur);
    return `<h3>🌸 Affirmations & Inspiration</h3><div class="hand" style="font-size:1.5em;line-height:1.1">“${esc(cur)}”</div><div class="row"><button class="btn s" data-a="affn">next ✿</button><button class="btn s" data-a="affav">${fav ? "♥ saved" : "♡ save"}</button></div><div class="row"><input id="affin" placeholder="Write your own message" style="flex:1;min-width:0"><button class="btn" data-a="affadd">+</button></div>${S.favq
      .slice(-3)
      .map((x) => `<div class="muted">♥ ${esc(x)}</div>`)
      .join("")}`;
  },
  quick() {
    S.qa = S.qa || [
      "tasks",
      "selfcare",
      "calendar",
      "ach",
      "acad",
      "content",
      "health",
      "cycle",
      "notes",
      "insights",
      "search",
      "space",
    ];
    const nm = (k) =>
      (S.qn && S.qn[k]) || (NAV.find((n) => n[0] == k) || [0, k])[1];
    return `<h3>💫 Quick Access</h3><div class="row">${S.qa.map((k) => `<span style="display:inline-flex"><button class="btn s" data-a="nav" data-i="${k}">${esc(nm(k))}</button>${hv ? `<button class="btn x" data-a="qren" data-i="${k}">✎</button><button class="btn x" data-a="qrm" data-i="${k}">✕</button>` : ""}</span>`).join("")}</div>${
      hv
        ? `<div class="row"><select id="qadd">${NAV.filter(
            (n) => !S.qa.includes(n[0]),
          )
            .map((n) => `<option value="${n[0]}">${esc(n[1])}</option>`)
            .join(
              "",
            )}</select><button class="btn s" data-a="qaddb">Add shortcut</button></div>`
        : ""
    }`;
  },
};
const wrapW = (w) => {
  const c =
      w.type == "custom"
        ? `<h3>${esc(w.title)}</h3><textarea id="cw_${w.id}" placeholder="Write here…" style="min-height:90px">${esc(w.text)}</textarea><button class="btn" data-a="cwsave" data-i="${w.id}">Save</button>`
        : (WG[w.id] || (() => ""))(),
    bg = w.col
      ? `background:${w.col}`
      : w.id == "welcome"
        ? "background:linear-gradient(135deg,#ffe3ef,#fff2cc 55%,#e3f6e8)"
        : "",
    tb = hv
      ? `<div class="wt"><button data-a="wmv" data-i="${w.id}|-1">↑</button><button data-a="wmv" data-i="${w.id}|1">↓</button><button data-a="wsz" data-i="${w.id}">${w.size == 2 ? "make narrow" : "make wide"}</button><select data-a="wcol" data-i="${w.id}" aria-label="widget colour">${[
          ["", "default"],
          ["var(--yel)", "yellow"],
          ["var(--mint)", "mint"],
          ["var(--peach)", "peach"],
          ["var(--lav)", "lavender"],
          ["#ffd6e5", "pink"],
          ["#ffd9d0", "coral"],
        ]
          .map(
            ([v, n]) =>
              `<option value="${v}" ${w.col == v ? "selected" : ""}>${n}</option>`,
          )
          .join(
            "",
          )}</select><button data-a="wshow" data-i="${w.id}">${w.show ? "hide" : "show"}</button>${w.type == "custom" ? `<button data-a="wdel" data-i="${w.id}">delete</button>` : ""}</div>`
      : "";
  return `<div class="card ${w.size == 2 ? "w2" : ""}" data-wid="${w.id}" style="${bg}${w.show ? "" : ";opacity:.5"}">${tb}${c}</div>`;
};
V_.home = function () {
  ens();
  hwInit();
  return (
    remBanner() +
    `<div class="top"><span style="flex:1"></span>${hv ? '<button class="btn s" data-a="cwadd">+ custom widget</button>' : ""}<button class="btn s" data-a="hedit">${hv ? "✓ Done customizing" : "✎ Customize home"}</button></div>${hv ? '<p class="muted">Drag widgets to rearrange them, or use the arrows. Hidden widgets stay here so you can show them again.</p>' : ""}<div class="wg">${S.hw
      .filter((w) => hv || w.show)
      .map(wrapW)
      .join("")}</div>`
  );
};
const trow = (x) =>
  `<div class="card" style="margin:6px 0;padding:10px"><div class="item ${x.done ? "done" : ""}" style="border:0;padding:0"><input type="checkbox" ${x.done ? "checked" : ""} data-a="tdone" data-i="${x.id}"><span class="fi ${x.done ? "bl" : ""}">${x.done ? "🌸" : "🌱"}</span><div style="flex:1"><span class="tx">${esc(x.title)}</span>${x.time ? `<span class="tag">⏰ ${x.time}</span>` : ""}${x.pr && x.pr != "medium" ? `<span class="tag">${x.pr}</span>` : ""}${x.cat ? `<span class="tag">${esc(x.cat)}</span>` : ""}${x.rep && x.rep != "none" ? `<span class="tag">↻ ${x.rep}</span>` : ""}${x.body ? `<div class="muted">${esc(x.body)}</div>` : ""}</div><button class="btn x" data-a="tmove" data-i="${x.id}" title="Move to tomorrow">→</button><button class="btn x" data-a="tedit" data-i="${x.id}">✎</button><button class="btn x" data-a="del" data-i="${x.id}">🗑</button></div>${(x.sub || []).map((k, n) => `<div class="item ${k.done ? "done" : ""}" style="margin-left:28px"><input type="checkbox" ${k.done ? "checked" : ""} data-a="stdone" data-i="${x.id}|${n}"><span class="tx" style="flex:1">${esc(k.t)}</span><button class="btn x" data-a="stdel" data-i="${x.id}|${n}">✕</button></div>`).join("")}<div class="row" style="margin-left:28px"><input id="st_${x.id}" placeholder="+ subtask or checklist item" style="flex:1;min-width:0"><button class="btn x" data-a="stadd" data-i="${x.id}">+</button></div></div>`;
V_.tasks = function () {
  ens();
  const t = td(),
    d = tdD,
    all = items("task"),
    nav = `<div class="row"><button class="btn x" data-a="tdn" data-i="y-1">«y</button><button class="btn x" data-a="tdn" data-i="m-1">«m</button><button class="btn x" data-a="tdn" data-i="w-1">‹w</button><button class="btn x" data-a="tdn" data-i="d-1">‹d</button><input type="date" data-a="tdj" value="${d}" aria-label="select date"><button class="btn x" data-a="tdn" data-i="d1">d›</button><button class="btn x" data-a="tdn" data-i="w1">w›</button><button class="btn x" data-a="tdn" data-i="m1">m»</button><button class="btn x" data-a="tdn" data-i="y1">y»</button><button class="btn s" data-a="tdn" data-i="t0">today</button></div>`,
    tabs = `<div class="tabs"><button class="tab ${tdTab == "day" ? "on" : ""}" data-a="tdtab" data-i="day">📅 By date</button><button class="tab ${tdTab == "history" ? "on" : ""}" data-a="tdtab" data-i="history">🌸 Task history</button></div>`;
  if (tdTab == "history") {
    const L = all
      .filter((x) => x.done)
      .sort((a, b) => (b.doneOn || "").localeCompare(a.doneOn || ""));
    return `<div class="top"><h2>To-do List ☑️</h2></div>${tabs}${L.map((x) => `<div class="item done"><span class="fi bl">🌸</span><span class="tx" style="flex:1">${esc(x.title)}</span><span class="muted">${x.doneOn || ""}</span></div>`).join("") || '<p class="muted">Nothing completed yet</p>'}`;
  }
  const day = all
      .filter((x) => x.due === d || (!x.due && d === t && !x.done))
      .sort(
        (a, b) =>
          (a.time || "99").localeCompare(b.time || "99") || a.done - b.done,
      ),
    od = d === t ? all.filter((x) => !x.done && x.due && x.due < t) : [],
    dn = day.filter((x) => x.done).length,
    pc = day.length ? Math.round((dn / day.length) * 100) : 0;
  return `<div class="top"><h2>To-do List ☑️</h2></div>${tabs}${nav}<div class="card"><div class="row"><input id="tt" placeholder="New task" style="flex:1;min-width:160px"><input type="date" id="td" value="${d}"><input type="time" id="tm"></div><div class="row"><textarea id="tdesc" placeholder="Description or notes (optional)" style="min-height:50px"></textarea></div><div class="row"><select id="tp"><option value="low">low</option><option value="high">high</option></select><input id="tc" placeholder="category" size="10"><select id="tr"><option value="none">no repeat</option><option>daily</option><option>weekly</option><option>monthly</option></select><button class="btn" data-a="tadd">Add task</button></div></div>${od.length ? `<div class="card"><h3>⚠ Overdue</h3>${od.map(trow).join("")}<button class="btn s" data-a="tmoveall">Move all to today</button></div>` : ""}<div class="card"><h3>${d == t ? "Today" : d} <span class="tag">${pc}% done</span></h3><div class="bar"><i style="width:${pc}%"></i></div>${day.map(trow).join("") || '<p class="muted">No tasks for this day ☁</p>'}</div>`;
};
V_.selfcare = function () {
  return (
    `<div class="top"><h2>Self-care & Goals 🌸</h2></div><div class="tabs"><button class="tab ${scTab == "habits" ? "on" : ""}" data-a="sctab" data-i="habits">🌷 Habits & routines</button><button class="tab ${scTab == "goals" ? "on" : ""}" data-a="sctab" data-i="goals">🎯 Goals</button></div>` +
    (scTab == "habits" ? V_.habits() : V_.goals())
  );
};
V_.calendar = function () {
  ens();
  const first = new Date(cy, cm, 1).getDay(),
    dim = new Date(cy, cm + 1, 0).getDate(),
    t = td(),
    ms = [...Array(12)]
      .map(
        (_, i) =>
          `<option value="${i}" ${i == cm ? "selected" : ""}>${new Date(2000, i).toLocaleString(undefined, { month: "long" })}</option>`,
      )
      .join("");
  let cells = "";
  for (let i = 0; i < first; i++) cells += "<span></span>";
  for (let d = 1; d <= dim; d++) {
    const ds = `${cy}-${String(cm + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      n = dayCount(ds),
      ev = S.items.some(
        (i) => (i.t == "event" || i.t == "appt") && i.date === ds,
      ),
      bd = S.dates.some((x) => dmatch(x, ds));
    cells += `<button class="day ${ds == t ? "t" : ""} ${ds == cd ? "sel" : ""}" data-a="cday" data-i="${ds}" style="${bd ? "background:#ffe0ec" : ev ? "background:#e4f6df" : ""}">${d}<br><span class="dot">${"●".repeat(Math.min(n, 4))}</span>${bd ? "🎂" : ""}</button>`;
  }
  return `<div class="top"><h2>Calendar 🗓️</h2><button class="btn s" data-a="cyr" data-i="-1">‹ year</button><input type="number" id="cyv" value="${cy}" style="width:90px" data-a="cyset"><button class="btn s" data-a="cyr" data-i="1">year ›</button><button class="btn s" data-a="cmo" data-i="-1">‹</button><select data-a="cmset">${ms}</select><button class="btn s" data-a="cmo" data-i="1">›</button><button class="btn s" data-a="ctoday">today</button></div><div class="card"><div class="cal">${"SMTWTFS"
    .split("")
    .map((x) => `<b>${x}</b>`)
    .join(
      "",
    )}${cells}</div><div class="muted">🎂 birthdays · green = plans · dots = things on that day 🦋</div></div>${dayInfo(cd)}`;
};
V_.settings = function () {
  S.look = S.look || { g: {}, p: {} };
  S.presets = S.presets || [];
  const sc = lkScope == "g" ? S.look.g : S.look.p[lkScope] || {},
    pg = NAV.filter((n) => PAL[n[0]]),
    pl = PAL[lkScope] || PAL.home,
    row = (lab, el) =>
      `<label class="row" style="justify-content:space-between"><span>${lab}</span>${el}</label>`,
    so = (k, a) =>
      `<select data-lk="${k}"><option value="">default</option>${a.map((x) => `<option ${sc[k] == x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>`,
    rg = (k, a, b, s) =>
      `<input type="range" data-lk="${k}" min="${a}" max="${b}" step="${s}" value="${sc[k] ?? a}">`,
    co = (k, d) => `<input type="color" data-lk="${k}" value="${sc[k] || d}">`;
  return `<div class="top"><h2>Settings ⚙</h2></div><div class="card"><h3>About me</h3><div class="row"><input id="nm" value="${esc(S.name)}"><button class="btn" data-a="setname">Save name</button></div></div><div class="card"><h3>🎨 Appearance</h3><div class="row">Customize <select data-a="lks"><option value="g">Everywhere</option>${pg.map((n) => `<option value="${n[0]}" ${lkScope == n[0] ? "selected" : ""}>${esc(n[1])}</option>`).join("")}</select></div>${row("Font", so("font", FONTS))}${row("Heading font", so("hfont", FONTS))}${row("Font size", rg("size", 12, 22, 1))}${row("Font weight", so("weight", ["300", "400", "500", "600", "700"]))}${row("Letter spacing", rg("ls", -1, 4, 0.5))}${row("Line spacing", rg("lh", 1.1, 2, 0.1))}${row("Text colour", co("color", "#4a3b52"))}${row("Accent colour", co("a", pl[0]))}${row("Background colour", co("bg", pl[1]))}${row("Card corner roundness", rg("rad", 0, 40, 2))}${row("Border thickness", rg("bw", 0, 6, 1))}${row("Border style", so("bs", ["solid", "dashed", "dotted", "double"]))}${row("Border colour", co("bc", "#e87aa5"))}${row("Card spacing", rg("gap", 6, 30, 2))}<div class="row"><button class="btn s" data-a="lkreset">Reset these</button><button class="btn s" data-a="lkall">Use for every page</button><button class="btn" data-a="lksave">Save as favourite style</button></div>${S.presets.map((p, i) => `<div class="item"><span style="flex:1">${esc(p.name)}</span><button class="btn x" data-a="lkapply" data-i="${i}">apply</button><button class="btn x" data-a="lkdel" data-i="${i}">🗑</button></div>`).join("")}<p class="muted">Changes preview instantly and save automatically.</p></div><div class="card"><h3>Privacy</h3><div class="row"><input id="pn" type="password" placeholder="${S.pin ? "change PIN" : "set a PIN"}" size="8"><button class="btn" data-a="setpin">Save PIN</button>${S.pin ? '<button class="btn s" data-a="nopin">Remove PIN</button>' : ""}</div><p class="muted">The PIN is a casual lock on the screen. Your data itself is private to your account.</p></div><div class="card"><h3>Backup</h3><div class="row"><button class="btn" data-a="exp">Export backup</button><label class="btn s">Import backup<input type="file" accept=".json" id="imp" hidden></label></div><p class="muted">Every change is saved on this device and, when you are signed in, to your private account storage. Hiding a page never deletes its entries, and deleting asks first.</p></div>`;
};
NAV.length = 0;
NAV.push(
  ["home", "🏡 Home"],
  ["tasks", "☑️ To-do List"],
  ["selfcare", "🌸 Self-care & Goals"],
  ["calendar", "🗓️ Calendar"],
  ["ach", "🏆 Achievements"],
  ["acad", "🎓 Academics"],
  ["content", "🎬 Content Creation"],
  ["health", "🌿 Health"],
  ["cycle", "🌷 Cycle Tracker"],
  ["notes", "📝 Notes"],
  ["insights", "🌱 Growth"],
  ["search", "🔎 Find My Date"],
  ["space", "✨ My Space"],
  ["journal", "📖 Diary"],
  ["money", "💰 Money"],
  ["settings", "⚙ Settings"],
);

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function moveW(from, to) {
  const a = S.hw.findIndex((w) => w.id === from),
    b = S.hw.findIndex((w) => w.id === to);
  if (a < 0 || b < 0 || a === b) return;
  const [x] = S.hw.splice(a, 1);
  S.hw.splice(b, 0, x);
  save();
  render();
}
function bindDnD() {
  document.querySelectorAll("[data-wid]").forEach((el) => {
    el.draggable = hv;
    el.ondragstart = (e) => e.dataTransfer.setData("text", el.dataset.wid);
    el.ondragover = (e) => {
      if (hv) e.preventDefault();
    };
    el.ondrop = (e) => {
      e.preventDefault();
      moveW(e.dataTransfer.getData("text"), el.dataset.wid);
    };
  });
}
Object.assign(PAL, {
  home: ["#f7a6c8", "#fff1e8", "#ffe3b8"],
  tasks: ["#8fdcb8", "#eefbea", "#d9f2c2"],
  selfcare: ["#c9a8f5", "#f6eefe", "#ffd9ec"],
  calendar: ["#ffb88a", "#fff4e3", "#ffe0ea"],
  ach: ["#ffd24d", "#fff8dc", "#ffd9c7"],
  acad: ["#ff9db5", "#fff0f3", "#fff0b8"],
  content: ["#f58fc9", "#ffeef8", "#e3d4ff"],
  health: ["#8fd9a0", "#eefaf0", "#fff3b8"],
  cycle: ["#ff9ec0", "#fff0f4", "#ffd9c9"],
  notes: ["#ffdf6b", "#fffbe6", "#ffd9e6"],
  insights: ["#b79cf0", "#f6f0ff", "#ffe1d1"],
  search: ["#d9a8f0", "#fbf0ff", "#ffe5c7"],
  space: ["#cfa8ff", "#f8f0ff", "#d9f5e4"],
  journal: ["#ff9fb8", "#fff2f5", "#ffe9b8"],
  money: ["#a9dc7c", "#f5fbe9", "#ffe9bd"],
  settings: ["#f7a6c8", "#fff1e8", "#ffe3b8"],
  voice: ["#f4a0cf", "#fff0f8", "#e0f5dc"],
});
const DOO = {
  ms: '<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="20" y="30" width="20" height="26" rx="7" fill="#fff4e0"/><rect x="26" y="42" width="8" height="14" rx="4" fill="#c98a5b"/><circle cx="30" cy="36" r="3" fill="#ffd54a"/><path d="M5 34Q30 -6 55 34z" fill="#ff8fb1"/><circle cx="20" cy="22" r="4" fill="#fff"/><circle cx="34" cy="14" r="3.5" fill="#fff"/><circle cx="42" cy="26" r="3" fill="#fff"/></svg>',
  fy: '<svg viewBox="0 0 50 60" aria-hidden="true"><ellipse cx="13" cy="24" rx="10" ry="16" fill="#cdbcff" opacity=".75" transform="rotate(-25 13 24)"/><ellipse cx="37" cy="24" rx="10" ry="16" fill="#cdbcff" opacity=".75" transform="rotate(25 37 24)"/><path d="M25 28L14 52H36z" fill="#f7a6d9"/><circle cx="25" cy="20" r="7" fill="#ffe2cc"/><path d="M18 20Q25 6 32 20Q25 13 18 20z" fill="#8a5a3c"/><path d="M36 30l8-10" stroke="#e8b84a" stroke-width="2"/><text x="39" y="20" font-size="10" fill="#ffc933">✦</text></svg>',
  tl: '<svg viewBox="0 0 30 60" aria-hidden="true"><path d="M15 26V58" stroke="#4fae6f" stroke-width="3"/><path d="M15 50Q4 46 6 38Q13 42 15 50z" fill="#6fc79b"/><path d="M4 20Q3 6 8 2L15 10L22 2Q27 6 26 20Q15 32 4 20z" fill="#ff7da8"/></svg>',
  sf:
    '<svg viewBox="0 0 50 60" aria-hidden="true"><path d="M25 28V58" stroke="#4fae6f" stroke-width="3"/><path d="M25 50Q12 48 12 40Q22 42 25 50z" fill="#6fc79b"/>' +
    [...Array(12)]
      .map(
        (_, i) =>
          `<ellipse cx="25" cy="12" rx="4" ry="9" fill="#ffc933" transform="rotate(${i * 30} 25 22)"/>`,
      )
      .join("") +
    '<circle cx="25" cy="22" r="8" fill="#7a4a21"/></svg>',
  dz:
    '<svg viewBox="0 0 40 60" aria-hidden="true"><path d="M20 24V58" stroke="#4fae6f" stroke-width="3"/>' +
    [...Array(8)]
      .map(
        (_, i) =>
          `<ellipse cx="20" cy="12" rx="3" ry="8" fill="#fff" stroke="#ead6e6" stroke-width=".6" transform="rotate(${i * 45} 20 20)"/>`,
      )
      .join("") +
    '<circle cx="20" cy="20" r="5" fill="#ffd34d"/></svg>',
};
const VINE =
  '<div class="vine" aria-hidden="true">🌿🍃🌸🍃🌼🍃🌿🍃🌷🍃🌿🍃🌻🍃🌿🍃🌸🍃🌿🍃🌼🍃🌿</div>';
const GPATH = () =>
  '<div class="gpath" aria-hidden="true">' +
  [
    DOO.sf,
    DOO.ms,
    DOO.tl,
    DOO.fy,
    DOO.dz,
    DOO.ms,
    DOO.sf,
    DOO.tl,
    DOO.dz,
    DOO.fy,
  ]
    .map(
      (s, i) =>
        `<span class="swy" style="animation-delay:${i * 0.3}s">${s}</span>`,
    )
    .join("") +
  "</div>";
WG.welcome = function () {
  const gr = S.greetTxt || "Dear " + S.name + ",";
  return `<div class="hero"><div class="hero-pic">${S.pic ? `<img class="bg" src="${S.pic}" alt="Appu">` : '<img src="./assets/portrait-cutout.svg" alt="Appu as a child, cut out from the photo background">'}<div class="pathg">${DOO.sf}${DOO.tl}${DOO.ms}</div></div><div class="hero-txt"><div class="washi"></div><div class="muted hand" style="font-size:1.2em">${new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div><div class="hh" style="font-size:2.6em;line-height:1">${esc(gr)}</div><div class="hand" style="font-size:1.25em;white-space:pre-line;line-height:32px">${esc(S.wmsg || WMSG)}</div><div class="row"><button class="btn x" data-a="wgreet">✎ greeting</button><button class="btn x" data-a="wmsg">✎ message</button><button class="btn x" data-a="pic">change photo</button><input type="file" accept="image/*" id="picin" hidden></div></div></div>`;
};

let hD = td(),
  hTab = "day",
  micBad = 0,
  vState = "idle",
  vRec = null,
  vSR = null,
  vBlob = null,
  vUrl = "",
  vTxt = "",
  vChunks = [];
const MEALS = [
    ["bf", "🌅 Breakfast"],
    ["ms", "🍎 Mid-morning snack"],
    ["ln", "🍱 Lunch"],
    ["es", "🍪 Evening snack"],
    ["dn", "🍽️ Dinner"],
    ["bb", "🥛 Before bed"],
  ],
  DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const wsOf = (d) => addDays(d, -((new Date(d + "T12:00").getDay() + 6) % 7));
const canRec = !!(
  navigator.mediaDevices &&
  navigator.mediaDevices.getUserMedia &&
  window.MediaRecorder
);
const idb = () =>
  new Promise((res, rej) => {
    const r = indexedDB.open("dd-audio", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("a");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
const idbPut = async (k, v) => {
  const d = await idb();
  return new Promise((res, rej) => {
    const t = d.transaction("a", "readwrite");
    t.objectStore("a").put(v, k);
    t.oncomplete = res;
    t.onerror = () => rej(t.error);
  });
};
const idbGet = async (k) => {
  const d = await idb();
  return new Promise((res, rej) => {
    const q = d.transaction("a").objectStore("a").get(k);
    q.onsuccess = () => res(q.result);
    q.onerror = () => rej(q.error);
  });
};
const idbDel = async (k) => {
  const d = await idb();
  return new Promise((res) => {
    const t = d.transaction("a", "readwrite");
    t.objectStore("a").delete(k);
    t.oncomplete = res;
  });
};
async function loadAudio() {
  for (const a of document.querySelectorAll("audio[data-aid]")) {
    try {
      const b = await idbGet(a.dataset.aid);
      if (b) a.src = URL.createObjectURL(b);
      else
        a.replaceWith(
          Object.assign(document.createElement("span"), {
            className: "muted",
            textContent: "This recording is saved on another device.",
          }),
        );
    } catch (e) {}
  }
}
function addMics() {
  if (!SR || micBad) return;
  document
    .querySelectorAll(
      "#main textarea,#main input:not([type]),#main input[type=text]",
    )
    .forEach((el) => {
      if (
        el.dataset.mic ||
        el.dataset.a == "srch" ||
        el.hidden ||
        el.id == "vtxt" ||
        el.closest("table")
      )
        return;
      el.dataset.mic = 1;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mic";
      b.textContent = "🎤";
      b.title = "Dictate (speech to text)";
      b.setAttribute("aria-label", "Dictate");
      el.after(b);
      let R = null;
      b.onclick = () => {
        if (R) {
          R.stop();
          return;
        }
        try {
          R = new SR();
          R.lang = navigator.language || "en-IN";
          R.interimResults = false;
          R.onresult = (e) => {
            let s = "";
            for (let i = 0; i < e.results.length; i++)
              s += e.results[i][0].transcript;
            el.value += (el.value ? " " : "") + s;
            el.dispatchEvent(new Event("input", { bubbles: true }));
          };
          R.onerror = (e) => {
            if (
              ["not-allowed", "service-not-allowed", "audio-capture"].includes(
                e.error,
              )
            ) {
              micBad = 1;
              document.querySelectorAll(".mic").forEach((x) => x.remove());
              toast(
                "Voice dictation is blocked in this window, so I removed the mic buttons.",
              );
            } else toast("Voice input stopped: " + e.error);
          };
          R.onend = () => {
            R = null;
            b.classList.remove("rec");
            b.textContent = "🎤";
          };
          b.classList.add("rec");
          b.textContent = "■";
          R.start();
        } catch (x) {
          R = null;
          toast("Voice input is not available here");
        }
      };
    });
}
V_.voice = function () {
  S.vn = S.vn || [];
  return (
    `<div class="top"><h2>Voice Notes 🎙️</h2></div>` +
    (!canRec
      ? `<div class="card"><p>Recording isn’t available in this browser or window, so I’m not showing a record button that wouldn’t work.</p></div>`
      : `<div class="card"><div class="row"><button class="btn" data-a="vstart" ${vState == "rec" ? "disabled" : ""}>● Record</button><button class="btn s" data-a="vstop" ${vState != "rec" ? "disabled" : ""}>■ Stop</button><span class="muted">${vState == "rec" ? "Recording…" : vState == "ready" ? "Recorded. Review it, then save." : "Ready"}</span></div>${vState == "ready" ? `<audio controls src="${vUrl}" style="width:100%"></audio>` : ""}<textarea id="vtxt" placeholder="Transcript appears here when your browser can transcribe. You can edit it.">${esc(vTxt)}</textarea><div class="row"><button class="btn" data-a="vsave" ${vState != "ready" ? "disabled" : ""}>Save recording</button><button class="btn s" data-a="vdisc" ${vState == "idle" ? "disabled" : ""}>Discard</button></div></div>`) +
    `<div class="card"><h3>Saved voice notes</h3>${
      S.vn
        .slice()
        .reverse()
        .map(
          (n) =>
            `<div class="item" style="flex-wrap:wrap"><div style="flex:1;min-width:200px"><div class="muted">${n.date} ${n.time || ""}</div><audio controls data-aid="${n.id}" style="width:100%"></audio><div>${esc(n.text)}</div></div><button class="btn x" data-a="vtask" data-i="${n.id}">→ task</button><button class="btn x" data-a="vnote" data-i="${n.id}">→ note</button><button class="btn x" data-a="vdel" data-i="${n.id}">🗑</button></div>`,
        )
        .join("") || '<span class="muted">None yet</span>'
    }<p class="muted">Audio stays on this device. Transcripts sync with your account.</p></div>`
  );
};
const chk = (k, title, d) => {
  const l = S.hcl.filter((x) => x.k == k),
    c = S.hcd[d] || {},
    dn = l.filter((x) => c[x.id]).length;
  return `<div class="card"><h3>${title} <span class="tag">${dn}/${l.length}</span></h3>${l.map((x) => `<div class="item"><input type="checkbox" ${c[x.id] ? "checked" : ""} data-a="hcdone" data-i="${x.id}"><span style="flex:1">${esc(x.t)}</span><button class="btn x" data-a="hcdel" data-i="${x.id}">🗑</button></div>`).join("") || '<span class="muted">Add your first item</span>'}<div class="row"><input id="hc_${k}" placeholder="Add an item" style="flex:1;min-width:0"><button class="btn s" data-a="hcadd" data-i="${k}">+</button></div></div>`;
};
V_.health = function () {
  S.meals = S.meals || {};
  S.wplan = S.wplan || {};
  S.wat = S.wat || {};
  S.nut = S.nut || {};
  S.hcl = S.hcl || [];
  S.hcd = S.hcd || {};
  const d = hD,
    ws = wsOf(d),
    di = (new Date(d + "T12:00").getDay() + 6) % 7,
    wp = (S.wplan[ws] || {})[di] || {},
    md = S.meals[d] || {},
    T = S.watT || 8,
    w = S.wat[d] || 0;
  const nav = `<div class="row"><button class="btn x" data-a="hdn" data-i="w-1">‹ week</button><button class="btn x" data-a="hdn" data-i="d-1">‹ day</button><input type="date" data-a="hdj" value="${d}" aria-label="date"><button class="btn x" data-a="hdn" data-i="d1">day ›</button><button class="btn x" data-a="hdn" data-i="w1">week ›</button><button class="btn s" data-a="hdn" data-i="t0">today</button></div>`,
    tabs = `<div class="tabs">${[
      ["day", "🍽️ Daily meals"],
      ["week", "📅 Weekly plan"],
      ["nut", "🥑 Nutrition"],
      ["care", "🌿 Care & goals"],
    ]
      .map(
        ([k, l]) =>
          `<button class="tab ${hTab == k ? "on" : ""}" data-a="htab" data-i="${k}">${l}</button>`,
      )
      .join("")}</div>`;
  let body = "";
  if (hTab == "day") {
    const dn = MEALS.filter(([k]) => (md[k] || {}).done).length;
    body = `<div class="card"><h3>💧 Water <span class="tag">${w} of ${T} glasses</span></h3><div class="row"><button class="btn s" data-a="wat" data-i="-1">−</button><button class="btn" data-a="wat" data-i="1">+ glass</button><label class="muted">daily target <input type="number" min="1" max="30" value="${T}" data-a="watt" style="width:70px"></label></div><div class="bar"><i style="width:${Math.min(100, (w / T) * 100)}%"></i></div><div class="muted">Last 7 days: ${[...Array(7)].map((_, i) => S.wat[addDays(d, i - 6)] || 0).join(" · ")}</div></div><div class="card"><h3>Meals <span class="tag">${dn}/6 done</span></h3>${MEALS.map(
      ([k, l]) => {
        const m = md[k] || {};
        return `<div class="card" style="margin:8px 0;box-shadow:none;background:var(--bg)"><div class="row"><b style="flex:1">${l}</b><label><input type="checkbox" ${m.done ? "checked" : ""} data-a="mdone" data-i="${k}"> done</label></div><div class="row"><input id="mp_${k}" placeholder="${esc(wp[k] || "What I plan to eat")}" value="${esc(m.plan)}" style="flex:1;min-width:0"></div><div class="row"><input id="ma_${k}" placeholder="What I actually ate" value="${esc(m.ate)}" style="flex:1;min-width:0"></div><div class="row"><input id="mi_${k}" placeholder="Food items & quantities" value="${esc(m.items)}" style="flex:1;min-width:0"></div><div class="row"><input id="mn_${k}" placeholder="Notes" value="${esc(m.note)}" style="flex:1;min-width:0"><button class="btn s" data-a="msave" data-i="${k}">Save</button></div></div>`;
      },
    ).join("")}</div>`;
  } else if (hTab == "week") {
    const P = S.wplan[ws] || {};
    body = `<div class="card"><h3>Week of ${ws}</h3><div style="overflow-x:auto"><table style="border-collapse:collapse"><tr><th></th>${DAYS.map((x) => `<th class="muted">${x}</th>`).join("")}</tr>${MEALS.map(([k, l]) => `<tr><td class="muted" style="white-space:nowrap;padding-right:6px">${l}</td>${DAYS.map((x, i) => `<td><input id="wp_${i}_${k}" value="${esc((P[i] || {})[k])}" style="width:105px;margin:2px" aria-label="${x} ${l}"></td>`).join("")}</tr>`).join("")}</table></div><button class="btn" data-a="wpsave">Save weekly plan</button><p class="muted">Your weekly plan fills the “what I plan to eat” hints in Daily meals.</p></div>`;
  } else if (hTab == "nut") {
    const L = S.nut[d] || [],
      sm = (k) => L.reduce((s, x) => s + (+x[k] || 0), 0),
      wk = [...Array(7)].map((_, i) =>
        (S.nut[addDays(d, i - 6)] || []).reduce((s, x) => s + (+x.k || 0), 0),
      );
    body = `<div class="card"><h3>Add food</h3><div class="row"><input id="nf" placeholder="Food" style="flex:1;min-width:120px"><input id="nq" placeholder="Quantity" size="8"></div><div class="row"><input id="nk" type="number" placeholder="kcal" style="width:80px"><input id="np" type="number" placeholder="protein g" style="width:90px"><input id="nc" type="number" placeholder="carbs g" style="width:90px"><input id="nfat" type="number" placeholder="fat g" style="width:80px"><button class="btn" data-a="nadd">Add</button></div></div><div class="card"><h3>${d} totals</h3><div class="row"><span class="tag">${sm("k")} kcal</span><span class="tag">protein ${sm("p")} g</span><span class="tag">carbs ${sm("c")} g</span><span class="tag">fat ${sm("f")} g</span></div>${L.map((x) => `<div class="item"><span style="flex:1">${esc(x.name)} <span class="muted">${esc(x.qty)}</span></span><span class="muted">${x.k || 0} kcal</span><button class="btn x" data-a="ndel" data-i="${x.id}">🗑</button></div>`).join("") || '<span class="muted">Nothing logged</span>'}<div class="muted">Calories, last 7 days</div>${bars(wk, wl(wk.map((_, i) => addDays(d, i - 6))), "#f5a56a")}</div>`;
  } else {
    const hg = items("hgoal"),
      ap = items("appt").sort((a, b) => a.date.localeCompare(b.date));
    body = `<div class="grid">${chk("care", "🩺 Daily health-care checklist", d)}${chk("eat", "🥗 Healthy eating habits", d)}</div><div class="card"><h3>🎯 Health goals</h3><div class="row"><input id="hg" placeholder="A health goal" style="flex:1;min-width:0"><button class="btn s" data-a="hgadd">+</button></div>${hg.map((x) => `<div style="margin:8px 0">${esc(x.title)}<div class="row"><input type="range" min="0" max="100" value="${x.prog || 0}" data-a="gprog" data-i="${x.id}" style="flex:1"><b>${x.prog || 0}%</b><button class="btn x" data-a="del" data-i="${x.id}">🗑</button></div></div>`).join("")}</div><div class="card"><h3>🩺 Appointments</h3><div class="row"><input id="apt" placeholder="Doctor, dentist, check-up…" style="flex:1;min-width:0"><input type="date" id="apd"><button class="btn s" data-a="apadd">+</button></div>${ap.map((x) => `<div class="item"><span style="flex:1">${esc(x.title)}</span><span class="muted">${x.date}</span><button class="btn x" data-a="del" data-i="${x.id}">🗑</button></div>`).join("") || '<span class="muted">None yet</span>'}</div>`;
  }
  return `<div class="top"><h2>Health 💗</h2></div>${tabs}${hTab == "care" ? "" : nav}${body}`;
};
NAV.splice(NAV.length - 1, 0, ["voice", "🎙️ Voice Notes"]);

function render() {
  lighten();
  applyLook();
  const L = document.getElementById("lock");
  if (L) L.remove();
  if (locked) {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div id="lock"><div class="hand" style="font-size:3em">Dear Diary ✿</div><input id="lp" type="password" placeholder="PIN"><button class="btn" data-a="unlock">Open</button></div>',
    );
    return;
  }
  $("#side").innerHTML =
    `<h1>Dear Diary ♥</h1><input id="gs" placeholder="🔍 search everything" style="width:100%;margin-bottom:8px" value="${V == "search" ? esc(q) : ""}" data-a="gsearch">${NAV.map(([k, l]) => `<button class="nav ${V == k && !(k == "space" && sub) ? "on" : ""}" data-a="nav" data-i="${k}">${l}</button>`).join("")}${S.sections
      .filter((s) => !s.hidden)
      .map(
        (s) =>
          `<button class="nav ${V == "space" && sub == s.id ? "on" : ""}" data-a="sopen" data-i="${s.id}" style="padding-left:28px">✿ ${esc(s.name)}</button>`,
      )
      .join("")}<p class="muted" id="st" style="margin:12px">${status}</p>`;
  $("#main").innerHTML = VINE + V_[V]() + GPATH();
  addMics();
  bindDnD();
  loadAudio();
}

const A = {
  nav(i) {
    V = i;
    sub = null;
    q = "";
    edit = null;
    render();
  },
  gsearch(i, b) {
    q = b.value;
    if (!q) {
      V = "home";
    } else V = "search";
    const s = $("#main");
    s.innerHTML = V_[V]();
  },
  srch(i, b) {
    q = b.value;
    const p = b.selectionStart;
    render();
    const n = document.querySelector("[data-a=srch]");
    if (n) {
      n.focus();
      n.setSelectionRange(p, p);
    }
  },
  unlock() {
    if (hash(val("lp")) === S.pin) {
      locked = false;
      $("#lock").remove();
      render();
    } else alert("Wrong PIN");
  },
  qdump() {
    const t = val("qd");
    if (!t) return;
    if (!S.journals.includes("Brain Dump")) S.journals.push("Brain Dump");
    add({ t: "journal", j: "Brain Dump", title: "", body: t });
    render();
  },
  jtab(i) {
    sub = i;
    edit = null;
    render();
  },
  jnew() {
    const n = prompt("Name your new journal");
    if (n && !S.journals.includes(n)) {
      S.journals.push(n);
      sub = n;
      save();
      render();
    }
  },
  jren() {
    const n = prompt("Rename journal", sub);
    if (n && n !== sub) {
      S.items.forEach((i) => {
        if (i.t == "journal" && i.j == sub) i.j = n;
      });
      S.journals[S.journals.indexOf(sub)] = n;
      sub = n;
      save();
      render();
    }
  },
  jdel() {
    if (
      confirm(
        "Remove this tab? Entries are kept, and adding a journal with the same name brings them back.",
      )
    ) {
      S.journals = S.journals.filter((j) => j !== sub);
      sub = null;
      save();
      render();
    }
  },
  jsave() {
    const b = val("jb");
    if (!b && !val("jt")) return;
    if (edit) {
      Object.assign(find(edit), {
        date: val("jd"),
        title: val("jt"),
        body: $("#jb").value,
      });
    } else
      add({
        t: "journal",
        j: sub,
        date: val("jd") || td(),
        title: val("jt"),
        body: $("#jb").value,
      });
    edit = null;
    save();
    render();
  },
  jedit(i) {
    edit = i;
    render();
    scrollTo(0, 0);
  },
  cancel() {
    edit = null;
    render();
  },
  del(i) {
    if (confirm("Delete this permanently? This cannot be undone.")) {
      S.items = S.items.filter((x) => x.id !== i);
      save();
      render();
    }
  },
  tadd() {
    const t = val("tt");
    if (!t) return;
    add({
      t: "task",
      title: t,
      due: val("td"),
      pr: val("tp"),
      cat: val("tc"),
      rep: val("tr"),
      body: "",
    });
    render();
  },
  tdone(i) {
    const t = find(i);
    t.done = !t.done;
    t.doneOn = t.done ? td() : "";
    if (t.done && t.rep && t.rep != "none") {
      const n = t.rep == "daily" ? 1 : t.rep == "weekly" ? 7 : 30;
      add({
        t: "task",
        title: t.title,
        due: addDays(t.due || td(), n),
        pr: t.pr,
        cat: t.cat,
        rep: t.rep,
        body: "",
      });
    }
    save();
    render();
  },
  tmove(i) {
    const t = find(i);
    t.due = addDays(td(), 1);
    save();
    render();
  },
  tedit(i) {
    const t = find(i),
      n = prompt("Edit task", t.title);
    if (n) {
      t.title = n;
      const d = prompt("Due date (YYYY-MM-DD, blank for none)", t.due || "");
      if (d !== null) t.due = d;
      save();
      render();
    }
  },
  tfil(i, b) {
    fTask = b.value;
    render();
  },
  hadd() {
    const n = val("hn");
    if (!n) return;
    S.habits.push({ id: uid8(), name: n, log: {}, start: td() });
    save();
    render();
  },
  hlog(i, b) {
    const h = S.habits.find((x) => x.id === i);
    if (b.checked) h.log[b.dataset.d] = 1;
    else delete h.log[b.dataset.d];
    save();
    render();
  },
  hpause(i) {
    const h = S.habits.find((x) => x.id === i);
    h.paused = !h.paused;
    save();
    render();
  },
  harch(i) {
    const h = S.habits.find((x) => x.id === i);
    h.arch = !h.arch;
    save();
    render();
  },
  hdel(i) {
    if (confirm("Delete this habit and its history permanently?")) {
      S.habits = S.habits.filter((x) => x.id !== i);
      save();
      render();
    }
  },
  gadd() {
    const t = val("gt");
    if (!t) return;
    add({
      t: "goal",
      title: t,
      body: val("gb"),
      due: val("gd"),
      hz: val("gh"),
      prog: 0,
    });
    render();
  },
  gprog(i, b) {
    find(i).prog = +b.value;
    save();
    b.nextElementSibling.textContent = b.value + "%";
  },
  gdone(i) {
    const g = find(i);
    g.done = !g.done;
    if (g.done) g.prog = 100;
    save();
    render();
  },
  garch(i) {
    find(i).arch = true;
    save();
    render();
  },
  cday(i) {
    cd = i;
    render();
  },
  cyr(i) {
    cy += +i;
    render();
  },
  cyset(i, b) {
    cy = +b.value || cy;
    render();
  },
  cmset(i, b) {
    cm = +b.value;
    render();
  },
  cadd() {
    const t = val("ce");
    if (t) {
      add({ t: "event", title: t, date: cd, body: "" });
      render();
    }
  },
  aadd() {
    const t = val("at");
    if (t) {
      add({ t: "ach", title: t, date: val("ad") || td(), body: val("ab") });
      render();
    }
  },
  sadd() {
    const n = val("sn");
    if (n) {
      S.sections.push({ id: uid8(), name: n });
      save();
      render();
    }
  },
  sopen(i) {
    sub = i || null;
    V = "space";
    render();
  },
  sren(i) {
    const s = S.sections.find((x) => x.id === i),
      n = prompt("Rename", s.name);
    if (n) {
      s.name = n;
      save();
      render();
    }
  },
  shide(i) {
    const s = S.sections.find((x) => x.id === i);
    s.hidden = !s.hidden;
    save();
    render();
  },
  sup(i) {
    const k = S.sections.findIndex((x) => x.id === i);
    if (k > 0) {
      [S.sections[k - 1], S.sections[k]] = [S.sections[k], S.sections[k - 1]];
      save();
      render();
    }
  },
  sdel(i) {
    if (
      confirm(
        'Permanently delete this page AND everything in it? Use "hide" to keep your data.',
      )
    ) {
      S.sections = S.sections.filter((x) => x.id !== i);
      S.items = S.items.filter((x) => x.j !== i);
      save();
      render();
    }
  },
  siadd() {
    const t = val("st1");
    if (t || val("sb")) {
      add({
        t: "space",
        j: sub,
        title: t,
        body: $("#sb").value,
        date: val("sd") || td(),
      });
      render();
    }
  },
  idone(i) {
    const x = find(i);
    x.done = !x.done;
    save();
    render();
  },
  setname() {
    S.name = val("nm") || "Appu";
    save();
    render();
  },
  setcol() {
    S.a = $("#ca").value;
    S.bg = $("#cb").value;
    save();
    render();
  },
  resetcol() {
    S.a = DEF.a;
    S.bg = DEF.bg;
    document.documentElement.style.removeProperty("--bg");
    save();
    render();
  },
  card(i, b) {
    S.cards[i] = b.checked ? 1 : 0;
    save();
  },
  setpin() {
    const p = val("pn");
    if (p) {
      S.pin = hash(p);
      save();
      render();
      alert("PIN saved");
    }
  },
  nopin() {
    S.pin = "";
    save();
    render();
  },
  async exp() {
    const data = JSON.stringify(S, null, 1),
      name = "dear-diary-backup-" + td() + ".json";
    try {
      const d = await claude.use("downloads");
      if (d) {
        await d.save({ filename: name, data });
        return;
      }
    } catch (e) {}
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([data], { type: "application/json" }),
    );
    a.download = name;
    a.click();
  },
};
Object.assign(A, {
  mood(i) {
    S.mood = S.mood || {};
    S.mood[td()] = +i;
    save();
    render();
  },
  water(i) {
    S.water = S.water || {};
    const t = td();
    S.water[t] = +i === S.water[t] ? +i - 1 : +i;
    save();
    render();
  },
  topadd() {
    const v = val("tp3");
    if (!v) return;
    S.tops = S.tops || {};
    const t = td();
    S.tops[t] = S.tops[t] || [];
    if (S.tops[t].length >= 3) return;
    S.tops[t].push({ t: v, done: 0 });
    save();
    render();
  },
  topdone(i) {
    const x = S.tops[td()][+i];
    x.done = x.done ? 0 : 1;
    save();
    render();
  },
  topdel(i) {
    S.tops[td()].splice(+i, 1);
    save();
    render();
  },
  bring() {
    const t = td();
    items("task").forEach((x) => {
      if (!x.done && x.due && x.due < t) x.due = t;
    });
    save();
    render();
  },
  ghz(i) {
    gHz = i;
    render();
  },
  nq() {
    qi = ((qi ?? dayIdx() % QUOTES.length) + 1) % QUOTES.length;
    render();
  },
  htog(i) {
    const h = S.habits.find((x) => x.id === i),
      t = td();
    if (h.log[t]) delete h.log[t];
    else h.log[t] = 1;
    save();
    render();
  },
  grat() {
    const v = val("gi");
    if (!v) return;
    if (!S.journals.includes("Gratitude")) S.journals.push("Gratitude");
    add({ t: "journal", j: "Gratitude", title: "", body: v });
    render();
  },
});
Object.assign(A, {
  pstart() {
    ens();
    S.cyc.p.push({ id: uid8(), s: val("ps") || td() });
    save();
    render();
  },
  pend() {
    ens();
    const P = S.cyc.p
      .filter((x) => !x.e)
      .sort((a, b) => a.s.localeCompare(b.s));
    if (P.length) {
      P[P.length - 1].e = val("ps") || td();
      save();
      render();
    }
  },
  plog() {
    ens();
    S.cyc.l[val("pd") || td()] = { flow: val("pf"), note: val("pn2") };
    save();
    render();
  },
  pdel(i) {
    if (confirm("Delete this entry?")) {
      S.cyc.p = S.cyc.p.filter((x) => x.id !== i);
      save();
      render();
    }
  },
  pldel(i) {
    if (confirm("Delete this day note?")) {
      delete S.cyc.l[i];
      save();
      render();
    }
  },
  pcal(i) {
    ccm += +i;
    if (ccm < 0) {
      ccm = 11;
      ccy--;
    }
    if (ccm > 11) {
      ccm = 0;
      ccy++;
    }
    render();
  },
  dadd() {
    ens();
    const n = val("dn"),
      d = val("dd");
    if (!n || !d) return;
    S.dates.push({
      id: uid8(),
      name: n,
      date: d,
      kind: val("dk"),
      yearly: $("#dy").checked,
      remind: +val("dr"),
    });
    save();
    render();
  },
  ddel(i) {
    if (confirm("Delete this date?")) {
      S.dates = S.dates.filter((x) => x.id !== i);
      save();
      render();
    }
  },
  nsave() {
    const t = val("nt"),
      b = $("#nb").value;
    if (!t && !b.trim()) return;
    if (edit) Object.assign(find(edit), { title: t, body: b, col: +val("nc") });
    else add({ t: "note", title: t, body: b, col: +val("nc") });
    edit = null;
    save();
    render();
  },
  nedit(i) {
    edit = i;
    render();
    scrollTo(0, 0);
  },
  npin(i) {
    const n = find(i);
    n.pin = n.pin ? 0 : 1;
    save();
    render();
  },
  ptab(i) {
    pT = i;
    render();
  },
  sclear() {
    sdt = "";
    render();
  },
});
["tdone", "htog", "topdone", "hlog"].forEach((k) => {
  const f = A[k];
  A[k] = (i, b) => {
    pour = Date.now();
    f(i, b);
  };
});
document.addEventListener("change", (e) => {
  if (e.target.id == "sdt") {
    sdt = e.target.value;
    V = "search";
    render();
  }
});
Object.assign(A, {
  subadd() {
    const n = val("sn2");
    if (!n) return;
    S.subs = S.subs || [];
    S.subs.push({ id: uid8(), name: n });
    save();
    render();
  },
  subdel(i) {
    if (confirm("Delete this subject and its assignments?")) {
      S.subs = S.subs.filter((s) => s.id !== i);
      S.items = S.items.filter((x) => !(x.t == "acad" && x.j === i));
      save();
      render();
    }
  },
  acadd() {
    const t = val("at2"),
      s = val("as2");
    if (!t || !s) return;
    add({
      t: "acad",
      j: s,
      title: t,
      due: val("ad2"),
      date: val("ad2") || td(),
      kind: val("ak2"),
      body: "",
    });
    render();
  },
  study() {
    const m = +val("sm");
    if (!m) return;
    S.study = S.study || {};
    const t = td();
    S.study[t] = (S.study[t] || 0) + m;
    save();
    render();
  },
  hsave() {
    S.health = S.health || {};
    S.health[val("hd") || td()] = {
      sleep: val("hs"),
      act: val("ha"),
      note: $("#hn2").value,
    };
    save();
    render();
  },
  apadd() {
    const t = val("apt");
    if (!t) return;
    add({ t: "appt", title: t, date: val("apd") || td(), body: "" });
    render();
  },
  cpl(i) {
    cPl = i;
    render();
  },
  idadd() {
    const t = val("ct");
    if (!t) return;
    add({
      t: "idea",
      plat: cPl,
      title: t,
      fmt: val("cf"),
      stage: val("cs"),
      date: val("cdt"),
      body: $("#cb").value,
      tasks: [],
    });
    render();
  },
  stage(i, b) {
    find(i).stage = b.value;
    save();
    render();
  },
  itadd(i) {
    const v = val("it_" + i);
    if (!v) return;
    const n = find(i);
    (n.tasks = n.tasks || []).push({ t: v, done: 0 });
    save();
    render();
  },
  itdone(i) {
    const [id, k] = i.split("|"),
      x = find(id).tasks[+k];
    x.done = x.done ? 0 : 1;
    save();
    render();
  },
  itdel(i) {
    const [id, k] = i.split("|");
    find(id).tasks.splice(+k, 1);
    save();
    render();
  },
  madd() {
    const a = +val("ma");
    if (!a) return;
    add({
      t: "money",
      amt: a,
      kind: val("mk"),
      src: val("mw"),
      title: val("mw"),
      body: val("mn"),
      date: val("md") || td(),
    });
    render();
  },
  mmov(i) {
    const [y, m] = MM.split("-").map(Number),
      d = new Date(y, m - 1 + +i, 1);
    MM = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    render();
  },
});
const hlCard = () => {
  S.hl = S.hl || {};
  const t = td(),
    rec = Object.keys(S.hl)
      .sort()
      .reverse()
      .filter((d) => d !== t)
      .slice(0, 4);
  return `<div class="card" style="background:linear-gradient(135deg,var(--yel),var(--peach))"><h3>✨ Today’s highlight</h3><div class="muted">The best little moment of your day</div><div class="row"><input id="hl" placeholder="${S.hl[t] ? "Change today’s highlight" : "One line about today…"}" style="flex:1"><button class="btn" data-a="hlsave">Save</button></div>${S.hl[t] ? `<div class="hand" style="line-height:1.1">“${esc(S.hl[t])}”</div>` : ""}${rec.map((d) => `<div class="muted">${d} · ${esc(S.hl[d])}</div>`).join("")}</div>`;
};
Object.assign(A, {
  hlsave() {
    S.hl = S.hl || {};
    const v = val("hl");
    if (!v) return;
    S.hl[td()] = v;
    save();
    render();
  },
});
const dayP = (d) => {
  const tk = items("task").filter((x) => x.due === d || x.doneOn === d),
    tp = (S.tops && S.tops[d]) || [],
    hs = S.habits.filter((h) => !h.paused && !h.arch),
    tot = tk.length + tp.length + hs.length,
    dn =
      tk.filter((x) => x.done).length +
      tp.filter((x) => x.done).length +
      hs.filter((h) => h.log[d]).length;
  return tot ? dn / tot : 0;
};
const garden3 = () => {
  const t = td(),
    pr = Date.now() - pour < 2600,
    days = [...Array(7)].map((_, i) => addDays(t, i - 6)),
    L = days.map((d) =>
      new Date(d + "T12:00").toLocaleDateString(undefined, {
        weekday: "narrow",
      }),
    ),
    CC = ["#ff9ec7", "#c9a8ff", "#ffb98a", "#ffb3d1", "#ffe27a"];
  const f = days
    .map((d, i) => {
      const p = dayP(d),
        x = 24 + i * 36,
        last = i == 6,
        h = 14 + p * (last ? 34 : 26),
        y = 64 - h;
      let top;
      if (last)
        top =
          p >= 1
            ? `<g transform="translate(${x} ${y})">${[...Array(10)].map((_, k) => `<ellipse cy="-11" rx="4" ry="8" fill="#ffc933" transform="rotate(${k * 36})"/>`).join("")}<circle r="7" fill="#7a4a21"/></g>`
            : `<ellipse cx="${x}" cy="${y - 3}" rx="5" ry="7" fill="#8fd3a0"/>`;
      else
        top =
          p >= 1
            ? `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-6" rx="3.5" ry="6" fill="${CC[i % 5]}" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="#ffd34d"/></g>`
            : p > 0
              ? `<ellipse cx="${x}" cy="${y - 3}" rx="3.5" ry="5.5" fill="#f7a6c6"/>`
              : `<circle cx="${x}" cy="62" r="2.5" fill="#9a7a5c"/>`;
      return (
        (p > 0
          ? `<path d="M${x} 68V${y}" stroke="#4fae6f" stroke-width="${last ? 4 : 3}" stroke-linecap="round"/>`
          : "") +
        top +
        `<text x="${x}" y="84" font-size="9" text-anchor="middle" fill="var(--soft)">${L[i]}</text>`
      );
    })
    .join("");
  const can = `<g transform="translate(272 14)"><rect x="0" y="8" width="22" height="16" rx="4" fill="#9ccbe8" stroke="#6a9bbd" stroke-width="1.5"/><path d="M0 12l-10-5v9l10 3z" fill="#9ccbe8"/><path d="M22 12q8 0 8 7" stroke="#6a9bbd" stroke-width="2.5" fill="none"/>${pr ? '<g fill="#7fc4ef"><circle class="dr" cx="-12" cy="18" r="2"/><circle class="dr" style="animation-delay:.3s" cx="-15" cy="24" r="2"/></g>' : ""}</g>`;
  return `<div class="card"><h3>🌻 This week’s garden</h3><svg viewBox="0 0 320 90" width="100%" role="img" aria-label="one flower for each of the last 7 days"><rect x="6" y="66" width="308" height="8" rx="4" fill="#c9a07a"/>${f}${can}</svg><div class="muted">A flower blooms on each day you finish everything. Today’s sunflower grows as you go 💧</div></div>`;
};
const wkStart = () => addDays(td(), -((new Date().getDay() + 6) % 7)),
  FL = ["🌸", "🌼", "🌷", "🌺", "🌻"],
  BC = ["#ff9ec7", "#c9a8ff", "#ffb98a", "#ffd54a", "#f48fb1", "#9ad0ff"];
const starsOn = (d) =>
  items("task").filter((x) => x.done && x.doneOn === d).length +
  ((S.tops && S.tops[d]) || []).filter((x) => x.done).length +
  S.habits.filter((h) => h.log[d]).length;
const gscene = () => {
  const pr = Date.now() - pour < 2600,
    [dn, tot] = gardenP(),
    n = Math.min(Math.max(tot, dn, 3), 12);
  const fl = [...Array(n)]
    .map((_, i) => {
      const x = 22 + (i + 0.5) * (256 / n) + rnd(i) * 8 - 4,
        b = 146 + (i % 2) * 10,
        h = 34 + rnd(i + 3) * 24,
        y = b - h,
        open = i < dn,
        c = BC[i % 6],
        ctr = c == "#ffd54a" ? "#7a4a21" : "#ffd34d",
        X = x.toFixed(1),
        Y = y.toFixed(1),
        head = open
          ? `<g transform="translate(${X} ${Y})"><g class="${pr ? "pp" : ""}">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cy="-7" rx="4.5" ry="7.5" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="3.6" fill="${ctr}"/></g></g>`
          : `<ellipse cx="${X}" cy="${(y - 4).toFixed(1)}" rx="3.6" ry="6" fill="#f7a6c6"/>`;
      return `<g class="sw" style="animation-delay:${(i * 0.45).toFixed(2)}s"><path d="M${X} ${b}V${Y}" stroke="#4fae6f" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="${(x - 5).toFixed(1)}" cy="${(b - h * 0.35).toFixed(1)}" rx="5" ry="2.4" fill="#6fc79b" transform="rotate(-25 ${(x - 5).toFixed(1)} ${(b - h * 0.35).toFixed(1)})"/>${head}</g>`;
    })
    .join("");
  return `<div class="card"><h3>🌻 My garden <span class="tag">${dn} today</span></h3><svg viewBox="0 0 300 170" width="100%" role="img" aria-label="garden with one flower per finished task" style="border-radius:16px;display:block"><defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset="1" stop-color="#fff1e0"/></linearGradient></defs><rect width="300" height="170" fill="url(#gs)"/><g class="spin"><circle cx="262" cy="28" r="13" fill="#ffd54a"/>${[...Array(8)].map((_, k) => `<rect x="260.5" y="6" width="3" height="7" rx="1.5" fill="#ffd54a" transform="rotate(${k * 45} 262 28)"/>`).join("")}</g><g class="drift"><ellipse cx="60" cy="30" rx="22" ry="8" fill="#fff"/><ellipse cx="78" cy="26" rx="14" ry="7" fill="#fff"/></g><g class="drift" style="animation-duration:18s"><ellipse cx="150" cy="48" rx="16" ry="6" fill="#fff" opacity=".8"/></g><path d="M0 150Q80 128 160 146T300 138V170H0z" fill="#9fdcae"/><path d="M0 162Q100 144 200 160T300 154V170H0z" fill="#7fc994"/>${fl}<text class="bf" x="60" y="90" font-size="14">🦋</text><text class="tk" x="20" y="60" font-size="11" fill="#ffb84d">✦</text><text class="tk" x="200" y="70" font-size="11" fill="#e87aa5" style="animation-delay:1s">✦</text><text x="270" y="162" font-size="11">✿</text>${pr ? `<g transform="translate(8 24)"><rect y="8" width="20" height="14" rx="4" fill="#9ccbe8" stroke="#6a9bbd" stroke-width="1.5"/><path d="M20 12l10-4v9l-10 3z" fill="#9ccbe8"/><g fill="#7fc4ef"><circle class="dr" cx="33" cy="20" r="2"/><circle class="dr" style="animation-delay:.3s" cx="36" cy="26" r="2"/></g></g>` : ""}</svg><div class="muted">One flower for every task you finish 💧</div></div>`;
};
const sideTasks = () => {
  const t = td(),
    l = items("task")
      .filter(
        (x) =>
          x.due === t || x.doneOn === t || (!x.done && (!x.due || x.due < t)),
      )
      .sort((a, b) => a.done - b.done);
  return `<div class="card"><h3>⭐ Today’s tasks</h3>${
    l
      .slice(0, 8)
      .map(
        (x, i) =>
          `<div class="item ${x.done ? "done" : ""}"><input type="checkbox" ${x.done ? "checked" : ""} data-a="tdone" data-i="${x.id}"><span class="tx" style="flex:1">${esc(x.title)}</span><span class="fi ${x.done ? "bl" : ""}">${x.done ? FL[i % 5] : "🌱"}</span></div>`,
      )
      .join("") || '<span class="muted">Nothing due ☁</span>'
  }${l.length > 8 ? `<div class="muted">+${l.length - 8} more in To-do</div>` : ""}<div class="row"><input id="tq" placeholder="Add a task" style="flex:1;min-width:0"><button class="btn" data-a="tquick">+</button></div></div>`;
};
const sideStars = () => {
  const t = td(),
    tdy = starsOn(t),
    w = rng(wkStart(), t).reduce((s, d) => s + starsOn(d), 0),
    all =
      items("task").filter((x) => x.done).length +
      Object.values(S.tops || {})
        .flat()
        .filter((x) => x.done).length +
      S.habits.reduce((n, h) => n + Object.keys(h.log).length, 0);
  return `<div class="card"><h3>⭐ My stars</h3><div class="row" style="gap:2px">${[...Array(Math.min(tdy, 12))].map((_, i) => `<span class="stp" style="animation-delay:${i * 0.1}s">⭐</span>`).join("") || '<span class="muted">Finish something to earn your first star today</span>'}</div><div class="row"><span class="tag">today ${tdy}</span><span class="tag">this week ${w}</span><span class="tag">all time ${all}</span></div><div class="muted">1 star = 1 task, Top 3 item or habit done</div></div>`;
};
const bouquet = () => {
  const t = td(),
    ws = wkStart(),
    w = rng(ws, t).reduce((s, d) => s + starsOn(d), 0),
    lw = rng(addDays(ws, -7), addDays(ws, -1)).reduce(
      (s, d) => s + starsOn(d),
      0,
    ),
    n = Math.min(w, 24),
    pts = [...Array(n)].map((_, i) => {
      const r = 10.5 * Math.sqrt(i + 0.5),
        a = i * 2.4;
      return [
        150 + r * Math.cos(a) * 1.2,
        64 + r * Math.sin(a) * 0.85,
        BC[i % 6],
      ];
    });
  const st = pts
      .map(
        ([x, y]) =>
          `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${(150 + (x - 150) * 0.4).toFixed(1)} 112 150 132" stroke="#4fae6f" stroke-width="2" fill="none"/>`,
      )
      .join(""),
    hd = pts
      .map(
        ([x, y, c]) =>
          `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-5" rx="3.6" ry="5.6" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="2.6" fill="#ffd34d"/></g>`,
      )
      .join("");
  return `<div class="card"><h3>💐 This week’s bouquet</h3><svg viewBox="0 0 300 180" width="100%" role="img" aria-label="bouquet of this week’s flowers">${st}<path d="M106 112L194 112L162 172L138 172z" fill="#f9bde4" stroke="#e87aa5" stroke-width="2"/><path d="M106 112L194 112L150 130z" fill="#fff" opacity=".6"/><ellipse cx="140" cy="134" rx="9" ry="5" fill="#e87aa5"/><ellipse cx="160" cy="134" rx="9" ry="5" fill="#e87aa5"/><circle cx="150" cy="134" r="3.5" fill="#c94f82"/>${hd}</svg><div class="muted">${w ? w + " flower" + (w > 1 ? "s" : "") + " this week" : "Finish tasks to collect flowers"}${new Date().getDay() == 0 && w ? " · your bouquet is ready! 💐" : ""} · last week: ${lw}</div></div>`;
};
const sidePanel = () => {
  ens();
  return gscene() + sideTasks() + sideStars() + bouquet();
};
Object.assign(A, {
  tquick() {
    const v = val("tq");
    if (!v) return;
    add({
      t: "task",
      title: v,
      due: td(),
      pr: "medium",
      cat: "",
      rep: "none",
      body: "",
    });
    render();
  },
});
Object.assign(A, {
  hedit() {
    hv = !hv;
    render();
  },
  wmv(i) {
    const [id, n] = i.split("|"),
      k = S.hw.findIndex((w) => w.id === id),
      j = k + +n;
    if (j < 0 || j >= S.hw.length) return;
    [S.hw[k], S.hw[j]] = [S.hw[j], S.hw[k]];
    save();
    render();
  },
  wsz(i) {
    const w = S.hw.find((x) => x.id === i);
    w.size = w.size == 2 ? 1 : 2;
    save();
    render();
  },
  wcol(i, b) {
    S.hw.find((x) => x.id === i).col = b.value;
    save();
    render();
  },
  wshow(i) {
    const w = S.hw.find((x) => x.id === i);
    w.show = w.show ? 0 : 1;
    save();
    render();
  },
  cwadd() {
    const n = prompt("Name your new widget");
    if (!n) return;
    S.hw.push({
      id: "c" + uid8(),
      type: "custom",
      title: n,
      text: "",
      show: 1,
      size: 1,
      col: "",
    });
    save();
    render();
  },
  cwsave(i) {
    S.hw.find((x) => x.id === i).text = $("#cw_" + i).value;
    save();
  },
  wdel(i) {
    if (confirm("Delete this widget?")) {
      S.hw = S.hw.filter((x) => x.id !== i);
      save();
      render();
    }
  },
  pic() {
    $("#picin").click();
  },
  wgreet() {
    const g = prompt(
      "Your greeting (leave blank for the automatic one)",
      S.greetTxt || "",
    );
    if (g !== null) {
      S.greetTxt = g.trim();
      save();
      render();
    }
  },
  wmsg() {
    const g = prompt("Your message", S.wmsg || WMSG);
    if (g !== null) {
      S.wmsg = g.trim();
      save();
      render();
    }
  },
  mc(i) {
    const k = i[0],
      n = +i.slice(1),
      d = new Date(cd + "T12:00");
    if (k == "w") d.setDate(d.getDate() + 7 * n);
    if (k == "m") d.setMonth(d.getMonth() + n);
    if (k == "y") d.setFullYear(d.getFullYear() + n);
    cd = td(d);
    cy = d.getFullYear();
    cm = d.getMonth();
    render();
  },
  mcj(i, b) {
    cd = b.value || td();
    render();
  },
  cmo(i) {
    cm += +i;
    if (cm < 0) {
      cm = 11;
      cy--;
    }
    if (cm > 11) {
      cm = 0;
      cy++;
    }
    render();
  },
  ctoday() {
    cd = td();
    cy = +cd.slice(0, 4);
    cm = +cd.slice(5, 7) - 1;
    render();
  },
  dtask() {
    const v = val("dt_task");
    if (!v) return;
    add({
      t: "task",
      title: v,
      due: cd,
      pr: "medium",
      cat: "",
      rep: "none",
      body: "",
      sub: [],
    });
    render();
  },
  devent() {
    const v = val("dt_ev");
    if (!v) return;
    add({ t: "event", title: v, date: cd, body: "" });
    render();
  },
  ddiary() {
    const v = $("#dt_diary").value.trim();
    if (!v) return;
    if (!S.journals.includes("Daily Life")) S.journals.push("Daily Life");
    add({ t: "journal", j: "Daily Life", date: cd, title: "", body: v });
    render();
  },
  bqw(i) {
    bqW = i === wkStart() ? null : i;
    render();
  },
  bqnow() {
    bqW = null;
    render();
  },
  hld(i, b) {
    hlD = (b && b.tagName == "INPUT" ? b.value : i) || td();
    render();
  },
  hl2save() {
    S.hl2 = S.hl2 || {};
    const o = {};
    ["special", "moment", "done", "smile", "note"].forEach((k) => {
      o[k] = val("hl_" + k);
    });
    S.hl2[hlD] = o;
    save();
    render();
  },
  gratsave() {
    let any = 0;
    [1, 2, 3].forEach((n) => {
      const v = val("gr" + n);
      if (v) {
        if (!S.journals.includes("Gratitude")) S.journals.push("Gratitude");
        add({ t: "journal", j: "Gratitude", date: td(), title: "", body: v });
        any = 1;
      }
    });
    if (any) render();
  },
  gotoGrat() {
    V = "journal";
    sub = "Gratitude";
    render();
  },
  goSelf() {
    V = "selfcare";
    scTab = "goals";
    render();
  },
  gpin(i) {
    const g = find(i);
    g.home = !g.home;
    save();
    render();
  },
  sctab(i) {
    scTab = i;
    render();
  },
  affn() {
    affI = (affI ?? dayIdx()) + 1;
    render();
  },
  affav() {
    const all = [...AFF, ...QUOTES, ...(S.affc || [])],
      c = all[(affI ?? dayIdx()) % all.length];
    S.favq = S.favq || [];
    const k = S.favq.indexOf(c);
    if (k >= 0) S.favq.splice(k, 1);
    else S.favq.push(c);
    save();
    render();
  },
  affadd() {
    const v = val("affin");
    if (!v) return;
    S.affc = S.affc || [];
    S.affc.push(v);
    affI = AFF.length + QUOTES.length + S.affc.length - 1;
    save();
    render();
  },
  qren(k) {
    const n = prompt("Rename this shortcut", (S.qn && S.qn[k]) || "");
    if (n) {
      S.qn = S.qn || {};
      S.qn[k] = n;
      save();
      render();
    }
  },
  qrm(k) {
    S.qa = S.qa.filter((x) => x !== k);
    save();
    render();
  },
  qaddb() {
    const v = val("qadd");
    if (v) {
      S.qa.push(v);
      save();
      render();
    }
  },
  tadd() {
    const t = val("tt");
    if (!t) return;
    add({
      t: "task",
      title: t,
      due: val("td") || tdD,
      time: val("tm"),
      pr: val("tp"),
      cat: val("tc"),
      rep: val("tr"),
      body: $("#tdesc").value.trim(),
      sub: [],
    });
    render();
  },
  tdn(i) {
    if (i == "t0") tdD = td();
    else {
      const k = i[0],
        n = +i.slice(1),
        d = new Date(tdD + "T12:00");
      if (k == "d") d.setDate(d.getDate() + n);
      if (k == "w") d.setDate(d.getDate() + 7 * n);
      if (k == "m") d.setMonth(d.getMonth() + n);
      if (k == "y") d.setFullYear(d.getFullYear() + n);
      tdD = td(d);
    }
    render();
  },
  tdj(i, b) {
    tdD = b.value || td();
    render();
  },
  tdtab(i) {
    tdTab = i;
    render();
  },
  tmoveall() {
    items("task")
      .filter((x) => !x.done && x.due && x.due < td())
      .forEach((x) => {
        x.due = td();
      });
    save();
    render();
  },
  stadd(i) {
    const v = val("st_" + i);
    if (!v) return;
    const n = find(i);
    (n.sub = n.sub || []).push({ t: v, done: 0 });
    save();
    render();
  },
  stdone(i) {
    const [id, k] = i.split("|"),
      x = find(id).sub[+k];
    x.done = x.done ? 0 : 1;
    save();
    render();
  },
  stdel(i) {
    const [id, k] = i.split("|");
    find(id).sub.splice(+k, 1);
    save();
    render();
  },
  lks(i, b) {
    lkScope = b.value;
    render();
  },
  lkreset() {
    S.look = S.look || { g: {}, p: {} };
    if (lkScope == "g") S.look.g = {};
    else delete S.look.p[lkScope];
    applyLook();
    save();
    render();
  },
  lkall() {
    S.look = S.look || { g: {}, p: {} };
    if (lkScope != "g") {
      S.look.g = Object.assign({}, S.look.g, S.look.p[lkScope] || {});
      delete S.look.p[lkScope];
      lkScope = "g";
    }
    applyLook();
    save();
    render();
  },
  lksave() {
    const n = prompt("Name this style");
    if (!n) return;
    S.presets = S.presets || [];
    S.presets.push({
      name: n,
      look: JSON.parse(JSON.stringify(S.look || { g: {}, p: {} })),
    });
    save();
    render();
  },
  lkapply(i) {
    S.look = JSON.parse(JSON.stringify(S.presets[+i].look));
    applyLook();
    save();
    render();
  },
  lkdel(i) {
    S.presets.splice(+i, 1);
    save();
    render();
  },
});

let _ans = [],
  _idx = 0,
  _pend = 0,
  _last = null;
const toast = (m) => {
  const e = document.createElement("div");
  e.textContent = m;
  e.setAttribute("role", "status");
  e.style.cssText =
    "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#4a3b52;color:#fff;padding:10px 16px;border-radius:14px;z-index:60";
  document.body.appendChild(e);
  setTimeout(() => e.remove(), 2600);
};
function ask(t, m, def) {
  if (_idx < _ans.length) return _ans[_idx++];
  _pend = 1;
  const o = document.createElement("div");
  o.id = "dlg";
  o.innerHTML = `<div role="dialog" aria-modal="true"><p>${esc(m)}</p>${t == "p" ? `<input id="dlgi" value="${esc(def || "")}" style="width:100%">` : ""}<div class="row" style="justify-content:flex-end"><button class="btn s" id="dlgc">Cancel</button><button class="btn" id="dlgo">OK</button></div></div>`;
  document.body.appendChild(o);
  const ok = () => {
    const v = t == "p" ? $("#dlgi").value : true;
    o.remove();
    _ans.push(v);
    const f = _last;
    _idx = 0;
    _pend = 0;
    f[0](f[1], f[2]);
    if (!_pend) _ans = [];
  };
  $("#dlgo").onclick = ok;
  $("#dlgc").onclick = () => {
    o.remove();
    _ans = [];
  };
  const i = $("#dlgi");
  if (i) {
    i.focus();
    i.onkeydown = (e) => {
      if (e.key == "Enter") ok();
    };
  } else $("#dlgo").focus();
  return t == "p" ? null : false;
}
window.confirm = (m) => ask("c", m);
window.prompt = (m, d) => ask("p", m, d);
window.alert = (m) => toast(m);
Object.keys(A).forEach((k) => {
  const f = A[k];
  A[k] = function (i, b) {
    _last = [f, i, b];
    _idx = 0;
    _pend = 0;
    _ans = [];
    return f.call(this, i, b);
  };
});
const lkH = (e) => {
  const b = e.target,
    k = b.dataset && b.dataset.lk;
  if (!k) return;
  S.look = S.look || { g: {}, p: {} };
  const sc =
    lkScope == "g" ? S.look.g : (S.look.p[lkScope] = S.look.p[lkScope] || {});
  sc[k] = b.value;
  applyLook();
  save();
};
document.addEventListener("input", lkH);
document.addEventListener("change", (e) => {
  lkH(e);
  const b = e.target;
  if (b.id == "picin" && b.files[0]) {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas"),
          s = Math.min(1, 320 / Math.max(im.width, im.height));
        c.width = Math.round(im.width * s);
        c.height = Math.round(im.height * s);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        S.pic = c.toDataURL("image/jpeg", 0.82);
        save();
        render();
      };
      im.src = r.result;
    };
    r.readAsDataURL(b.files[0]);
  }
  if (b.type == "date" && b.dataset.a && A[b.dataset.a])
    A[b.dataset.a](b.dataset.i, b);
});
document.body.insertAdjacentHTML(
  "beforeend",
  '<div class="bfl" aria-hidden="true">🦋</div><div class="bfl b2" aria-hidden="true">🦋</div>',
);

const NA = {
  htab(i) {
    hTab = i;
    render();
  },
  hdn(i) {
    if (i == "t0") hD = td();
    else {
      const k = i[0],
        n = +i.slice(1),
        d = new Date(hD + "T12:00");
      if (k == "d") d.setDate(d.getDate() + n);
      if (k == "w") d.setDate(d.getDate() + 7 * n);
      hD = td(d);
    }
    render();
  },
  hdj(i, b) {
    hD = b.value || td();
    render();
  },
  mdone(k) {
    S.meals[hD] = S.meals[hD] || {};
    const m = (S.meals[hD][k] = S.meals[hD][k] || {});
    m.plan = val("mp_" + k);
    m.ate = val("ma_" + k);
    m.items = val("mi_" + k);
    m.note = val("mn_" + k);
    m.done = !m.done;
    save();
    render();
  },
  msave(k) {
    S.meals[hD] = S.meals[hD] || {};
    const m = (S.meals[hD][k] = S.meals[hD][k] || {});
    m.plan = val("mp_" + k);
    m.ate = val("ma_" + k);
    m.items = val("mi_" + k);
    m.note = val("mn_" + k);
    save();
    toast("Meal saved");
    render();
  },
  wat(i) {
    S.wat = S.wat || {};
    S.wat[hD] = Math.max(0, (S.wat[hD] || 0) + +i);
    save();
    render();
  },
  watt(i, b) {
    S.watT = Math.max(1, +b.value || 8);
    save();
    render();
  },
  wpsave() {
    const ws = wsOf(hD);
    S.wplan = S.wplan || {};
    const P = {};
    DAYS.forEach((_, i) => {
      P[i] = {};
      MEALS.forEach(([k]) => {
        P[i][k] = val("wp_" + i + "_" + k);
      });
    });
    S.wplan[ws] = P;
    save();
    toast("Weekly plan saved");
    render();
  },
  nadd() {
    const n = val("nf");
    if (!n) return;
    S.nut = S.nut || {};
    (S.nut[hD] = S.nut[hD] || []).push({
      id: uid8(),
      name: n,
      qty: val("nq"),
      k: +val("nk") || 0,
      p: +val("np") || 0,
      c: +val("nc") || 0,
      f: +val("nfat") || 0,
    });
    save();
    render();
  },
  ndel(i) {
    S.nut[hD] = (S.nut[hD] || []).filter((x) => x.id !== i);
    save();
    render();
  },
  hcadd(k) {
    const v = val("hc_" + k);
    if (!v) return;
    S.hcl = S.hcl || [];
    S.hcl.push({ id: uid8(), k, t: v });
    save();
    render();
  },
  hcdone(i) {
    S.hcd = S.hcd || {};
    const c = (S.hcd[hD] = S.hcd[hD] || {});
    c[i] = c[i] ? 0 : 1;
    save();
    render();
  },
  hcdel(i) {
    if (confirm("Remove this item?")) {
      S.hcl = S.hcl.filter((x) => x.id !== i);
      save();
      render();
    }
  },
  hgadd() {
    const v = val("hg");
    if (!v) return;
    add({ t: "hgoal", title: v, prog: 0, body: "" });
    render();
  },
  async vstart() {
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      vChunks = [];
      vTxt = "";
      vRec = new MediaRecorder(st);
      vRec.ondataavailable = (e) => {
        if (e.data.size) vChunks.push(e.data);
      };
      vRec.onstop = () => {
        st.getTracks().forEach((t) => t.stop());
        vBlob = new Blob(vChunks, { type: vRec.mimeType || "audio/webm" });
        vUrl = URL.createObjectURL(vBlob);
        vState = "ready";
        setTimeout(render, 400);
      };
      vRec.start();
      vState = "rec";
      if (SR) {
        vSR = new SR();
        vSR.lang = navigator.language || "en-IN";
        vSR.continuous = true;
        vSR.onresult = (e) => {
          for (let i = e.resultIndex; i < e.results.length; i++)
            if (e.results[i].isFinal)
              vTxt += (vTxt ? " " : "") + e.results[i][0].transcript;
        };
        vSR.onerror = () => {};
        try {
          vSR.start();
        } catch (x) {}
      }
      render();
    } catch (e) {
      vState = "idle";
      toast(
        "Could not use the microphone: " +
          (e.name == "NotAllowedError"
            ? "permission is blocked in this window"
            : e.message),
      );
      render();
    }
  },
  vstop() {
    try {
      if (vSR) vSR.stop();
    } catch (e) {}
    if (vRec && vRec.state != "inactive") vRec.stop();
  },
  vdisc() {
    try {
      if (vRec && vRec.state != "inactive") vRec.stop();
    } catch (e) {}
    vState = "idle";
    vBlob = null;
    vUrl = "";
    vTxt = "";
    render();
  },
  async vsave() {
    if (!vBlob) return;
    try {
      const id = uid8(),
        txt = $("#vtxt") ? $("#vtxt").value.trim() : vTxt;
      await idbPut(id, vBlob);
      S.vn = S.vn || [];
      S.vn.push({
        id,
        date: td(),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        text: txt,
      });
      vState = "idle";
      vBlob = null;
      vUrl = "";
      vTxt = "";
      save();
      render();
    } catch (e) {
      toast("Could not save the recording on this device");
    }
  },
  async vdel(i) {
    if (confirm("Delete this voice note?")) {
      try {
        await idbDel(i);
      } catch (e) {}
      S.vn = S.vn.filter((x) => x.id !== i);
      save();
      render();
    }
  },
  vtask(i) {
    const n = S.vn.find((x) => x.id === i);
    add({
      t: "task",
      title: n.text || "Voice note from " + n.date,
      due: td(),
      pr: "low",
      cat: "",
      rep: "none",
      body: "",
      sub: [],
    });
    toast("Added to today’s tasks");
  },
  vnote(i) {
    const n = S.vn.find((x) => x.id === i);
    add({
      t: "note",
      title: "Voice note " + n.date,
      body: n.text || "",
      col: 0,
    });
    toast("Saved as a note");
  },
};
Object.assign(A, NA);
Object.keys(NA).forEach((k) => {
  const f = NA[k];
  A[k] = function (i, b) {
    _last = [f, i, b];
    _idx = 0;
    _pend = 0;
    _ans = [];
    return f.call(this, i, b);
  };
});

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (!b || (["INPUT", "SELECT"].includes(b.tagName) && b.type != "checkbox"))
    return;
  if (A[b.dataset.a] && !(b.type == "checkbox" && e.type == "click" && false))
    A[b.dataset.a](b.dataset.i, b);
});
document.addEventListener("change", (e) => {
  const b = e.target;
  if (b.id == "imp") {
    const f = b.files[0];
    if (f)
      f.text().then((t) => {
        try {
          S = merge(JSON.parse(t));
          save();
          render();
          alert("Backup restored");
        } catch (x) {
          alert("That file could not be read");
        }
      });
    return;
  }
  if (
    ["SELECT"].includes(b.tagName) ||
    b.type == "range" ||
    b.type == "number"
  ) {
    const a = b.dataset.a;
    if (a && A[a] && a != "gprog") A[a](b.dataset.i, b);
  }
});
document.addEventListener("input", (e) => {
  const b = e.target;
  if (b.dataset.a == "gprog") A.gprog(b.dataset.i, b);
  if (b.dataset.a == "gsearch") A.gsearch("", b);
  if (b.dataset.a == "srch") A.srch("", b);
});
document.addEventListener("keydown", (e) => {
  if (e.key == "Enter" && e.target.id == "lp") A.unlock();
});
locked = !!S.pin;
render();
init();
