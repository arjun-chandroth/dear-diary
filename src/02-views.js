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
