let _ans = [],
  _idx = 0,
  _pend = 0,
  _last = null;
const toast = (m) => {
  const e = document.createElement("div");
  e.textContent = m;
  e.setAttribute("role", "status");
  e.style.cssText =
    "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#4a3b52;color:#fff;padding:10px 16px;border-radius:14px;z-index:60";
  document.body.appendChild(e);
  setTimeout(() => e.remove(), 2600);
};
function ask(t, m, def) {
  if (_idx < _ans.length) return _ans[_idx++];
  _pend = 1;
  const o = document.createElement("div");
  o.id = "dlg";
  o.innerHTML = `<div role="dialog" aria-modal="true"><p>${esc(m)}</p>${t == "p" ? `<input id="dlgi" value="${esc(def || "")}" style="width:100%">` : ""}<div class="row" style="justify-content:flex-end"><button class="btn s" id="dlgc">Cancel</button><button class="btn" id="dlgo">OK</button></div></div>`;
  document.body.appendChild(o);
  const ok = () => {
    const v = t == "p" ? $("#dlgi").value : true;
    o.remove();
    _ans.push(v);
    const f = _last;
    _idx = 0;
    _pend = 0;
    f[0](f[1], f[2]);
    if (!_pend) _ans = [];
  };
  $("#dlgo").onclick = ok;
  $("#dlgc").onclick = () => {
    o.remove();
    _ans = [];
  };
  const i = $("#dlgi");
  if (i) {
    i.focus();
    i.onkeydown = (e) => {
      if (e.key == "Enter") ok();
    };
  } else $("#dlgo").focus();
  return t == "p" ? null : false;
}
window.confirm = (m) => ask("c", m);
window.prompt = (m, d) => ask("p", m, d);
window.alert = (m) => toast(m);
Object.keys(A).forEach((k) => {
  const f = A[k];
  A[k] = function (i, b) {
    _last = [f, i, b];
    _idx = 0;
    _pend = 0;
    _ans = [];
    return f.call(this, i, b);
  };
});
const lkH = (e) => {
  const b = e.target,
    k = b.dataset && b.dataset.lk;
  if (!k) return;
  S.look = S.look || { g: {}, p: {} };
  const sc =
    lkScope == "g" ? S.look.g : (S.look.p[lkScope] = S.look.p[lkScope] || {});
  sc[k] = b.value;
  applyLook();
  save();
};
document.addEventListener("input", lkH);
document.addEventListener("change", (e) => {
  lkH(e);
  const b = e.target;
  if (b.id == "picin" && b.files[0]) {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas"),
          s = Math.min(1, 320 / Math.max(im.width, im.height));
        c.width = Math.round(im.width * s);
        c.height = Math.round(im.height * s);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        S.pic = c.toDataURL("image/jpeg", 0.82);
        save();
        render();
      };
      im.src = r.result;
    };
    r.readAsDataURL(b.files[0]);
  }
  if (b.type == "date" && b.dataset.a && A[b.dataset.a])
    A[b.dataset.a](b.dataset.i, b);
});
document.body.insertAdjacentHTML(
  "beforeend",
  '<div class="bfl" aria-hidden="true">🦋</div><div class="bfl b2" aria-hidden="true">🦋</div>',
);
