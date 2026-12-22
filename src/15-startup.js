document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (!b || (["INPUT", "SELECT"].includes(b.tagName) && b.type != "checkbox"))
    return;
  if (A[b.dataset.a] && !(b.type == "checkbox" && e.type == "click" && false))
    A[b.dataset.a](b.dataset.i, b);
});
document.addEventListener("change", (e) => {
  const b = e.target;
  if (b.id == "imp") {
    const f = b.files[0];
    if (f)
      f.text().then((t) => {
        try {
          S = merge(JSON.parse(t));
          save();
          render();
          alert("Backup restored");
        } catch (x) {
          alert("That file could not be read");
        }
      });
    return;
  }
  if (
    ["SELECT"].includes(b.tagName) ||
    b.type == "range" ||
    b.type == "number"
  ) {
    const a = b.dataset.a;
    if (a && A[a] && a != "gprog") A[a](b.dataset.i, b);
  }
});
document.addEventListener("input", (e) => {
  const b = e.target;
  if (b.dataset.a == "gprog") A.gprog(b.dataset.i, b);
  if (b.dataset.a == "gsearch") A.gsearch("", b);
  if (b.dataset.a == "srch") A.srch("", b);
});
document.addEventListener("keydown", (e) => {
  if (e.key == "Enter" && e.target.id == "lp") A.unlock();
});
locked = !!S.pin;
render();
init();
