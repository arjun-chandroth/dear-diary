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
