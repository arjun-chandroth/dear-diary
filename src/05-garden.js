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
