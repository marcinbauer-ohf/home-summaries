// ---------------------------------------------------------------------------
// Device card: one card per device. Main entity with its own control, up to two more readings,
// and a tap that opens the whole device (every entity as a chip).
const ROW_RANK = ["power", "energy", "temperature", "humidity", "battery", "illuminance", "carbon_dioxide", "pm25", "voltage", "current"];
function devEntities(hass, key) {
  if (!hass.devices[key]) return hass.states[key] ? [key] : [];
  return Object.values(hass.entities).filter((e) => e.device_id === key && !e.hidden && hass.states[e.entity_id]).map((e) => e.entity_id);
}
function devName(hass, key, fallbackId) {
  const d = hass.devices[key];
  if (d) return d.name_by_user || d.name;
  const st = hass.states[fallbackId || key];
  return st ? st.attributes.friendly_name || st.entity_id : key;
}
function shortName(hass, id, dname) {
  const st = hass.states[id];
  const full = (st && st.attributes.friendly_name) || id;
  if (dname && full.startsWith(dname)) {
    const rest = full.slice(dname.length).trim();
    if (rest) return rest.charAt(0).toUpperCase() + rest.slice(1);
  }
  const dc = st && st.attributes.device_class;
  return full === dname && dc ? dc.charAt(0).toUpperCase() + dc.slice(1).replace(/_/g, " ") : full;
}
const fstate = (hass, st) => (hass.formatEntityState ? hass.formatEntityState(st) : st.state);
function areaNameOf(hass, id) { const a = entityArea(hass, id); return a && hass.areas && hass.areas[a] ? hass.areas[a].name : ""; }
function controlType(st) {
  const d = domainOf(st.entity_id), a = st.attributes;
  if (st.state === "unavailable") return null;
  if (["light", "switch", "fan", "input_boolean", "siren"].includes(d)) return "toggle";
  if (d === "lock") return "lock";
  if (d === "climate" && typeof a.temperature === "number") return "climate";
  if (d === "media_player" && ["playing", "paused", "idle", "on"].includes(st.state)) return "media";
  if (d === "cover") return "cover";
  return null;
}
function deviceModel(hass, key, primaryId) {
  const p = hass.states[primaryId];
  if (!p) return null;
  const dname = devName(hass, key, primaryId);
  const ents = devEntities(hass, key);
  const cat = (id) => hass.entities[id] && hass.entities[id].entity_category;
  const rows = ents.filter((id) => id !== primaryId && !cat(id) && ["sensor", "binary_sensor"].includes(domainOf(id))
      && !["unavailable", "unknown"].includes(hass.states[id].state))
    .sort((a, b) => {
      const ra = ROW_RANK.indexOf(hass.states[a].attributes.device_class), rb = ROW_RANK.indexOf(hass.states[b].attributes.device_class);
      return (ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb);
    }).slice(0, 2)
    .map((id) => ({ id, label: shortName(hass, id, dname), value: fstate(hass, hass.states[id]) }));
  const pshort = shortName(hass, primaryId, dname);
  const own = pshort && pshort !== dname && !["Light", "Switch"].includes(pshort) ? pshort : "";
  return { key, id: primaryId, name: dname, area: areaNameOf(hass, primaryId), state: (own ? own + " · " : "") + fstate(hass, p),
           raw: p.state, target: p.attributes.temperature, color: activeColor(p), control: controlType(p), rows, count: ents.length,
           off: p.state === "unavailable" };
}
function makeControl(host, st, big) {
  const hass = host._hass, type = controlType(st);
  if (!type) return null;
  const d = domainOf(st.entity_id), id = st.entity_id, call = (dom, svc, data = {}) => host._hass.callService(dom, svc, { entity_id: id, ...data });
  const stop = (fn) => (e) => { e.stopPropagation(); fn(e); };
  let el;
  if (type === "toggle") {
    el = document.createElement("button");
    el.className = "ctl tgl" + (st.state === "on" ? " on" : "");
    el.setAttribute("aria-label", st.state === "on" ? "Turn off" : "Turn on");
    el.innerHTML = `<span class="knob"></span>`;
    el.style.setProperty("--tgl", activeColor({ ...st, state: "on" }) || "var(--primary-color)");
    el.addEventListener("click", stop(() => call(d, "toggle")));
  } else if (type === "climate") {
    el = document.createElement("div");
    el.className = "ctl step";
    const t = st.attributes.temperature, step = st.attributes.target_temp_step || 0.5;
    el.innerHTML = `<button aria-label="Lower">−</button><span>${fmt(t)}°</span><button aria-label="Raise">+</button>`;
    const [minus, plus] = el.querySelectorAll("button");
    minus.addEventListener("click", stop(() => call("climate", "set_temperature", { temperature: Math.round((t - step) * 10) / 10 })));
    plus.addEventListener("click", stop(() => call("climate", "set_temperature", { temperature: Math.round((t + step) * 10) / 10 })));
    el.addEventListener("click", (e) => e.stopPropagation());
  } else {
    el = document.createElement("button");
    el.className = "ctl round";
    let icon = "mdi:gesture-tap", label = "";
    if (type === "lock") { const locked = st.state === "locked"; icon = locked ? "mdi:lock" : "mdi:lock-open-variant"; label = locked ? "Locked" : "Lock";
      el.style.color = locked ? "var(--state-lock-locked-color, #43a047)" : COLOR.unlocked;
      el.addEventListener("click", stop(() => (locked ? openMoreInfo(host, id) : call("lock", "lock")))); }
    if (type === "media") { const playing = st.state === "playing"; icon = playing ? "mdi:pause" : "mdi:play"; label = playing ? "Pause" : "Play";
      el.style.color = COLOR.media; el.addEventListener("click", stop(() => call("media_player", "media_play_pause"))); }
    if (type === "cover") { const open = st.state === "open" || st.state === "opening"; icon = open ? "mdi:arrow-down" : "mdi:arrow-up"; label = open ? "Close" : "Open";
      el.style.color = "var(--state-cover-active-color, #9c27b0)"; el.addEventListener("click", stop(() => call("cover", open ? "close_cover" : "open_cover"))); }
    el.setAttribute("aria-label", label);
    el.innerHTML = `<ha-icon icon="${icon}"></ha-icon>`;
  }
  if (big) el.classList.add("big");
  return el;
}
const DEVICE_CSS = `
  :host { font-family: ${HSC_FONT}; }
  .dgrid { display:grid; gap:8px; grid-template-columns: minmax(0, 1fr); }
  @container (min-width: 520px) { .dgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @container (min-width: 860px) { .dgrid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @container (min-width: 1150px) { .dgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  @container (max-width: 519px) {
    .dgrid.rows2 { grid-template-columns:none; grid-template-rows:repeat(2, auto); grid-auto-flow:column; grid-auto-columns: 86%;
                   overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory; scrollbar-width:none; overscroll-behavior-x:contain; }
    .dgrid.rows2::-webkit-scrollbar { display:none; }
    .dgrid.rows2 > * { scroll-snap-align:start; }
  }
  .dcard { box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; gap:10px; padding:12px; min-width:0; position:relative;
           border-radius:16px; background: var(--ha-card-background, var(--card-background-color, #fff)); border: 1px solid var(--divider-color, #e0e0e0); }
  .dcard:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .03); }
  .dcard.off { opacity:.55; }
  .dtop { display:flex; align-items:center; gap:12px; min-width:0; }
  .dic { width:40px; height:40px; border-radius:20px; flex:none; display:flex; align-items:center; justify-content:center; position:relative;
         color: var(--state-inactive-color, #8a8a8a); --mdc-icon-size:24px; overflow:hidden; }
  .dic::before { content:""; position:absolute; inset:0; background: currentColor; opacity:.18; }
  .dt { flex:1; min-width:0; }
  .da { font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dn { font-size:16px; font-weight:500; line-height:22px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ds { font-size:13px; line-height:18px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .drows { border-top:1px solid var(--divider-color, #e0e0e0); padding-top:6px; display:flex; flex-direction:column; }
  .drow { display:flex; justify-content:space-between; gap:12px; font-size:13px; line-height:24px; min-width:0; }
  .drow .l { color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .drow .v { color: var(--secondary-text-color); white-space:nowrap; }
  .dmore { position:absolute; right:12px; bottom:10px; font-size:12px; color: var(--secondary-text-color); }
  .ctl { flex:none; }
  button.ctl, .ctl button { all:unset; box-sizing:border-box; cursor:pointer; }
  .tgl { width:48px; height:28px; border-radius:14px; padding:3px; background: rgba(var(--rgb-primary-text-color, 0,0,0), .15); display:flex; transition: background .2s; }
  .tgl .knob { width:22px; height:22px; border-radius:11px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.3); transition: transform .2s; }
  .tgl.on { background: var(--tgl); } .tgl.on .knob { transform: translateX(20px); }
  .tgl.big { width:64px; height:36px; border-radius:18px; } .tgl.big .knob { width:30px; height:30px; border-radius:15px; } .tgl.big.on .knob { transform: translateX(28px); }
  .round { width:40px; height:40px; border-radius:20px; display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden; --mdc-icon-size:22px; }
  .round::before { content:""; position:absolute; inset:0; background: currentColor; opacity:.15; }
  .round.big { width:56px; height:56px; border-radius:28px; --mdc-icon-size:28px; }
  .step { display:flex; align-items:center; gap:4px; padding:3px; border-radius:20px; background: rgba(var(--rgb-primary-text-color, 0,0,0), .06);
          font-size:14px; font-weight:500; color: var(--primary-text-color); }
  .step button { width:30px; height:30px; border-radius:15px; display:flex; align-items:center; justify-content:center; font-size:18px;
                 background: var(--card-background-color, #fff); color: ${"var(--state-climate-heat-color, #ff8100)"}; }
  .step.big { font-size:20px; padding:4px; gap:10px; border-radius:26px; } .step.big button { width:44px; height:44px; border-radius:22px; font-size:24px; }
${D01_CSS}`;
// Extra readings under the main state. Off for now: the code stays so it can come back.
const SHOW_DEVICE_ROWS = false;
// Row of up to three shortcuts at the bottom of the card. Off: the card now has one shortcut next to the name.
const SHOW_SHORTCUT_ROW = false;
// The device card is not a tile: the device itself is drawn as a bare glyph (no circle, so it does not read as a toggle),
// and the things you can do sit apart, at the bottom, as shortcuts with their entity icons.
const SHORTCUT_DOMAINS = ["light", "switch", "fan", "cover", "lock", "media_player", "climate", "button", "input_boolean", "siren", "vacuum"];
function deviceGlyph(hass, m) {
  const st = hass.states[m.id], d = domainOf(m.id), dc = st && st.attributes.device_class;
  const byClass = { outlet: "mdi:power-socket-eu", tv: "mdi:television", speaker: "mdi:speaker", garage: "mdi:garage", door: "mdi:door",
    window: "mdi:window-closed-variant", blind: "mdi:blinds", shade: "mdi:roller-shade", curtain: "mdi:curtains", motion: "mdi:motion-sensor",
    temperature: "mdi:thermometer", humidity: "mdi:water-percent", power: "mdi:meter-electric-outline", energy: "mdi:meter-electric-outline" };
  const byDomain = { light: "mdi:ceiling-light-outline", switch: "mdi:power-socket-eu", fan: "mdi:fan", cover: "mdi:blinds", lock: "mdi:lock-smart",
    media_player: "mdi:speaker", climate: "mdi:thermostat", vacuum: "mdi:robot-vacuum", camera: "mdi:cctv", sensor: "mdi:access-point",
    binary_sensor: "mdi:leak", button: "mdi:gesture-tap-button", update: "mdi:chip", siren: "mdi:alarm-light-outline" };
  return byClass[dc] || byDomain[d] || "mdi:devices";
}
function deviceShortcuts(hass, key, primaryId) {
  const cat = (id) => hass.entities[id] && hass.entities[id].entity_category;
  const ids = devEntities(hass, key).filter((id) => SHORTCUT_DOMAINS.includes(domainOf(id)) && !cat(id) && hass.states[id].state !== "unavailable");
  ids.sort((a, b) => Number(b === primaryId) - Number(a === primaryId) || SHORTCUT_DOMAINS.indexOf(domainOf(a)) - SHORTCUT_DOMAINS.indexOf(domainOf(b)));
  return ids.slice(0, 3);
}
function runShortcut(host, key, id) {
  const st = host._hass.states[id], d = domainOf(id), call = (dom, svc, data = {}) => host._hass.callService(dom, svc, { entity_id: id, ...data });
  if (["light", "switch", "fan", "input_boolean", "siren"].includes(d)) return call(d, "toggle");
  if (d === "lock") return st.state === "locked" ? openMoreInfo(host, id) : call("lock", "lock");
  if (d === "media_player") return call("media_player", "media_play_pause");
  if (d === "cover") return call("cover", st.state === "open" || st.state === "opening" ? "close_cover" : "open_cover");
  if (d === "button") return call("button", "press");
  if (d === "vacuum") return call("vacuum", st.state === "cleaning" ? "return_to_base" : "start");
  return openDeviceDialog(host, key, id);
}
const SHORTCUT_CSS = `
  .dcard2 { box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between; gap:14px; padding:14px; min-width:0;
            border-radius:20px; background: var(--ha-card-background, var(--card-background-color, #fff)); border: 1px solid var(--divider-color, #e0e0e0); }
  .dcard2:hover { border-color: rgba(var(--rgb-primary-text-color, 0,0,0), .24); }
  .dcard2.off { opacity:.55; }
  .dhead { display:flex; align-items:flex-start; gap:10px; min-width:0; }
  .dhead .dt { flex:1; min-width:0; }
  .dglyph { flex:none; --mdc-icon-size:36px; color: var(--secondary-text-color); opacity:.75; }
  .dglyph.lg { --mdc-icon-size:40px; align-self:flex-start; opacity:.8; }
  .dart { align-self:flex-start; line-height:0; }
  .dbot { display:flex; align-items:flex-end; gap:12px; min-width:0; }
  .dbot .dt { flex:1; min-width:0; }
  .sc.one { flex:none; width:44px; height:44px; padding:0; border-radius:14px; --mdc-icon-size:22px; }
  .dcard2 .dn { white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; }
  .scs { display:flex; gap:6px; min-width:0; }
  .sc { all:unset; box-sizing:border-box; cursor:pointer; flex:1 1 0; min-width:0; height:40px; padding:0 10px; border-radius:12px;
        display:flex; align-items:center; justify-content:center; gap:6px; position:relative; overflow:hidden;
        font-size:13px; font-weight:500; color: var(--primary-text-color); background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); --mdc-icon-size:20px; }
  .sc::before { content:""; position:absolute; inset:0; background: var(--sc, transparent); opacity:.2; }
  .sc > * { position:relative; }
  .sc ha-state-icon { color: var(--sc, var(--secondary-text-color)); flex:none; }
  .sc span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .sc:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .09); }
  .sc:focus-visible { outline:2px solid var(--primary-color); outline-offset:1px; }
  .dreading { font-size:22px; line-height:28px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
`;
// Device artwork from ha-icons (loaded as its own module, window.HAI_ART). Home Assistant devices have no type,
// so the artwork comes from the device's entities ("entity signature"); no match keeps the main entity's icon.
function devArtKey(hass, key, primaryId) {
  if (!window.HAI_ART || !key) return null;
  const ents = devEntities(hass, key).filter((id) => hass.states[id]);
  const dc = (id) => hass.states[id].attributes.device_class;
  const has = (d, c) => ents.some((id) => domainOf(id) === d && (!c || dc(id) === c));
  const dev = hass.devices && hass.devices[key];
  const name = (devName(hass, key, primaryId) + " " + ((dev && dev.model) || "")).toLowerCase();
  if (has("fan") && (has("sensor", "pm25") || /purifier/.test(name))) return "purifier";
  if (has("climate")) return "thermostat";
  if (has("vacuum")) return "vacuum";
  if (has("lock")) return "lock";
  if (ents.some((id) => domainOf(id) === "cover" && ["blind", "shade", "curtain", "awning", "shutter", undefined].includes(dc(id)))) return "blind";
  if (has("event", "doorbell") || /doorbell/.test(name)) return "doorbell";
  if (has("camera")) return "camera";
  if (has("media_player")) return has("media_player", "tv") || /\btv\b|television/.test(name) ? "tv" : "speaker";
  if (has("fan")) return "fan";
  if (has("light")) return /pendant|ceiling/.test(name) ? "pendant" : /floor|lamp/.test(name) ? "lamp" : "bulb";
  if (has("binary_sensor", "smoke") || /smoke/.test(name)) return "smoke";
  if (has("sensor", "carbon_dioxide")) return "air";
  if (/(?<!dish)wash|dryer/.test(name)) return "washer";
  if (has("switch") && (has("sensor", "power") || has("sensor", "energy") || has("switch", "outlet") || /plug|socket|outlet/.test(name))) return "plug";
  if ((has("sensor", "energy") || has("sensor", "power")) && !has("switch")) return "meter";
  if (has("binary_sensor", "motion") || has("binary_sensor", "occupancy")) return "motion";
  if (/\bhub\b|bridge|gateway/.test(name)) return "hub";
  return null;
}
// The drawing's state, from the main entity: off empties the trait; a blind follows its position.
function devArtState(st, pos) {
  if (!st) return { off: true };
  const d = domainOf(st.entity_id), a = st.attributes;
  const unavail = st.state === "unavailable";
  const off = unavail || (d === "sensor" || d === "lock" ? false : !activeColor(st));
  const out = { off, unavail };
  if (d === "cover") out.pos = pos != null ? pos : typeof a.current_position === "number" ? a.current_position : (st.state === "open" ? 100 : 0);
  if (d === "climate" && typeof a.temperature === "number") {
    const lo = a.min_temp ?? 7, hi = a.max_temp ?? 35;
    out.t = Math.round(a.temperature); out.f = Math.max(0, Math.min(100, ((a.temperature - lo) / (hi - lo)) * 100));
  }
  return out;
}
function devArt(hass, key, primaryId, size, pos) {
  const k = devArtKey(hass, key, primaryId), st = hass.states[primaryId];
  if (!k) return "";
  return window.HAI_ART.art(k, size, devArtState(st, pos), (st && activeColor(st)) || undefined);
}
// The artwork's stylesheet, once per shadow root
function artCss(root) {
  if (!window.HAI_ART || !root || root.querySelector("style.hai-art")) return;
  const s = document.createElement("style"); s.className = "hai-art";
  s.textContent = window.HAI_ART.css + `.dart, .hart { --panel: var(--ha-card-background, var(--card-background-color, #fff)); --ink: var(--primary-text-color, #212121); }`;
  root.appendChild(s);
}
window.addEventListener("hai-art-ready", () => { for (const h of d01Hosts) if (h.isConnected && h._hass) { h._sig = null; h.hass = h._hass; } });

function buildDeviceCard(host, m, opts = {}) {
  const hass = host._hass;
  const c = document.createElement("div");
  c.className = "dcard2" + (m.off ? " off" : "");
  c.setAttribute("role", "button"); c.tabIndex = 0;
  c.innerHTML = `<ha-icon class="dglyph lg"></ha-icon><div class="dbot"><div class="dt">${opts.showArea && m.area ? `<div class="da"></div>` : ""}<div class="dn"></div><div class="ds"></div></div></div>`;
  const artSvg = devArt(hass, m.key, m.id, 48);
  if (artSvg) { const a = document.createElement("div"); a.className = "dart"; a.innerHTML = artSvg; c.querySelector(".dglyph").replaceWith(a); artCss(host.shadowRoot); }
  else c.querySelector(".dglyph").icon = deviceGlyph(hass, m);
  c.querySelector(".ds").textContent = m.state;
  // One shortcut, on the right of the name row. The multi-shortcut row below is kept but off.
  const one = deviceShortcuts(hass, m.key, m.id)[0];
  if (one && !SHOW_SHORTCUT_ROW) {
    const st = hass.states[one];
    const b = document.createElement("button"); b.className = "sc one";
    const col = activeColor(st); if (col) b.style.setProperty("--sc", col);
    const si = document.createElement("ha-state-icon"); si.hass = hass; si.stateObj = st; b.appendChild(si);
    b.title = `${shortName(hass, one, m.name)}: ${fstate(hass, st)}`; b.setAttribute("aria-label", b.title);
    b.addEventListener("click", (e) => { e.stopPropagation(); runShortcut(host, m.key, one); });
    c.querySelector(".dbot").appendChild(b);
  }
  if (opts.showArea && m.area) c.querySelector(".da").textContent = m.area;
  c.querySelector(".dn").textContent = m.name;
  const scIds = SHOW_SHORTCUT_ROW ? deviceShortcuts(hass, m.key, m.id) : [];
  if (scIds.length) {
    const on = scIds.filter((id) => activeColor(hass.states[id])).length;
    c.querySelector(".ds").textContent = scIds.length > 1 ? (on ? `${on} of ${scIds.length} on` : "All off") : m.state;
    const row = document.createElement("div"); row.className = "scs";
    for (const id of scIds) {
      const st = hass.states[id];
      const b = document.createElement("button"); b.className = "sc";
      const col = activeColor(st); if (col) b.style.setProperty("--sc", col);
      const si = document.createElement("ha-state-icon"); si.hass = hass; si.stateObj = st; b.appendChild(si);
      const label = scIds.length === 1 ? fstate(hass, st) : scIds.length === 2 ? shortName(hass, id, m.name) : "";
      if (label) { const l = document.createElement("span"); l.textContent = label; b.appendChild(l); }
      b.title = `${shortName(hass, id, m.name)}: ${fstate(hass, st)}`;
      b.setAttribute("aria-label", b.title);
      b.addEventListener("click", (e) => { e.stopPropagation(); runShortcut(host, m.key, id); });
      row.appendChild(b);
    }
    c.appendChild(row);
  } else if (SHOW_SHORTCUT_ROW) {
    c.querySelector(".ds").remove();
    const r = document.createElement("div"); r.className = "dreading"; r.textContent = fstate(hass, hass.states[m.id]);
    c.appendChild(r);
  }
  if (SHOW_DEVICE_ROWS && m.rows.length) {
    const r = document.createElement("div"); r.className = "drows";
    for (const row of m.rows) { const d = document.createElement("div"); d.className = "drow"; d.innerHTML = `<span class="l"></span><span class="v"></span>`;
      d.querySelector(".l").textContent = row.label; d.querySelector(".v").textContent = row.value; r.appendChild(d); }
    c.appendChild(r);
  }
  c.addEventListener("click", () => openDeviceDialog(host, m.key, m.id));
  c.addEventListener("keydown", (e) => { if (e.target === c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDeviceDialog(host, m.key, m.id); } });
  return c;
}
// The device dialog (ha-icons "Device page"): the artwork in the header with name, model, area and a status pill;
// the picked entity's control below; then every entity as a row, grouped, with its pictogram.
// Rows: filled and tinted when active, stroked when it only reports; the main entity is marked solid.
const ROW_CONTROL = new Set(["light", "switch", "fan", "cover", "lock", "media_player", "climate", "vacuum", "humidifier", "water_heater",
  "siren", "valve", "button", "number", "select", "input_boolean", "input_number", "input_select", "scene", "script"]);
function openDeviceDialog(host, key, primaryId) {
  const prev = document.querySelector("hsc-dialog-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-dialog-root");
  const sh = root.attachShadow({ mode: "open" });
  let sel = primaryId, drag = null;
  sh.innerHTML = `
    <style>${DEVICE_CSS}
      .scrim { position:fixed; inset:0; z-index:9999; background: rgba(0,0,0,.32); display:flex; align-items:center; justify-content:center;
               font-family: ${HSC_FONT}; animation: fade .15s ease; }
      .dlg { position:relative; width:min(480px, 94vw); max-height:88vh; display:flex; flex-direction:column; border-radius:28px; overflow:hidden;
             background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-shadow: 0 12px 40px rgba(0,0,0,.25); animation: pop .2s ease; }
      button.x { all:unset; position:absolute; top:12px; right:12px; cursor:pointer; width:40px; height:40px; border-radius:20px; display:flex; align-items:center; justify-content:center;
                 color: var(--secondary-text-color); --mdc-icon-size:22px; }
      button.x:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .06); }
      .hd { display:flex; gap:16px; align-items:center; padding:24px 56px 16px 20px; }
      .hart { flex:none; line-height:0; touch-action:none; user-select:none; }
      .hart.drag { cursor:ns-resize; }
      .hic { flex:none; width:80px; height:80px; border-radius:24px; display:flex; align-items:center; justify-content:center; --mdc-icon-size:40px;
             color: var(--secondary-text-color); background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
      .ht { flex:1; min-width:0; }
      .t { font-size:20px; font-weight:700; line-height:26px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .model, .where { font-size:13px; line-height:18px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .where ha-icon { --mdc-icon-size:14px; vertical-align:-2px; margin-right:2px; }
      .pill { display:inline-flex; align-items:center; gap:6px; max-width:100%; box-sizing:border-box; margin-top:8px; padding:4px 10px 4px 6px; border-radius:999px;
              font-size:13px; font-weight:600; --mdc-icon-size:18px; color: var(--st); background: color-mix(in srgb, var(--st) 14%, transparent); }
      .pill span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .hero { display:flex; align-items:center; gap:16px; padding:4px 20px 12px; }
      .hv { flex:1; min-width:0; }
      .hn { font-size:13px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .hs { font-size:28px; line-height:34px; letter-spacing:-.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .more { all:unset; cursor:pointer; align-self:center; font-size:14px; font-weight:500; color: var(--primary-color, #009ac7); padding:6px 12px; margin:0 8px 4px; border-radius:16px; }
      .more:hover { background: rgba(var(--rgb-primary-color, 0,154,199), .08); }
      .body { overflow-y:auto; padding-bottom:12px; border-top:1px solid var(--divider-color, #e0e0e0); }
      h4 { margin:0; padding:14px 20px 4px; font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:.04em; color: var(--secondary-text-color); }
      .ent { all:unset; box-sizing:border-box; width:100%; cursor:pointer; display:flex; align-items:center; gap:12px; padding:8px 20px; min-height:52px; }
      .ent + .ent { border-top:1px solid var(--divider-color, #e0e0e0); }
      .ent:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .04); }
      .ent.sel { background: rgba(var(--rgb-primary-text-color, 0,0,0), .06); }
      .ent:focus-visible { outline:2px solid var(--primary-color); outline-offset:-2px; }
      .ent .ic { width:36px; height:36px; border-radius:50%; display:grid; place-items:center; flex:none; --mdc-icon-size:20px;
                 color: var(--secondary-text-color); background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent); }
      .ent .ic.on { color: var(--c); background: color-mix(in srgb, var(--c) 14%, transparent); }
      .ent .ic.main { color: var(--card-background-color, #fff); background: var(--c); }
      .ent .l { flex:1; min-width:0; font-size:15px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .ent output { flex:none; max-width:45%; font-size:14px; color: var(--secondary-text-color); font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      @keyframes fade { from { opacity:0 } } @keyframes pop { from { opacity:0; transform: scale(.96) } }
      @media (max-width: 600px) { .scrim { align-items:flex-end; } .dlg { width:100vw; border-radius:28px 28px 0 0; } }
    </style>
    <div class="scrim"><div class="dlg" role="dialog" aria-modal="true">
      <button class="x" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>
      <div class="hd"></div><div class="hero"></div><div class="body"></div>
    </div></div>`;
  artCss(sh);
  let lastSig = "";
  const drawArt = (pos) => {
    const hass = host._hass, wrap = sh.querySelector(".hart"); if (!wrap) return;
    wrap.innerHTML = devArt(hass, key, primaryId, 80, pos);
  };
  const render = () => {
    if (drag) return;
    const hass = host._hass;
    const ents = devEntities(hass, key).filter((id) => hass.states[id]);
    const dname = devName(hass, key, primaryId);
    const p = hass.states[primaryId], st = hass.states[sel];
    const sig = JSON.stringify([sel, ...ents.map((id) => { const x = hass.states[id]; return [x.state, x.attributes.current_position, x.attributes.hvac_action, x.attributes.temperature]; })]);
    if (sig === lastSig) return; lastSig = sig;
    artCss(sh);
    // header
    const dev = hass.devices && hass.devices[key];
    const model = dev ? [dev.model, dev.manufacturer].filter(Boolean).join(" · ") : "";
    const aId = entityArea(hass, primaryId), area = aId && hass.areas[aId];
    const pc = p && activeColor(p);
    const hd = sh.querySelector(".hd");
    const artSvg = devArt(hass, key, primaryId, 80);
    hd.innerHTML = `${artSvg ? `<div class="hart">${artSvg}</div>` : `<div class="hic"><ha-state-icon></ha-state-icon></div>`}
      <div class="ht"><div class="t"></div>${model ? `<div class="model"></div>` : ""}<div class="where"><ha-icon></ha-icon><span></span></div>
      ${p ? `<div class="pill"${pc ? "" : " hai-stroked"}><ha-state-icon></ha-state-icon><span></span></div>` : ""}</div>`;
    hd.querySelector(".t").textContent = dname;
    if (model) hd.querySelector(".model").textContent = model;
    hd.querySelector(".where ha-icon").icon = (area && area.icon) || "mdi:texture-box";
    hd.querySelector(".where span").textContent = (area && area.name) || "No area";
    hd.querySelectorAll("ha-state-icon").forEach((si) => { si.hass = hass; si.stateObj = p; });
    if (p) { const pill = hd.querySelector(".pill"); pill.style.setProperty("--st", pc || "var(--secondary-text-color)");
      pill.querySelector("span").textContent = fstate(hass, p); }
    // a blind: drag the drawing up or down to open or close it
    const hart = hd.querySelector(".hart");
    if (hart && p && domainOf(primaryId) === "cover" && typeof p.attributes.current_position === "number") {
      hart.classList.add("drag"); hart.title = "Drag to open or close";
      hart.addEventListener("pointerdown", (e) => {
        drag = { y: e.clientY, start: p.attributes.current_position, pos: p.attributes.current_position };
        hart.setPointerCapture(e.pointerId);
      });
      hart.addEventListener("pointermove", (e) => {
        if (!drag) return;
        drag.pos = Math.max(0, Math.min(100, Math.round(drag.start - (e.clientY - drag.y) / 80 * 100)));
        drawArt(drag.pos);
      });
      const end = () => {
        if (!drag) return;
        const pos = drag.pos; drag = null; lastSig = "";
        host._hass.callService("cover", "set_cover_position", { entity_id: primaryId, position: pos });
      };
      hart.addEventListener("pointerup", end); hart.addEventListener("pointercancel", end);
    }
    // the picked entity and its control
    const hero = sh.querySelector(".hero"); hero.innerHTML = "";
    if (st) {
      const hv = document.createElement("div"); hv.className = "hv";
      hv.innerHTML = `<div class="hn"></div><div class="hs"></div>`;
      hv.querySelector(".hn").textContent = shortName(hass, sel, dname);
      hv.querySelector(".hs").textContent = fstate(hass, st);
      hero.appendChild(hv);
      const ctl = makeControl(host, st, true); if (ctl) hero.appendChild(ctl);
    }
    const old = sh.querySelector(".more"); if (old) old.remove();
    if (st) {
      const more = document.createElement("button"); more.className = "more"; more.textContent = "History and settings";
      more.addEventListener("click", () => { close(); openMoreInfo(host, sel); });
      hero.after(more);
    }
    // every entity, grouped
    const cat = (id) => hass.entities[id] && hass.entities[id].entity_category;
    const groups = [["Controls", []], ["Sensors", []], ["Diagnostic", []]];
    for (const id of ents) groups[cat(id) ? 2 : ROW_CONTROL.has(domainOf(id)) ? 0 : 1][1].push(id);
    for (const [, ids] of groups) ids.sort((a, b) => Number(b === primaryId) - Number(a === primaryId));
    const body = sh.querySelector(".body"); body.innerHTML = "";
    for (const [g, ids] of groups) {
      if (!ids.length) continue;
      const h = document.createElement("h4"); h.textContent = g; body.appendChild(h);
      for (const id of ids) {
        const s2 = hass.states[id], c = activeColor(s2);
        const row = document.createElement("button"); row.className = "ent" + (id === sel ? " sel" : "");
        const ic = document.createElement("div"); ic.className = "ic" + (c ? " on" : "") + (c && id === primaryId ? " main" : "");
        if (c) ic.style.setProperty("--c", c); else ic.setAttribute("hai-stroked", "");
        const si = document.createElement("ha-state-icon"); si.hass = hass; si.stateObj = s2; ic.appendChild(si);
        const l = document.createElement("span"); l.className = "l"; l.textContent = shortName(hass, id, dname);
        const o = document.createElement("output"); o.textContent = fstate(hass, s2);
        row.append(ic, l, o);
        row.addEventListener("click", () => { sel = id; lastSig = ""; render(); });
        body.appendChild(row);
      }
    }
  };
  const timer = setInterval(render, 1000);
  const close = () => { clearInterval(timer); root.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  sh.querySelector(".scrim").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  sh.querySelector("button.x").addEventListener("click", close);
  document.body.appendChild(root);
  render();
  sh.querySelector("button.x").focus();
}
// Collapsible section header, remembered per browser
function collapsibleHeader(host, title, count, hint, storeKey) {
  let collapsed = false;
  try { collapsed = localStorage.getItem("hsc-collapse-" + storeKey) === "1"; } catch (e) {}
  const wrap = document.createElement("div");
  wrap.innerHTML = `<button class="chead" aria-expanded="${!collapsed}"><span class="ct"></span><span class="cc"></span><ha-icon class="chev" icon="mdi:chevron-down"></ha-icon></button>${hint ? `<div class="hint"></div>` : ""}`;
  wrap.querySelector(".ct").textContent = title;
  wrap.querySelector(".cc").textContent = count || "";
  if (hint) wrap.querySelector(".hint").textContent = hint;
  const apply = () => { host.toggleAttribute("collapsed", collapsed); wrap.querySelector(".chead").setAttribute("aria-expanded", String(!collapsed)); };
  wrap.querySelector(".chead").addEventListener("click", () => { collapsed = !collapsed; try { localStorage.setItem("hsc-collapse-" + storeKey, collapsed ? "1" : "0"); } catch (e) {} apply(); });
  apply();
  return wrap;
}
const COLLAPSE_CSS = `
  :host { font-family: ${HSC_FONT}; }
  .chead { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:8px; width:100%; padding:2px 4px 10px; font-size:16px; color: var(--primary-text-color); }
  .chead .cc { font-size:14px; color: var(--secondary-text-color); }
  .chead .chev { margin-left:auto; --mdc-icon-size:22px; color: var(--secondary-text-color); transition: transform .2s; }
  :host([collapsed]) .chead .chev { transform: rotate(-90deg); }
  :host([collapsed]) .hint, :host([collapsed]) .grid, :host([collapsed]) .dgrid { display:none; }
  :host([collapsed]) .chead { padding-bottom:2px; }
`;
// Favorites and the most used devices, shown as device tiles.
// Favorites: the card's own list, else the Home dashboard's favorites. Suggestions: Home Assistant's usage prediction.
