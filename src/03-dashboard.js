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
