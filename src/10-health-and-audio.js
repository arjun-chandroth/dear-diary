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
