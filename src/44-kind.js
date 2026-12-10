// ---------------------------------------------------------------------------
// Kinds of device (ha-icons benchmark, 8 Dec): a summary opens its kind in a dialog, and a room's heading opens a page
// of that kind in every area. Both show device cards under each area's name, which links to the area.
//
// The dialog: a summary's pictogram (the summary bar, an area card's counts) opens a small dashboard of those cards,
// in every area or in one, with a count and what you would do to all of them at the bottom: turn all off or on,
// pause or play all, lock all. A card in it opens its more-info sheet on top.

// where an area's page is: the navigation_base a card was given (the area grid passes it on), remembered for the dialog
let HSC_NAV = "";
const hscNavBase = (host) => (host && host._config && host._config.navigation_base) || HSC_NAV;
function hscNavigate(path) {
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
}

// Every device with something to show, one entry per device: its main entity first, as on an area's page
function hscDevices(hass) {
  const groups = new Map();
  for (const st of Object.values(hass.states)) {
    const id = st.entity_id, reg = hass.entities[id];
    if (!reg || reg.hidden || reg.entity_category) continue;
    if (!DOMAIN_RANK.includes(domainOf(id))) continue;
    const key = reg.device_id || id;
    (groups.get(key) || groups.set(key, []).get(key)).push(st);
  }
  const out = [];
  for (const [key, sts] of groups) {
    sts.sort((a, b) => DOMAIN_RANK.indexOf(domainOf(a.entity_id)) - DOMAIN_RANK.indexOf(domainOf(b.entity_id))
      || Number(a.state === "unavailable") - Number(b.state === "unavailable"));
    hscPickFirst(hass, key, sts);
    const p = sts[0], d = domainOf(p.entity_id);
    out.push({ key, id: p.entity_id, sts, area: entityArea(hass, p.entity_id) || "", group: (GROUPS.find(([, ds]) => ds.includes(d)) || ["Other"])[0] });
  }
  return out;
}
// areas in floor order, then by name; devices without an area last
function hscAreaOrder(hass, ids) {
  const fl = (a) => { const f = a && a.floor_id && hass.floors && hass.floors[a.floor_id]; return f ? (f.level ?? 0) : 999; };
  return [...ids].sort((x, y) => {
    const a = hass.areas[x], b = hass.areas[y];
    if (!a || !b) return Number(!a) - Number(!b);
    return fl(a) - fl(b) || a.name.localeCompare(b.name);
  });
}

// The kinds a summary can open. match: is this device of the kind; acts: the dialog's actions, [icon, label, service run]
const isOpening = (st) => domainOf(st.entity_id) === "binary_sensor" && ["door", "window", "garage_door", "opening"].includes(st.attributes.device_class);
// A device belongs to a kind when any of its shown entities is of that kind, not only its main one (a voice assistant's
// LED matrix is a light that is on, though the device's main entity is its media player). pick: the entity of the kind
// the card leads with: one that is on, else the main entity if it is of the kind, else the first.
function kindPick(v, of, on) {
  const hits = v.sts.filter(of); if (!hits.length) return null;
  return (hits.find(on) || hits.find((x) => x.entity_id === v.id) || hits[0]).entity_id;
}
const CLIMATE_D = ["climate", "humidifier", "water_heater", "fan"];
const KINDS = {
  lights: { title: "Lights", pick: (v) => kindPick(v, (x) => domainOf(x.entity_id) === "light", (x) => x.state === "on"), unit: "on",
    acts: [["lightbulb-off", "Turn all off", "off"], ["lightbulb-on", "Turn all on", "on"]] },
  media: { title: "Media players", pick: (v) => kindPick(v, (x) => domainOf(x.entity_id) === "media_player", (x) => x.state === "playing"), unit: "playing",
    acts: [["pause", "Pause all", "pause"], ["play", "Play all", "play"]] },
  security: { title: "Security", pick: (v) => kindPick(v, (x) => ["cover", "lock"].includes(domainOf(x.entity_id)) || isOpening(x), (x) => ["unlocked", "open", "opening", "on"].includes(x.state)),
    acts: [["lock", "Lock all", "lock"]] },
  climate: { title: "Climate", pick: (v) => kindPick(v, (x) => CLIMATE_D.includes(domainOf(x.entity_id)), (x) => !!activeColor(x))
      || (domainOf(v.id) === "sensor" ? kindPick(v, (x) => x.attributes.device_class === "temperature", () => false) : null),
    unit: "on", acts: [["power", "Turn all off", "off"], ["power", "Turn all on", "on"]] },
  maintenance: { title: "Maintenance" },
  energy: { title: "Energy" },
};
// an area card's counts by what they count
const KIND_OF = { lights: "lights", media: "media", heating: "climate", cooling: "climate", open: "security", unlocked: "security", problem: "maintenance", maintenance: "maintenance", security: "security", climate: "climate", energy: "energy" };

// What one action does to one device: the service to call on its main entity, or null when it would change nothing
function kindStep(hass, v, act) {
  const st = hass.states[v.id]; if (!st || st.state === "unavailable") return null;
  const d = domainOf(v.id), s = st.state;
  if (act === "lock") return d === "lock" && (s === "unlocked" || s === "open") ? ["lock", "lock"] : null;
  if (act === "pause") return d === "media_player" && s === "playing" ? [d, "media_pause"] : null;
  if (act === "play") return d === "media_player" && ["paused", "idle", "on"].includes(s) ? [d, "media_play"] : null;
  const can = ["light", "switch", "fan", "input_boolean", "climate", "humidifier", "media_player"].includes(d);
  if (!can) return null;
  const on = d === "climate" ? s !== "off" : d === "media_player" ? s !== "off" && s !== "standby" : s === "on";
  if (act === "off") return on ? [d, "turn_off"] : null;
  if (act === "on") return on ? null : [d, "turn_on"];
  return null;
}
// is a device counted as on, playing or unlocked, for the line at the bottom
function kindOn(hass, kind, v) {
  const st = hass.states[v.id]; if (!st) return false;
  if (kind === "security") return domainOf(v.id) === "lock" ? st.state === "unlocked" || st.state === "open" : false;
  if (kind === "media") return st.state === "playing";
  return !!activeColor(st) || (domainOf(v.id) === "climate" && st.state !== "off");
}

// the devices of a kind, in one area or all of them, as [[area id, [device]]]; ids: what the summary counts, for kinds with no rule
function kindAreas(hass, kind, areaId, ids) {
  const K = KINDS[kind] || {};
  let devs = hscDevices(hass);
  if (K.pick) devs = devs.map((v) => { const id = K.pick(v); return id ? { ...v, main: v.id, id } : null; }).filter(Boolean);
  if (!K.pick) {
    const want = new Set((ids || []).map((id) => (hass.entities[id] && hass.entities[id].device_id) || id));
    const have = new Set(devs.map((v) => v.key));
    devs = devs.filter((v) => want.has(v.key));
    // a counted entity of a device with nothing else to show (an update, a problem sensor): the entity itself
    for (const id of ids || []) {
      const key = (hass.entities[id] && hass.entities[id].device_id) || id;
      if (!have.has(key) && hass.states[id]) { devs.push({ key, id, sts: [hass.states[id]], area: entityArea(hass, id) || "", group: "Other" }); have.add(key); }
    }
  }
  if (areaId) devs = devs.filter((v) => v.area === areaId);
  const by = new Map();
  for (const v of devs) (by.get(v.area) || by.set(v.area, []).get(v.area)).push(v);
  for (const list of by.values()) list.sort((a, b) => devName(hass, a.key, a.id).localeCompare(devName(hass, b.key, b.id)));
  return hscAreaOrder(hass, by.keys()).map((a) => [a, by.get(a)]);
}

const KD_CSS = `
  /* a column, so the list scrolls inside the sheet's max height (a grid row of 1fr does not, without a set height) */
  .kd-sheet { --panel: var(--card); position:relative; display:flex; flex-direction:column; width:min(880px, calc(100% - 32px)); max-height:min(760px, calc(100% - 48px));
              background: var(--card); color: var(--txt); border-radius:28px; box-shadow:0 24px 64px rgba(0,0,0,.4); outline:none; overflow:hidden; }
  @media (max-width:600px) { .kd-sheet { width:100%; max-height:90%; border-radius:28px 28px 0 0; } .kd-sheet .mi-head { padding-top:22px !important; } .kd-foot { padding-bottom:max(24px, calc(env(safe-area-inset-bottom) + 12px)) !important; } }
  .kd-sheet > .mi-head, .kd-foot { flex:none; }
  .kd-body { flex:1 1 auto; min-height:0; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; overflow-y:auto; padding:0 20px 20px; scrollbar-width:thin; container-type:inline-size; }
  /* half-column tracks as on the pages: two cards a row on a phone (each exactly half), three in the wider sheet */
  .kd-body .dgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-flow: row dense; }
  @container (min-width: 520px) { .kd-body .dgrid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
  .kd-body .dcard2 { --ha-card-background: var(--card); }
  .kd-area { display:flex; margin:16px 0 8px; }
  .kd-area:first-child { margin-top:8px; }
  .kd-al { display:flex !important; align-items:center; gap:6px; margin-inline:-8px; padding:4px 6px 4px 8px; border-radius:10px;
           font-size:18px; font-weight:700; line-height:24px; color: var(--txt); --mdc-icon-size:20px; }
  .kd-al ha-icon { color: var(--sub); }
  button.kd-al:hover { background: var(--well); }
  button.kd-al:focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .kd-foot { display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:12px 16px 16px 24px; border-top:1px solid var(--edge); }
  .kd-foot > span { margin-right:auto; font-size:14px; color: var(--sub); }
  .kd-foot .mi-btn { height:48px; border-radius:16px; --mdc-icon-size:20px; }
  .kd-foot .mi-btn[disabled] { opacity:.4; cursor:default; }
  .kd-empty { padding:24px 4px; color: var(--sub); }
`;

function openKindDialog(host, kind, areaId, ids, origin) {
  kind = KIND_OF[kind] || kind;
  const K = KINDS[kind] || { title: kind };
  const prev = document.querySelector("hsc-kind-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-kind-root");
  const sh = root.attachShadow({ mode: "open" });
  const h = () => host._hass;
  const area = areaId && h().areas[areaId];
  sh.innerHTML = `<style>${MI_CSS}${DEVICE_CSS}${SHORTCUT_CSS}${KD_CSS}${HSC_GRAB_CSS}</style>
    <div class="mi in"><div class="kd-sheet" role="dialog" aria-modal="true" aria-labelledby="kd-t" tabindex="-1"><div class="hsc-grab" aria-hidden="true"></div>
      <header class="mi-head" style="padding-top:20px"><div style="min-width:0"><h2 id="kd-t"></h2></div><span></span>
        <button class="mi-ib" data-close aria-label="Close" title="Close">${miIcon("close")}</button></header>
      <div class="kd-body"></div><footer class="kd-foot" hidden></footer>
    </div></div>`;
  const $ = (s) => sh.querySelector(s);
  $("#kd-t").textContent = K.title;
  // the title only: the area headings below already say where (and one area's dialog shows just that heading)
  const base = hscNavBase(host);
  let lastSig = "";

  function render() {
    { const ks = sh.querySelector(".kd-sheet"); if (ks && ks.dataset.drag) return; }  // in the finger's hand: the next tick draws
    const hs = h(), list = kindAreas(hs, kind, areaId, ids), devs = list.flatMap(([, d]) => d);
    const sig = JSON.stringify(devs.map((v) => v.sts.map((s) => [s.entity_id, s.state, s.attributes.brightness, s.attributes.hvac_action, s.attributes.current_position, s.attributes.media_title, s.entity_id.startsWith("camera.") ? 1 : s.attributes.entity_picture, s.attributes.rgb_color, s.attributes.color_temp_kelvin, s.attributes.percentage, s.attributes.is_volume_muted, s.attributes.temperature])));
    if (sig === lastSig) return;
    lastSig = sig;
    const body = $(".kd-body"), top = body.scrollTop;
    body.innerHTML = devs.length ? "" : `<div class="kd-empty">Nothing here right now.</div>`;
    for (const [aId, ds] of list) {
      const a = hs.areas[aId];
      const hd = document.createElement("h3"); hd.className = "kd-area";
      const link = a && base;
      hd.innerHTML = `<${link ? `button data-area="${esc(aId)}"` : "span"} class="kd-al"><ha-icon icon="${esc((a && a.icon) || "mdi:texture-box")}"></ha-icon><span></span>${link ? `<ha-icon icon="mdi:chevron-right"></ha-icon>` : ""}</${link ? "button" : "span"}>`;
      hd.querySelector(".kd-al > span").textContent = a ? a.name : "No area";
      body.appendChild(hd);
      const grid = document.createElement("div"); grid.className = "dgrid";
      for (const v of ds) { const m = deviceModel(hs, v.key, v.main || v.id); if (m) grid.appendChild(buildDeviceCard(host, m, { root: sh, lead: v.id !== m.id ? v.id : null })); }
      body.appendChild(grid);
    }
    body.scrollTop = top;
    // the count, and what you would do to all of them; an action that would change nothing is greyed out
    const foot = $(".kd-foot");
    foot.hidden = !devs.length;
    if (!devs.length) return;
    const on = devs.filter((v) => kindOn(hs, kind, v)).length;
    const line = kind === "security" ? (on ? `${on} unlocked` : devs.some((v) => domainOf(v.id) === "lock") ? "All locked" : `${devs.length} device${devs.length > 1 ? "s" : ""}`)
      : K.unit ? `${on} of ${devs.length} ${K.unit}` : `${devs.length} device${devs.length > 1 ? "s" : ""}`;
    foot.innerHTML = `<span>${esc(line)}</span>` + (K.acts || []).map(([icon, label, act]) =>
      `<button class="mi-btn wide" data-act="${act}"${devs.some((v) => kindStep(hs, v, act)) ? "" : " disabled"}>${miIcon(icon)}${esc(label)}</button>`).join("");
  }

  const sheet = $(".kd-sheet");
  sheet.addEventListener("click", (e) => {
    const t = e.target.closest("[data-close],[data-area],[data-act]");
    if (!t) return;
    if (t.hasAttribute("data-close")) return close();
    if (t.dataset.area) { close(true); return hscNavigate(base + t.dataset.area); }
    if (t.dataset.act && !t.disabled) {
      // one call per service, with every entity it applies to
      const hs = h(), calls = new Map();
      for (const [, ds] of kindAreas(hs, kind, areaId, ids)) for (const v of ds) {
        const step = kindStep(hs, v, t.dataset.act); if (!step) continue;
        const k = step.join("."); if (!calls.has(k)) calls.set(k, []); calls.get(k).push(v.id);
      }
      for (const [k, list] of calls) { const [d, svc] = k.split("."); hs.callService(d, svc, { entity_id: list }); }
    }
  });

  hscSheetDrag(sheet, [sh.querySelector(".hsc-grab"), sh.querySelector(".mi-head")], (now, ms) => close(now, ms), [sh.querySelector(".kd-body")]);
  const timer = setInterval(render, 500);
  let closing = false;
  function close(now, ms) {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    document.removeEventListener("keydown", onKey); window.removeEventListener("resize", place);
    if (now === true) return root.remove();
    hscSheetOut($(".mi"), sheet, now, () => root.remove(), ms);
  }
  // Escape closes the device sheet on top first
  const onKey = (e) => { if (e.key === "Escape" && !document.querySelector("hsc-dialog-root")) close(); };
  document.addEventListener("keydown", onKey);
  $(".mi").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  document.body.appendChild(root);
  render();
  // On a wide screen the sheet opens over the summary that opened it, centred on it as far as the window allows, rising
  // into place from a little lower (or dropping from above, for a summary above its middle), as the device dialog does
  let placed = false, at = origin && origin.getBoundingClientRect();  // where it was tapped (the summary may redraw meanwhile)
  function place() {
    if (!at || matchMedia("(max-width:600px)").matches) { if (placed) { Object.assign(sheet.style, { position: "", left: "", top: "", margin: "" }); placed = false; } return; }
    if (origin && origin.isConnected) at = origin.getBoundingClientRect();
    const c = at, W = sheet.offsetWidth, H = sheet.offsetHeight, m = 16;
    const left = Math.max(m, Math.min(innerWidth - W - m, c.left + c.width / 2 - W / 2)), top = Math.max(m, Math.min(innerHeight - H - m, c.top + c.height / 2 - H / 2));
    Object.assign(sheet.style, { position: "fixed", left: left + "px", top: top + "px", margin: "0" });
    if (!placed) sheet.style.setProperty("--lift", (c.top + c.height / 2 < top + H / 2 - 24 ? -28 : 28) + "px");
    placed = true;
  }
  place();
  // it grows as its content arrives: keep it inside the window
  new ResizeObserver(() => { if (!closing) place(); }).observe(sheet);
  window.addEventListener("resize", place);
  sheet.focus();
}

// The kind page, opened from a room's heading: that kind of device in every area. It reads the kind (and an area, to stay
// in one) from the address: <kind page>?kind=Lights&from=<area id>. Put it alone in a subview.
class KindDeviceGrid extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._sig = null; if (this._config.navigation_base) HSC_NAV = this._config.navigation_base; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  connectedCallback() {
    this._onLoc = () => { this._sig = null; this._struct = null; if (this._hass) this.hass = this._hass; };
    window.addEventListener("location-changed", this._onLoc); window.addEventListener("popstate", this._onLoc);
  }
  disconnectedCallback() {
    window.removeEventListener("location-changed", this._onLoc); window.removeEventListener("popstate", this._onLoc); hscHeader(this, false);
    clearTimeout(this._hscLater);
  }
  set hass(hass) {
    this._hass = hass;
    window.__hscHass = hass; hscUpdStart(hass);
    if (this._config.hide_header) hscHeader(this, true);
    const q = new URLSearchParams(location.search), kind = q.get("kind") || "", from = q.get("from") || "", only = q.get("area") || "";
    const doms = (GROUPS.find(([g]) => g === kind) || [, []])[1];
    // all: true lists every device, whatever its kind (a test page for the cards)
    const devs = this._config.all ? hscDevices(hass).filter((v) => !only || v.area === only) : hscDevices(hass).map((v) => { const id = kindPick(v, (x) => doms.includes(domainOf(x.entity_id)), (x) => !!activeColor(x)); return id ? { ...v, main: v.id, id } : null; })
      .filter((v) => v && (!only || v.area === only));
    const cardSig = (v) => JSON.stringify([v.id, v.main, v.sts.map((s) => [s.entity_id, s.state, s.attributes.brightness, s.attributes.hvac_action, s.attributes.current_position, s.attributes.media_title, s.entity_id.startsWith("camera.") ? 1 : s.attributes.entity_picture, s.attributes.rgb_color, s.attributes.color_temp_kelvin, s.attributes.percentage, s.attributes.is_volume_muted, s.attributes.temperature])]);
    hscOnLayout(this, () => "kind", () => { this._sig = this._struct = null; if (this._hass) this.hass = this._hass; });
    const sig = JSON.stringify([hscLayout("kind"), hscGroup("kind"), kind, from, only, devs.map(cardSig)]);
    if (sig === this._sig) return;
    if (hscHold(this)) return;  // a finger on the page: draw once it lifts
    this._sig = sig;
    // the same devices in the same places: only the cards whose device changed are drawn again
    const mode = hscGroup("kind");
    const struct = JSON.stringify([mode, kind, from, only, devs.map((v) => [v.key, v.area, v.id])]);
    if (struct === this._struct && this._cards) {
      for (const v of devs) {
        const c = this._cards.get(v.key), cs = cardSig(v);
        if (!c || c.sig === cs) continue;
        const m = deviceModel(hass, v.key, v.main || v.id); if (!m) continue;
        const el = buildDeviceCard(this, m, { lead: v.id !== m.id ? v.id : null, list: hscLayout("kind") === "list" });
        c.el.replaceWith(el); c.el = el; c.sig = cs;
      }
      return;
    }
    this._struct = struct;
    this._render(hass, kind, from, only, devs, cardSig);
  }
  _render(hass, kind, from, only, devs, cardSig) {
    const list = hscLayout("kind") === "list";
    this._cards = new Map();
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const base = hscNavBase(this), back = hass.areas[from] ? hass.areas[from].name : "Home";
    const by = new Map();
    for (const v of devs) (by.get(v.area) || by.set(v.area, []).get(v.area)).push(v);
    this.shadowRoot.innerHTML = `<style>${DEVICE_CSS}${SHORTCUT_CSS}
        :host { display:block; container-type:inline-size; }${HSC_GLASS_CSS}
        .hdr { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; } .hl { min-width:0; } .hdr > .hsc-gl { margin-bottom:8px; flex:none; }
        .back { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:6px; margin:-6px 0 8px -6px; padding:6px 10px 6px 6px;
                border-radius:999px; font-size:14px; color: var(--secondary-text-color); --mdc-icon-size:20px; }
        .back:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
        .back:focus-visible, .al:focus-visible { outline:2px solid var(--primary-color); }
        .sub { font-size:16px; color: var(--secondary-text-color); }
        h1 { margin:0 0 8px; font-size:clamp(28px, 6cqi, 40px); font-weight:700; letter-spacing:-1px; line-height:1.1; color: var(--primary-text-color); }
        h2 { display:flex; margin:24px 4px 10px; }
        .al { all:unset; box-sizing:border-box; display:flex; align-items:center; gap:6px; margin-inline:-8px; padding:2px 6px 2px 8px; border-radius:10px;
              font-size:20px; font-weight:700; line-height:26px; color: var(--primary-text-color); --mdc-icon-size:20px; }
        .al ha-icon { color: var(--secondary-text-color); }
        button.al { cursor:pointer; } button.al:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
        .empty { color: var(--secondary-text-color); padding:8px 4px; }
      </style>
      <div class="hdr"><div class="hl"><button class="back"><ha-icon icon="mdi:arrow-left"></ha-icon><span></span></button>${only && hass.areas[only] ? `<div class="sub"></div>` : ""}<h1></h1></div>${hscViewMenu("kind")}</div>
      ${devs.length ? "" : `<div class="empty">No ${esc(kind.toLowerCase() || "devices")} in any area.</div>`}`;
    this.shadowRoot.querySelector(".back span").textContent = back;
    hscLayoutWire(this.shadowRoot);
    this.shadowRoot.querySelector("h1").textContent = this._config.all ? this._config.title || `All devices (${devs.length})` : kind || "Devices";
    const sub = this.shadowRoot.querySelector(".sub"); if (sub) sub.textContent = hass.areas[only].name;
    this.shadowRoot.querySelector(".back").addEventListener("click", () => (from && base ? hscNavigate(base + from) : history.back()));
    // the groups: by room (rooms in the home's order), or one grid
    const mode = hscGroup("kind"), byName = (x, y) => devName(hass, x.key, x.id).localeCompare(devName(hass, y.key, y.id));
    let groups;
    if (mode === "none") groups = [{ devs: devs.slice() }];
    else groups = hscAreaOrder(hass, by.keys()).map((aId) => { const a = hass.areas[aId];
      return { title: a ? a.name : "No area", icon: (a && a.icon) || "mdi:texture-box", go: a && base ? base + aId : null, devs: by.get(aId) }; });
    for (const g of groups) {
      if (g.title) {
        const hd = document.createElement("h2"), link = !!g.go;
        hd.innerHTML = `<${link ? "button" : "span"} class="al"><ha-icon icon="${esc(g.icon)}"></ha-icon><span></span>${link ? `<ha-icon icon="mdi:chevron-right"></ha-icon>` : ""}</${link ? "button" : "span"}>`;
        hd.querySelector(".al > span").textContent = g.title;
        if (link) hd.querySelector(".al").addEventListener("click", () => hscNavigate(g.go));
        this.shadowRoot.appendChild(hd);
      }
      const grid = document.createElement("div"); grid.className = "dgrid" + (list ? " list" : "");
      for (const v of g.devs.sort(byName)) {
        const m = deviceModel(hass, v.key, v.main || v.id); if (!m) continue;
        const el = buildDeviceCard(this, m, { lead: v.id !== m.id ? v.id : null, list });
        grid.appendChild(el); this._cards.set(v.key, { el, sig: cardSig ? cardSig(v) : "" });
      }
      this.shadowRoot.appendChild(grid);
    }
  }
}
