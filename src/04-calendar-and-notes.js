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
