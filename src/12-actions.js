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
