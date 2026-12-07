// ---------------------------------------------------------------------------
// The summary sheet: what a summary (in the summary bar or on an area card) is counting, with a shortcut on each row
// that flips it (a light off, media paused, a cover closed, a lock locked), and one for all of them at once.
// Rows stay in the list after they are flipped, greyed, so a flip can be undone; the list is the one the sheet opened with.
// A row opens its device's more-info sheet. Unlocking is never a one-tap shortcut: it stays in the device's sheet.
const SS_TOGGLE = ["light", "switch", "fan", "input_boolean", "siren", "humidifier"];
// the shortcut for an entity in its current state: { icon, label, run, off } where off says the shortcut turns something off
function ssAction(st) {
  const d = domainOf(st.entity_id), s = st.state, id = st.entity_id;
  if (s === "unavailable" || s === "unknown") return null;
  if (SS_TOGGLE.includes(d)) return { toggle: true, on: s === "on", off: s === "on", run: (h) => h.callService(d, "toggle", { entity_id: id }), label: s === "on" ? "Turn off" : "Turn on" };
  if (d === "media_player") {
    if (s === "playing") return { icon: "pause", label: "Pause", off: true, run: (h) => h.callService(d, "media_pause", { entity_id: id }) };
    if (s === "off") return { icon: "power", label: "Turn on", run: (h) => h.callService(d, "turn_on", { entity_id: id }) };
    return { icon: "play", label: "Play", run: (h) => h.callService(d, "media_play", { entity_id: id }) };
  }
  if (d === "cover") {
    if (s === "open" || s === "opening") return { icon: "arrow-down", label: "Close", off: true, run: (h) => h.callService(d, "close_cover", { entity_id: id }) };
    return { icon: "arrow-up", label: "Open", run: (h) => h.callService(d, "open_cover", { entity_id: id }) };
  }
  if (d === "lock") return s === "unlocked" || s === "open" ? { icon: "lock", label: "Lock", off: true, run: (h) => h.callService(d, "lock", { entity_id: id }) } : null;
  if (d === "climate") {
    if (s !== "off") return { icon: "power", label: "Turn off", off: true, run: (h) => h.callService(d, "turn_off", { entity_id: id }) };
    return { icon: "power", label: "Turn on", run: (h) => h.callService(d, "turn_on", { entity_id: id }) };
  }
  if (d === "vacuum") {
    if (s === "cleaning") return { icon: "home", label: "Dock", off: true, run: (h) => h.callService(d, "return_to_base", { entity_id: id }) };
    return null;
  }
  return null;
}
// what "all of them" says, by what the shortcuts do
function ssAllLabel(acts) {
  const kinds = new Set(acts.map((a) => (a.toggle ? "off" : a.label)));
  if (kinds.size === 1) return { off: "Turn all off", Pause: "Pause all", Close: "Close all", Lock: "Lock all", Dock: "Dock all", "Turn off": "Turn all off" }[[...kinds][0]] || "Turn all off";
  return "Turn all off";
}

const SS_CSS = `
  .ss-sheet { --panel: var(--card); display:grid; grid-template-rows:auto minmax(0,1fr) auto; width:min(440px, calc(100% - 32px)); max-height:min(720px, calc(100% - 48px));
              background: var(--card); color: var(--txt); border-radius:28px; box-shadow:0 24px 64px rgba(0,0,0,.4); outline:none; overflow:hidden; }
  @media (max-width:600px) { .ss-sheet { width:100%; max-height:90%; border-radius:28px 28px 0 0; } }
  .ss-head { display:grid; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:12px; padding:16px 12px 12px 20px; }
  .ss-chip { width:40px; height:40px; border-radius:12px; display:grid; place-items:center; color: var(--c); background: color-mix(in srgb, var(--c) 14%, transparent); --mdc-icon-size:24px; }
  .ss-head h2 { margin:0; font-size:18px; font-weight:600; line-height:24px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ss-head small { display:block; font-size:13px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ss-list { overflow-y:auto; padding:0 8px 12px; scrollbar-width:thin; border-top:1px solid var(--edge); }
  .ss-area { display:flex; align-items:center; gap:6px; margin:0; padding:14px 12px 4px; font-size:13px; font-weight:600; color: var(--sub); --mdc-icon-size:16px; }
  .ss-row { display:flex; align-items:center; gap:12px; padding:6px 6px 6px 12px; border-radius:16px; min-height:56px; box-sizing:border-box; }
  .ss-row:hover { background: var(--well); }
  .ss-open { display:flex !important; align-items:center; gap:12px; flex:1; min-width:0; align-self:stretch; border-radius:12px; }
  .ss-open:focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .ss-ic { width:36px; height:36px; border-radius:50%; flex:none; display:grid; place-items:center; --mdc-icon-size:20px;
           color: var(--sub); background: color-mix(in srgb, var(--sub) 14%, transparent); transition: color .3s, background .3s; }
  .ss-row.on .ss-ic { color: var(--c); background: color-mix(in srgb, var(--c) 14%, transparent); }
  .ss-t { flex:1; min-width:0; }
  .ss-n, .ss-s { display:block; }
  .ss-n { font-size:15px; line-height:20px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ss-s { font-size:13px; line-height:18px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ss-row:not(.on) .ss-n { color: var(--sub); }
  /* the shortcut: a switch for things that turn on and off, a round button for the rest, a chevron when there is none */
  .ss-sw { flex:none; position:relative; width:52px; height:32px; border-radius:16px; background: color-mix(in srgb, var(--txt) 16%, transparent); transition: background .2s; }
  .ss-sw::after { content:""; position:absolute; top:4px; left:4px; width:24px; height:24px; border-radius:50%; background: var(--card); box-shadow:0 1px 3px rgba(0,0,0,.25); transition: transform .2s cubic-bezier(.2,.8,.2,1); }
  .ss-sw[aria-checked=true] { background: var(--c); } .ss-sw[aria-checked=true]::after { transform: translateX(20px); }
  .ss-btn { flex:none; display:flex !important; align-items:center; gap:6px; height:40px; padding:0 14px 0 10px; border-radius:20px; font-size:13px; font-weight:600; --mdc-icon-size:20px;
            color: var(--txt); background: color-mix(in srgb, var(--txt) 7%, transparent); }
  .ss-row.on .ss-btn { color: var(--c); background: color-mix(in srgb, var(--c) 16%, transparent); }
  .ss-go { flex:none; width:40px; display:grid; place-items:center; color: var(--sub); --mdc-icon-size:20px; }
  .ss-sw:focus-visible, .ss-btn:focus-visible, .ss-all:focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .ss-foot { padding:12px 16px 16px; border-top:1px solid var(--edge); }
  .ss-all { display:flex !important; align-items:center; justify-content:center; gap:8px; width:100%; height:48px; border-radius:16px; font-size:15px; font-weight:600;
            color: var(--card); background: var(--c); --mdc-icon-size:22px; }
  .ss-all[disabled] { opacity:.4; cursor:default; }
  .ss-empty { display:flex; flex-direction:column; align-items:center; gap:8px; padding:24px 20px 28px; color: var(--sub); font-size:14px; text-align:center; --mdc-icon-size:32px; }
`;

function openSummaryDialog(host, hass, title, subtitle, ids, color, icon) {
  ids = (ids || []).filter((id) => hass.states[id]);
  const prev = document.querySelector("hsc-dialog-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-dialog-root");
  const sh = root.attachShadow({ mode: "open" });
  sh.innerHTML = `<style>${MI_CSS}${SS_CSS}</style>
    <div class="mi in" style="--c:${color || "var(--primary-color)"}"><div class="ss-sheet" role="dialog" aria-modal="true" aria-labelledby="ss-t" tabindex="-1">
      <header class="ss-head"><span class="ss-chip"><ha-icon icon="${esc(icon || "mdi:format-list-bulleted")}"></ha-icon></span>
        <div style="min-width:0"><h2 id="ss-t">${esc(title)}</h2><small></small></div>
        <button class="mi-ib" data-close aria-label="Close" title="Close">${miIcon("close")}</button></header>
      <div class="ss-list"></div>
      <div class="ss-foot" hidden><button class="ss-all"></button></div>
    </div></div>`;
  const $ = (s) => sh.querySelector(s);
  const h = () => host._hass;
  // group by area when the list spans more than one
  const areaOf = (id) => entityArea(hass, id) || "";
  const areas = [...new Set(ids.map(areaOf))];
  const grouped = areas.length > 1;
  const order = grouped ? areas.slice().sort((a, b) => ((hass.areas[a] || {}).name || "~").localeCompare((hass.areas[b] || {}).name || "~")) : [""];
  const nameOf = (st) => (h().formatEntityName ? h().formatEntityName(st) : st.attributes.friendly_name || st.entity_id);
  let lastSig = "";

  function render() {
    const hs = h(), sts = ids.map((id) => hs.states[id]).filter(Boolean);
    const sig = JSON.stringify(sts.map((s) => [s.state, s.attributes.hvac_action]));
    if (sig === lastSig) return;
    lastSig = sig;
    const acts = new Map(sts.map((s) => [s.entity_id, ssAction(s)]));
    // a row is still to do while its shortcut would turn something off; without a shortcut, while Home Assistant calls it active
    const isOn = (s) => { const a = acts.get(s.entity_id); return a ? !!a.off : !!activeColor(s); };
    const active = sts.filter(isOn);
    // the scope, and once something has been flipped, how many are left
    $(".ss-head small").textContent = [active.length < sts.length ? `${active.length} of ${sts.length} left` : "", subtitle].filter(Boolean).join(" · ");
    const list = $(".ss-list"), top = list.scrollTop;
    list.innerHTML = sts.length ? "" : `<div class="ss-empty">${miIcon("check-circle-outline")}Nothing here right now.</div>`;
    for (const aId of order) {
      const rows = sts.filter((s) => !grouped || areaOf(s.entity_id) === aId);
      if (!rows.length) continue;
      if (grouped) {
        const a = hass.areas[aId];
        const hd = document.createElement("p"); hd.className = "ss-area";
        hd.innerHTML = `${miIcon(((a && a.icon) || "mdi:texture-box").replace(/^mdi:/, ""))}<span></span>`;
        hd.querySelector("span").textContent = (a && a.name) || "No area";
        list.appendChild(hd);
      }
      for (const st of rows) {
        const id = st.entity_id, act = acts.get(id), on = isOn(st);
        const row = document.createElement("div"); row.className = "ss-row" + (on ? " on" : ""); row.dataset.id = id;
        const c = activeColor(st) || (act && act.off ? activeColor({ ...st, state: "on" }) : null);
        if (c) row.style.setProperty("--c", c);
        row.innerHTML = `<button class="ss-open" data-open="${esc(id)}"><span class="ss-ic"${on ? "" : " hai-stroked"}></span><span class="ss-t"><span class="ss-n"></span><span class="ss-s"></span></span></button>`;
        const si = document.createElement("ha-state-icon"); si.hass = hs; si.stateObj = st; row.querySelector(".ss-ic").appendChild(si);
        row.querySelector(".ss-n").textContent = nameOf(st);
        row.querySelector(".ss-s").textContent = fstate(hs, st);
        row.querySelector(".ss-open").setAttribute("aria-label", `${nameOf(st)}: ${fstate(hs, st)}. Open`);
        let ctl;
        if (act && act.toggle) {
          ctl = document.createElement("button"); ctl.className = "ss-sw"; ctl.setAttribute("role", "switch"); ctl.setAttribute("aria-checked", String(act.on));
          ctl.setAttribute("aria-label", nameOf(st));
        } else if (act) {
          ctl = document.createElement("button"); ctl.className = "ss-btn"; ctl.innerHTML = `${miIcon(act.icon)}<span></span>`; ctl.querySelector("span").textContent = act.label;
          ctl.setAttribute("aria-label", `${act.label} ${nameOf(st)}`);
        } else {
          ctl = document.createElement("span"); ctl.className = "ss-go"; ctl.innerHTML = miIcon("chevron-right"); ctl.setAttribute("aria-hidden", "true");
        }
        if (act) ctl.dataset.flip = id;
        row.appendChild(ctl);
        list.appendChild(row);
      }
    }
    list.scrollTop = top;
    // all of them: the shortcuts that turn something off, while two or more are left
    const offs = sts.map((s) => acts.get(s.entity_id)).filter((a) => a && a.off);
    const foot = $(".ss-foot"), all = $(".ss-all");
    foot.hidden = !(ids.length > 1 && sts.some((s) => acts.get(s.entity_id)));
    all.disabled = offs.length < 1;
    all.innerHTML = `${miIcon(offs.length && !offs[0].toggle ? offs[0].icon : "power")}<span>${esc(offs.length ? ssAllLabel(offs) : "All done")}</span>`;
  }

  const sheet = $(".ss-sheet");
  sheet.addEventListener("click", (e) => {
    const t = e.target.closest("[data-flip],[data-open],[data-close],.ss-all");
    if (!t) return;
    if (t.hasAttribute("data-close")) return close();
    if (t.dataset.flip) {
      const st = h().states[t.dataset.flip], act = st && ssAction(st);
      if (act) { act.run(h()); t.classList.remove("settle"); void t.offsetWidth; t.classList.add("settle"); }
      return;
    }
    if (t.dataset.open) {
      const id = t.dataset.open, ent = h().entities[id], dev = ent && ent.device_id;
      close(true);
      return dev && h().devices && h().devices[dev] ? openDeviceDialog(host, dev, id) : openMoreInfo(host, id);
    }
    if (t.classList.contains("ss-all") && !t.disabled) {
      // one call per service, with every entity it applies to
      const calls = new Map();
      for (const id of ids) {
        const st = h().states[id], act = st && ssAction(st);
        if (!act || !act.off) continue;
        const d = domainOf(id), svc = act.toggle ? "turn_off" : { Pause: "media_pause", Close: "close_cover", Lock: "lock", "Turn off": "turn_off", Dock: "return_to_base" }[act.label];
        const k = d + "." + svc; if (!calls.has(k)) calls.set(k, []); calls.get(k).push(id);
      }
      for (const [k, list] of calls) { const [d, svc] = k.split("."); h().callService(d, svc, { entity_id: list }); }
      t.classList.remove("settle"); void t.offsetWidth; t.classList.add("settle");
    }
  });

  const timer = setInterval(render, 500);
  let closing = false;
  function close(now) {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    document.removeEventListener("keydown", onKey);
    if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) return root.remove();
    $(".mi").classList.remove("in"); $(".mi").classList.add("out");
    setTimeout(() => root.remove(), 180);
  }
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  $(".mi").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  document.body.appendChild(root);
  render();
  sheet.focus();
}
