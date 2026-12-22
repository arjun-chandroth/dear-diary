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
