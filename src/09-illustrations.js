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
