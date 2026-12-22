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
