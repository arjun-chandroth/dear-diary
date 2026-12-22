const NA = {
  htab(i) {
    hTab = i;
    render();
  },
  hdn(i) {
    if (i == "t0") hD = td();
    else {
      const k = i[0],
        n = +i.slice(1),
        d = new Date(hD + "T12:00");
      if (k == "d") d.setDate(d.getDate() + n);
      if (k == "w") d.setDate(d.getDate() + 7 * n);
      hD = td(d);
    }
    render();
  },
  hdj(i, b) {
    hD = b.value || td();
    render();
  },
  mdone(k) {
    S.meals[hD] = S.meals[hD] || {};
    const m = (S.meals[hD][k] = S.meals[hD][k] || {});
    m.plan = val("mp_" + k);
    m.ate = val("ma_" + k);
    m.items = val("mi_" + k);
    m.note = val("mn_" + k);
    m.done = !m.done;
    save();
    render();
  },
  msave(k) {
    S.meals[hD] = S.meals[hD] || {};
    const m = (S.meals[hD][k] = S.meals[hD][k] || {});
    m.plan = val("mp_" + k);
    m.ate = val("ma_" + k);
    m.items = val("mi_" + k);
    m.note = val("mn_" + k);
    save();
    toast("Meal saved");
    render();
  },
  wat(i) {
    S.wat = S.wat || {};
    S.wat[hD] = Math.max(0, (S.wat[hD] || 0) + +i);
    save();
    render();
  },
  watt(i, b) {
    S.watT = Math.max(1, +b.value || 8);
    save();
    render();
  },
  wpsave() {
    const ws = wsOf(hD);
    S.wplan = S.wplan || {};
    const P = {};
    DAYS.forEach((_, i) => {
      P[i] = {};
      MEALS.forEach(([k]) => {
        P[i][k] = val("wp_" + i + "_" + k);
      });
    });
    S.wplan[ws] = P;
    save();
    toast("Weekly plan saved");
    render();
  },
  nadd() {
    const n = val("nf");
    if (!n) return;
    S.nut = S.nut || {};
    (S.nut[hD] = S.nut[hD] || []).push({
      id: uid8(),
      name: n,
      qty: val("nq"),
      k: +val("nk") || 0,
      p: +val("np") || 0,
      c: +val("nc") || 0,
      f: +val("nfat") || 0,
    });
    save();
    render();
  },
  ndel(i) {
    S.nut[hD] = (S.nut[hD] || []).filter((x) => x.id !== i);
    save();
    render();
  },
  hcadd(k) {
    const v = val("hc_" + k);
    if (!v) return;
    S.hcl = S.hcl || [];
    S.hcl.push({ id: uid8(), k, t: v });
    save();
    render();
  },
  hcdone(i) {
    S.hcd = S.hcd || {};
    const c = (S.hcd[hD] = S.hcd[hD] || {});
    c[i] = c[i] ? 0 : 1;
    save();
    render();
  },
  hcdel(i) {
    if (confirm("Remove this item?")) {
      S.hcl = S.hcl.filter((x) => x.id !== i);
      save();
      render();
    }
  },
  hgadd() {
    const v = val("hg");
    if (!v) return;
    add({ t: "hgoal", title: v, prog: 0, body: "" });
    render();
  },
  async vstart() {
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      vChunks = [];
      vTxt = "";
      vRec = new MediaRecorder(st);
      vRec.ondataavailable = (e) => {
        if (e.data.size) vChunks.push(e.data);
      };
      vRec.onstop = () => {
        st.getTracks().forEach((t) => t.stop());
        vBlob = new Blob(vChunks, { type: vRec.mimeType || "audio/webm" });
        vUrl = URL.createObjectURL(vBlob);
        vState = "ready";
        setTimeout(render, 400);
      };
      vRec.start();
      vState = "rec";
      if (SR) {
        vSR = new SR();
        vSR.lang = navigator.language || "en-IN";
        vSR.continuous = true;
        vSR.onresult = (e) => {
          for (let i = e.resultIndex; i < e.results.length; i++)
            if (e.results[i].isFinal)
              vTxt += (vTxt ? " " : "") + e.results[i][0].transcript;
        };
        vSR.onerror = () => {};
        try {
          vSR.start();
        } catch (x) {}
      }
      render();
    } catch (e) {
      vState = "idle";
      toast(
        "Could not use the microphone: " +
          (e.name == "NotAllowedError"
            ? "permission is blocked in this window"
            : e.message),
      );
      render();
    }
  },
  vstop() {
    try {
      if (vSR) vSR.stop();
    } catch (e) {}
    if (vRec && vRec.state != "inactive") vRec.stop();
  },
  vdisc() {
    try {
      if (vRec && vRec.state != "inactive") vRec.stop();
    } catch (e) {}
    vState = "idle";
    vBlob = null;
    vUrl = "";
    vTxt = "";
    render();
  },
  async vsave() {
    if (!vBlob) return;
    try {
      const id = uid8(),
        txt = $("#vtxt") ? $("#vtxt").value.trim() : vTxt;
      await idbPut(id, vBlob);
      S.vn = S.vn || [];
      S.vn.push({
        id,
        date: td(),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        text: txt,
      });
      vState = "idle";
      vBlob = null;
      vUrl = "";
      vTxt = "";
      save();
      render();
    } catch (e) {
      toast("Could not save the recording on this device");
    }
  },
  async vdel(i) {
    if (confirm("Delete this voice note?")) {
      try {
        await idbDel(i);
      } catch (e) {}
      S.vn = S.vn.filter((x) => x.id !== i);
      save();
      render();
    }
  },
  vtask(i) {
    const n = S.vn.find((x) => x.id === i);
    add({
      t: "task",
      title: n.text || "Voice note from " + n.date,
      due: td(),
      pr: "low",
      cat: "",
      rep: "none",
      body: "",
      sub: [],
    });
    toast("Added to today’s tasks");
  },
  vnote(i) {
    const n = S.vn.find((x) => x.id === i);
    add({
      t: "note",
      title: "Voice note " + n.date,
      body: n.text || "",
      col: 0,
    });
    toast("Saved as a note");
  },
};
Object.assign(A, NA);
Object.keys(NA).forEach((k) => {
  const f = NA[k];
  A[k] = function (i, b) {
    _last = [f, i, b];
    _idx = 0;
    _pend = 0;
    _ans = [];
    return f.call(this, i, b);
  };
});
