// ---------------------------------------------------------------------------
// Device card: one card per device. Main entity with its own control, up to two more readings,
// and a tap that opens the whole device (every entity as a chip).
const ROW_RANK = ["power", "energy", "temperature", "humidity", "battery", "illuminance", "carbon_dioxide", "pm25", "voltage", "current"];
function devEntities(hass, key) {
  if (!hass.devices[key]) return hass.states[key] ? [key] : [];
  return Object.values(hass.entities).filter((e) => e.device_id === key && !e.hidden && hass.states[e.entity_id]).map((e) => e.entity_id);
}
// The device's pending updates (firmware, mostly): its update entities that are on, hidden ones included
function hscUpdates(hass, key) {
  if (!hass.devices || !hass.devices[key]) return [];
  return Object.values(hass.entities).filter((e) => e.device_id === key && e.entity_id.startsWith("update.") && hass.states[e.entity_id] && hass.states[e.entity_id].state === "on").map((e) => hass.states[e.entity_id]);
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
// How many decimals a sensor shows: its display precision when one is set (entity settings), else a sensible default:
// none for percentages (battery, humidity) and big numbers, one from 10 up, two below. null: not a number
function hscPrecision(hass, st) {
  if (!st || !["sensor", "number", "input_number"].includes(domainOf(st.entity_id))) return null;
  const n = Number(st.state); if (st.state === "" || !isFinite(n)) return null;
  const reg = hass.entities && hass.entities[st.entity_id];
  if (reg && typeof reg.display_precision === "number") return reg.display_precision;
  const u = st.attributes.unit_of_measurement || "", a = Math.abs(n);
  return u === "%" || st.attributes.device_class === "battery" || a >= 100 ? 0 : a >= 10 ? 1 : 2;
}
// a state as Home Assistant words it, with numbers cut to their precision (some integrations send 87.4718231 %)
const fstate = (hass, st) => {
  const dp = hscPrecision(hass, st);
  const s2 = dp == null ? st : { ...st, state: String(Math.round(Number(st.state) * 10 ** dp) / 10 ** dp) };
  return hass.formatEntityState ? hass.formatEntityState(s2) : s2.state;
};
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
// ---------------------------------------------------------------------------
// Devices with more to offer than a control or a reading show it: a camera its live picture and a player what it plays,
// in place of the device's drawing; a voice assistant what it is doing, in a window on the card's right.
function devPanel(hass, key, mainId) {
  const sts = devEntities(hass, key).map((id) => hass.states[id]).filter(Boolean), of = (d) => sts.filter((x) => domainOf(x.entity_id) === d);
  const cams = of("camera"), main = hass.states[mainId];
  if (main && domainOf(mainId) === "camera") return { kind: "camera", st: main };
  const playing = of("media_player").find((x) => ["playing", "paused", "buffering"].includes(x.state) && (x.attributes.media_title || x.attributes.entity_picture || x.attributes.app_name));
  if (playing) return { kind: "media", st: playing };
  const sat = of("assist_satellite")[0];
  if (sat) return { kind: "voice", st: sat };
  if (cams.length) return { kind: "camera", st: cams.find((x) => x.state !== "unavailable") || cams[0] };
  return null;
}
// The corner marks, most urgent first, two at most
const HSC_COLOR_MODES = ["hs", "rgb", "rgbw", "rgbww", "xy"];
function hscKelvin(k) {  // a white light's colour temperature, as a colour
  const t = Math.max(0, Math.min(1, (k - 2000) / 4500));
  const mix = (a, b) => Math.round(a + (b - a) * t);
  return `rgb(${mix(255, 214)}, ${mix(166, 230)}, ${mix(87, 255)})`;
}
function devCorner(hass, key, mainId) {
  const sts = devEntities(hass, key).map((id) => hass.states[id]).filter(Boolean), out = [];
  const dc = (x) => x.attributes.device_class, d = (x) => domainOf(x.entity_id), main = hass.states[mainId];
  const prob = sts.find((x) => d(x) === "binary_sensor" && dc(x) === "problem" && x.state === "on");
  if (prob || (main && main.state === "jammed") || (main && d(main) === "vacuum" && main.state === "error"))
    out.push({ icon: "mdi:alert-circle", color: "var(--error-color, #db4437)", title: prob ? `Problem: ${prob.attributes.friendly_name || prob.entity_id}` : `${main.attributes.friendly_name || ""}: ${main.state}` });
  const bat = sts.find((x) => d(x) === "sensor" && dc(x) === "battery" && !isNaN(parseFloat(x.state)));
  const batLow = sts.find((x) => d(x) === "binary_sensor" && dc(x) === "battery" && x.state === "on");
  if (bat && parseFloat(bat.state) <= 20) out.push({ icon: "mdi:battery-alert-variant-outline", text: `${Math.round(parseFloat(bat.state))}%`, color: parseFloat(bat.state) <= 10 ? "var(--error-color, #db4437)" : "var(--warning-color, #ffa600)", title: `Battery ${Math.round(parseFloat(bat.state))}%` });
  else if (batLow) out.push({ icon: "mdi:battery-alert-variant-outline", color: "var(--warning-color, #ffa600)", title: "Battery low" });
  const conn = sts.find((x) => d(x) === "binary_sensor" && dc(x) === "connectivity" && x.state === "off");
  if (conn) out.push({ icon: "mdi:wifi-off", title: "Not connected" });
  const ups = hscUpdates(hass, key);
  if (ups.length) { const a = ups[0].attributes; out.push({ icon: "mdi:arrow-up-bold", color: "var(--primary-color, #03a9f4)", title: `Update available${a.latest_version ? `: ${a.installed_version || "?"} → ${a.latest_version}` : ""}` }); }
  if (main && main.state !== "unavailable") {
    const a = main.attributes, dm = d(main);
    if (dm === "light" && main.state === "on") {
      if (HSC_COLOR_MODES.includes(a.color_mode) && Array.isArray(a.rgb_color)) out.push({ dot: `rgb(${a.rgb_color.join(",")})`, title: `Colour: rgb ${a.rgb_color.join(", ")}` });
      else if (a.color_mode === "color_temp" && a.color_temp_kelvin) out.push({ dot: hscKelvin(a.color_temp_kelvin), title: `White, ${a.color_temp_kelvin} K` });
    }
    if (dm === "climate" && ["heating", "cooling", "drying", "preheating", "defrosting"].includes(a.hvac_action)) {
      const heat = ["heating", "preheating"].includes(a.hvac_action), cool = a.hvac_action === "cooling";
      out.push({ icon: heat ? "mdi:fire" : cool ? "mdi:snowflake" : "mdi:water-percent", text: a.temperature != null ? `${a.temperature}°` : "", color: heat ? "var(--state-climate-heat-color, #ff8100)" : cool ? "var(--state-climate-cool-color, #2b9af9)" : "var(--state-climate-dry-color, #efbd07)", title: `${a.hvac_action[0].toUpperCase()}${a.hvac_action.slice(1)}${a.temperature != null ? ` to ${a.temperature}°` : ""}` });
    }
    if ((dm === "cover" || dm === "valve") && a.current_position > 0 && a.current_position < 100) out.push({ text: `${a.current_position}%`, title: `Open ${a.current_position}%` });
    if (dm === "fan" && main.state === "on" && a.percentage > 0 && a.percentage < 100) out.push({ icon: "mdi:fan", text: `${a.percentage}%`, title: `Speed ${a.percentage}%` });
    if (dm === "media_player" && a.is_volume_muted) out.push({ icon: "mdi:volume-off", title: "Muted" });
    if (dm === "lock" && main.state === "open") out.push({ icon: "mdi:lock-open-variant", color: "var(--warning-color, #ffa600)", title: "Open" });
  }
  return out.slice(0, 2);
}
function devPanelSig(hass, key, mainId) {
  const p = devPanel(hass, key, mainId); if (!p) return "";
  const a = p.st.attributes;
  return [p.kind, p.st.entity_id, p.st.state, p.kind === "camera" ? !!a.entity_picture : a.entity_picture, a.media_title, a.media_artist, a.media_position].join("|");
}
const HSC_CAMS = new Set();
// Camera pictures on cards refresh every ten seconds while the page is in view. The next picture is fetched first and
// swapped in only once it is there, so the card never shows a gap (that was the flicker); the address comes fresh from
// Home Assistant each time, since its access token rotates.
setInterval(() => {
  if (document.hidden) return;
  const byEnt = new Map();
  for (const img of HSC_CAMS) { if (!img.isConnected) { HSC_CAMS.delete(img); continue; } const k = img.dataset.eid || img.dataset.src; if (!byEnt.has(k)) byEnt.set(k, []); byEnt.get(k).push(img); }
  const h = window.__hscHass;
  for (const [k, imgs] of byEnt) {
    const st = h && h.states[k], u = (st && st.attributes.entity_picture) || imgs[0].dataset.src; if (!u) continue;
    const next = u + (u.includes("?") ? "&" : "?") + "_=" + Math.floor(Date.now() / 10000), pre = new Image();
    pre.onload = () => { for (const img of imgs) img.src = next; };
    pre.src = next;
  }
}, 10000);
function devPanelEl(host, hass, m, p) {
  const el = document.createElement("div"), st = p.st, a = st.attributes, off = ["unavailable", "unknown"].includes(st.state);
  el.className = "dpanel " + p.kind;
  if (p.kind === "camera") {
    if (off || !a.entity_picture) { el.classList.add("none"); el.innerHTML = `<ha-icon icon="mdi:video-off-outline"></ha-icon><small>Offline</small>`; return el; }
    el.innerHTML = `<img alt=""><span class="live"><i></i>${st.state === "recording" ? "Rec" : "Live"}</span>`;
    const img = el.querySelector("img"); img.dataset.src = a.entity_picture; img.src = a.entity_picture; img.decoding = "async";
    img.onerror = () => { el.classList.add("none"); el.innerHTML = `<ha-icon icon="mdi:video-off-outline"></ha-icon><small>No picture</small>`; };
    HSC_CAMS.add(img);
    el.title = `${a.friendly_name || m.name}: live picture`;
    return el;
  }
  if (p.kind === "media") {
    const play = st.state === "playing", dur = +a.media_duration || 0;
    let pos = +a.media_position || 0; if (play && a.media_position_updated_at) pos += (Date.now() - new Date(a.media_position_updated_at).getTime()) / 1000;
    const pct = dur ? Math.max(0, Math.min(1, pos / dur)) : 0;
    el.innerHTML = `${a.entity_picture ? `<img alt="">` : `<div class="eq${play ? " on" : ""}"><i></i><i></i><i></i><i></i><i></i></div><small class="app"></small>`}
      <button class="pp" aria-label="${play ? "Pause" : "Play"}"><ha-icon icon="mdi:${play ? "pause" : "play"}"></ha-icon></button>${dur ? `<span class="prog"><i></i></span>` : ""}`;
    if (a.entity_picture) el.querySelector("img").src = a.entity_picture;
    else el.querySelector(".app").textContent = a.app_name || a.source || "";
    const bar = el.querySelector(".prog i");
    if (bar) { if (play && dur > pos) { bar.style.animation = `hsc-prog ${(dur).toFixed(1)}s linear ${(-pos).toFixed(1)}s forwards`; } else bar.style.transform = `scaleX(${pct.toFixed(3)})`; }
    el.querySelector(".pp").addEventListener("click", (e) => { e.stopPropagation(); hass.callService("media_player", "media_play_pause", { entity_id: st.entity_id }); });
    el.title = [a.media_title, a.media_artist].filter(Boolean).join(" · ");
    return el;
  }
  if (p.kind === "voice") {
    const s = st.state, word = { listening: "Listening", processing: "Thinking", responding: "Speaking" }[s] || (off ? "Offline" : "Ready");
    el.classList.add("v-" + (off ? "off" : s));
    el.innerHTML = `<div class="wave">${"<i></i>".repeat(7)}</div><small>${word}</small>`;
    el.title = `${a.friendly_name || m.name}: ${word}`;
    return el;
  }
  if (p.kind === "map") {
    const r = p.robot, bat = r.attributes.battery_level;
    el.innerHTML = `<img alt=""><span class="live">${esc(fstate(hass, r))}${bat != null ? ` · ${Math.round(bat)}%` : ""}</span>`;
    el.querySelector("img").src = a.entity_picture;
    el.title = `${m.name}: map`;
    return el;
  }
  return el;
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
  return { key, wide: hscSize(hass, key), upd: hscUpdates(hass, key).length, cm: JSON.stringify(devCorner(hass, key, primaryId)), ps: devPanelSig(hass, key, primaryId), id: primaryId, name: dname, area: areaNameOf(hass, primaryId), state: (own ? own + " · " : "") + fstate(hass, p),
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
  /* half-column tracks: a card spans two, a wide one four, a narrow one one; the others fill in around them */
  .dgrid { display:grid; gap:12px; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-flow: row dense; }
  .dgrid > * { grid-column: span 2; } .dgrid > .dcard2.wide { grid-column: span 4; } .dgrid > .dcard2.narrow { grid-column: span 1; }
  .rows2 > .dcard2, .rows2 > .dcard2.wide, .rows2 > .dcard2.narrow { grid-column:auto; }
  /* tall: two rows high, the gap between them included (a camera, a cover) */
  .dgrid > .dcard2.tall { grid-row: span 2; } .dcard2.dcard2.tall { height:276px; } .rows2 > .dcard2.tall { grid-row:auto; height:132px; }
  /* narrow: the drawing and the name; the rest is in its sheet */
  /* same padding, drawing, type and button as any card: only narrower */
  .dcard2.narrow .dbot > .sc, .dcard2.narrow .dbot > .rv, .dcard2.narrow .dcorner, .dcard2.narrow .darea { display:none; }
  /* narrow keeps a word of state under the name: "Open", "Dry", coloured when it wants a look */
  .dcard2.narrow .ds { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dcard2.narrow .ds .dlead { display:none; }
  .dcard2.narrow.alert .ds { color: var(--nc, var(--warning-color, #ffa600)); font-weight:600; }
  /* narrow keeps its action button too, where every card has it: bottom right, beside the name (the name stops short of it);
     a card too narrow for the name and the button side by side has it in the drawing's place instead */
  .dcard2.narrow > .sc.one { display:flex; position:absolute; bottom:16px; right:16px; z-index:2; }
  .dcard2.narrow.hasone .dbot { padding-right:56px; }
  @container (max-width: 104px) {
    .dcard2.narrow.hasone .dtop2, .dcard2.narrow.hasone .dlive { visibility:hidden; }
    .dcard2.narrow > .sc.one { bottom:auto; top:16px; right:auto; left:16px; }
    .dcard2.narrow.hasone .dbot { padding-right:0; }
  }
  @container (min-width: 520px) { .dgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  /* list: a row per device (the drawing, name and state, its button), one column on a phone, more side by side when there is room */
  .dgrid.list, .grid.list { grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)) !important; grid-auto-flow: row !important; gap:8px 12px; }
  .dcard2.row { height:auto; min-height:68px; padding:10px 12px 10px 14px; flex-direction:row; align-items:center; gap:12px; grid-column:auto !important; grid-row:auto !important; }
  .dcard2.row .dtop2 { flex:none; } .dcard2.row .dart svg { width:40px; height:40px; } .dcard2.row .dglyph.lg { --mdc-icon-size:32px; }
  .dcard2.row .dbot { flex:1; align-items:center; margin:0; }
  .dcard2.row .dcorner, .dcard2.row .dbot > .sc:not(.one) { display:none; }
  .dcard2.row .rv { align-self:center; }
  @container (min-width: 860px) { .dgrid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
  @container (min-width: 1150px) { .dgrid { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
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
  // a main entity picked by the person that has nothing to switch (a CO2 sensor): no button, rather than another entity's
  if (typeof hscMain === "function" && hscMain(hass, key) === primaryId && !SHORTCUT_DOMAINS.includes(domainOf(primaryId))) return [];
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
  /* The device card (ha-icons): artwork top left, name and state bottom left, the main entity's control bottom right.
     Artwork and control share the state colour; the card opens the more-info sheet, the control switches the device. */
  .dcard2 { box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between; gap:8px; height:132px; padding:16px; min-width:0;
            border-radius:20px; background: var(--ha-card-background, var(--card-background-color, #fff)); border: 1px solid var(--divider-color, #e0e0e0); }
  .dcard2:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 5%, var(--ha-card-background, var(--card-background-color, #fff))); }
  .dcard2:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
  .dcard2.off { opacity:.55; }
  .dhead { display:flex; align-items:flex-start; gap:10px; min-width:0; }
  .dhead .dt { flex:1; min-width:0; }
  .dglyph { flex:none; --mdc-icon-size:36px; color: var(--secondary-text-color); opacity:.75; }
  .dglyph.lg { --mdc-icon-size:40px; align-self:flex-start; opacity:.8; }
  .dart { align-self:flex-start; line-height:0; }
  .dtop2 { display:flex; align-items:flex-start; justify-content:space-between; gap:8px; min-width:0; }
  /* the area of a favorite: a quiet line over its name (not a pill, which reads as a link to the area) */
  .darea { display:flex; min-width:0; font-size:12px; line-height:16px; color: var(--secondary-text-color); }
  .dcard2.witharea { height:140px; }
  /* the device's window: right side, full height; on a narrow card it takes the top right, beside the drawing */
  .dcard2 { position:relative; container-type:inline-size; }
  .dcard2.haspanel { --pw:44%; }
  /* the picture in the drawing's place: a camera's in 16:9 with a live dot, a player's art square with its progress */
  /* a card with a picture behind: legible over any picture */
  .dcard2.hasfeed { overflow:hidden; }
  .dcard2.hasfeed > * { position:relative; z-index:1; }
  .dcard2.hasfeed > .dbg { position:absolute; inset:0; z-index:0; }
  .dbg img { width:100%; height:100%; object-fit:cover; display:block; opacity:1; transition: opacity .45s ease; }
  .dbg.loading img { opacity:0; }
  /* a camera coming on: a soft grain on the card's own surface, and the picture then focuses in, as a lens would */
  .dcard2.hasfeed.feedwait { background: var(--ha-card-background, var(--card-background-color, #fff)) !important; border-color: var(--divider-color, #e0e0e0) !important; color: inherit !important; }
  .hasfeed.feedwait .dn, .hasfeed.feedwait .ds, .hasfeed.feedwait .darea { color: inherit !important; text-shadow:none !important; }
  .hasfeed.feedwait .ds { color: var(--secondary-text-color) !important; }
  .dbg.camera.loading::before { background: color-mix(in srgb, var(--primary-text-color, #212121) 5%, transparent); animation:none; }
  .dbg.camera.loading::after { content:""; position:absolute; inset:-50%; display:block; opacity:.16; mix-blend-mode:multiply; animation: hsc-grain .5s steps(4) infinite;
     background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
  @keyframes hsc-grain { 0% { transform: translate(0,0); } 25% { transform: translate(-6%,4%); } 50% { transform: translate(4%,-6%); } 75% { transform: translate(-3%,-3%); } 100% { transform: translate(5%,5%); } }
  .dbg.camera img:not(.blur) { transition: opacity .3s ease, filter .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1); }
  .dbg.camera.loading img:not(.blur) { filter: blur(14px) brightness(1.15); transform: scale(1.06); }
  .hasfeed.feedwait .dlive { background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); color: var(--secondary-text-color); }
  .hasfeed.feedwait .dlive i { background: var(--secondary-text-color); }
  /* the shimmer while the picture loads */
  .dbg.loading::before { content:""; position:absolute; inset:0; z-index:1;
     background: linear-gradient(100deg, transparent 20%, color-mix(in srgb, #fff 22%, transparent) 50%, transparent 80%) 0 0 / 200% 100%, color-mix(in srgb, var(--primary-text-color, #212121) 10%, var(--ha-card-background, var(--card-background-color, #fff)));
     animation: hsc-shimmer 1.4s ease-in-out infinite; }
  @keyframes hsc-shimmer { from { background-position: 150% 0, 0 0; } to { background-position: -50% 0, 0 0; } }
  /* fills the card: dark, shaded from the foot, white text */
  .dcard2.hasfeed:not(.fit) { border-color:transparent; color:#fff; background:#2a2d31; }
  .dbg:not(.fit)::after { content:""; position:absolute; inset:0; background: linear-gradient(to top, rgba(0,0,0,.72) 0%, rgba(0,0,0,.35) 45%, rgba(0,0,0,0) 70%), linear-gradient(to bottom, rgba(0,0,0,.28), transparent 32%); }
  .dbg.loading:not(.fit):not(.camera)::after { display:none; }
  .dcard2.hasfeed:not(.fit):hover .dbg:not(.loading) img:not(.blur) { filter: brightness(1.06); }  /* the blurred copy stays blurred */
  .hasfeed:not(.fit) .dn, .hasfeed:not(.fit) .ds, .hasfeed:not(.fit) .darea, .hasfeed:not(.fit) .ds * { color:#fff !important; text-shadow: 0 1px 2px rgba(0,0,0,.45); }
  .hasfeed:not(.fit) .ds, .hasfeed:not(.fit) .darea { color: rgba(255,255,255,.85) !important; }
  .hasfeed:not(.fit) .cm { color:#fff; background: rgba(0,0,0,.35); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); } .hasfeed:not(.fit) .cm b { color:#fff; }
  /* another shape: whole, on the right, fading into the card */
  .dbg.fit { left:auto !important; width: var(--fw, 132px); max-width:56%; }
  .dbg:is(.camera, .whole) img:not(.blur) { position:absolute; inset:0; object-fit:contain;
     -webkit-mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent), linear-gradient(to right, transparent, #000 8%, #000 92%, transparent); -webkit-mask-composite: source-in;
     mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent), linear-gradient(to right, transparent, #000 8%, #000 92%, transparent); mask-composite: intersect; }
  .dbg:is(.camera, .whole) img.blur { position:absolute; inset:0; object-fit:cover; filter: blur(16px) brightness(.7) saturate(1.2); transform: scale(1.2); }
  .dbg.fit img { object-fit:contain; object-position: right center; -webkit-mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,.35) 22%, #000 55%), linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent); -webkit-mask-composite: source-in;
     mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,.35) 22%, #000 55%), linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent); mask-composite: intersect; }
  .dbg.fit.loading::before { -webkit-mask-image: linear-gradient(to right, transparent, #000 55%); mask-image: linear-gradient(to right, transparent, #000 55%); }
  .dcard2.hasfeed.fit .dbot .dt, .dcard2.hasfeed.fit .dtop2 { max-width:60%; }
  /* the button over a picture: frosted, white */
  .hasfeed .sc.one { --sc:#fff; color:#fff !important; background: rgba(0,0,0,.28) !important; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); }
  .hasfeed .sc.one ha-state-icon { color:#fff !important; }
  .dlive { display:inline-flex; align-items:center; gap:5px; height:24px; padding:0 9px 0 8px; border-radius:12px; font-size:12px; font-weight:600; color:#fff;
           background: rgba(0,0,0,.4); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }
  .dlive i { width:7px; height:7px; border-radius:50%; background:#ff453a; animation: hsc-blink 2s ease-in-out infinite; }
  .dprog { position:absolute !important; left:16px; right:16px; bottom:6px; z-index:1; height:3px; border-radius:2px; background: rgba(255,255,255,.3); overflow:hidden; }
  .dprog i { display:block; height:100%; background:#fff; transform-origin:left; transform: scaleX(0); }
  .fit .dprog { background: color-mix(in srgb, var(--primary-text-color, #212121) 12%, transparent); } .fit .dprog i { background: var(--state-media_player-active-color, var(--primary-color, #03a9f4)); }
  .dthumb { position:relative; flex:none; height:48px; aspect-ratio:16/9; border-radius:10px; overflow:hidden; background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); }
  .dthumb.media { aspect-ratio:1; }
  .dthumb img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
  .dthumb .dot { position:absolute; top:5px; left:5px; width:7px; height:7px; border-radius:50%; background:#ff453a; box-shadow:0 0 0 2px rgba(255,255,255,.85); animation: hsc-blink 2s ease-in-out infinite; }
  .dthumb .prog { position:absolute; left:0; right:0; bottom:0; height:3px; background: rgba(0,0,0,.35); }
  .dthumb .prog i { display:block; height:100%; background:#fff; transform-origin:left; transform: scaleX(0); }
  .dcard2.haspanel .dtop2, .dcard2.haspanel .dbot { margin-right: calc(var(--pw) - 6px); }
  .dcard2.haspanel .dtop2 { justify-content:flex-start; }
  .dpanel { position:absolute; top:8px; right:8px; bottom:8px; width:var(--pw); border-radius:14px; overflow:hidden; display:grid; place-items:center; align-content:center; gap:4px;
            background: color-mix(in srgb, var(--primary-text-color, #212121) 6%, transparent); color: var(--secondary-text-color); --mdc-icon-size:22px; }
  .dpanel > img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
  .dpanel.map { background:#1f2328; } .dpanel.map > img { object-fit:contain; }
  .dpanel small { font-size:12px; line-height:14px; }
  .dpanel.none { gap:2px; }
  .dpanel .live { position:absolute; left:6px; top:6px; display:flex; align-items:center; gap:4px; padding:2px 7px 2px 6px; border-radius:999px; font-size:11px; font-weight:600; line-height:14px;
                  color:#fff; background: rgba(0,0,0,.45); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
  .dpanel .live i { width:6px; height:6px; border-radius:50%; background:#ff453a; animation: hsc-blink 2s ease-in-out infinite; }
  .dpanel.media::after { content:""; position:absolute; inset:auto 0 0 0; height:50%; background: linear-gradient(transparent, rgba(0,0,0,.45)); pointer-events:none; }
  .dpanel .pp { all:unset; box-sizing:border-box; cursor:pointer; position:absolute; right:6px; bottom:10px; z-index:1; display:grid; place-items:center; width:32px; height:32px; border-radius:50%;
                color:#111; background: rgba(255,255,255,.9); --mdc-icon-size:20px; box-shadow:0 1px 4px rgba(0,0,0,.25); }
  .dpanel .pp:focus-visible { outline:2px solid #fff; }
  .dpanel .prog { position:absolute; left:8px; right:8px; bottom:4px; z-index:1; height:3px; border-radius:2px; background: rgba(255,255,255,.35); overflow:hidden; }
  .dpanel .prog i { display:block; height:100%; background:#fff; transform-origin:left; transform: scaleX(0); }
  .dpanel .eq { display:flex; align-items:flex-end; gap:3px; height:28px; color: var(--state-media_player-active-color, var(--primary-color)); }
  .dpanel .eq i, .dpanel .wave i { width:4px; border-radius:2px; background: currentColor; }
  .dpanel .eq i { height:30%; } .dpanel .eq.on i { animation: hsc-eq 1s ease-in-out infinite alternate; }
  .dpanel .eq i:nth-child(2) { animation-delay:-.4s; } .dpanel .eq i:nth-child(3) { animation-delay:-.7s; } .dpanel .eq i:nth-child(4) { animation-delay:-.2s; } .dpanel .eq i:nth-child(5) { animation-delay:-.9s; }
  .dpanel.media .app { max-width:90%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dpanel .wave { display:flex; align-items:center; gap:3px; height:30px; color: color-mix(in srgb, var(--primary-text-color, #212121) 30%, transparent); }
  .dpanel .wave i { height:4px; transition: height .3s; }
  .dpanel.voice:not(.v-idle):not(.v-off) .wave { color: var(--primary-color, #03a9f4); }
  .dpanel.v-idle .wave i { animation: hsc-breathe 3s ease-in-out infinite; } .dpanel.v-idle .wave i:nth-child(odd) { animation-delay:-1.5s; }
  .dpanel.v-listening .wave i, .dpanel.v-responding .wave i { animation: hsc-eq .7s ease-in-out infinite alternate; }
  .dpanel.v-responding .wave i { animation-duration:.45s; }
  .dpanel.v-processing .wave i { animation: hsc-dots 1.1s ease-in-out infinite; }
  .dpanel .wave i:nth-child(2) { animation-delay:-.3s !important; } .dpanel .wave i:nth-child(3) { animation-delay:-.6s !important; } .dpanel .wave i:nth-child(4) { animation-delay:-.15s !important; }
  .dpanel .wave i:nth-child(5) { animation-delay:-.45s !important; } .dpanel .wave i:nth-child(6) { animation-delay:-.75s !important; } .dpanel .wave i:nth-child(7) { animation-delay:-.9s !important; }
  @keyframes hsc-eq { from { height:20%; } to { height:100%; } }
  @keyframes hsc-breathe { 0%, 100% { height:4px; } 50% { height:8px; } }
  @keyframes hsc-dots { 0%, 100% { height:4px; opacity:.4; } 50% { height:12px; opacity:1; } }
  @keyframes hsc-blink { 50% { opacity:.3; } }
  @keyframes hsc-prog { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @media (prefers-reduced-motion: reduce) { .dpanel i { animation:none !important; } }
  @container (max-width: 219px) {
    .dcard2.haspanel .dtop2, .dcard2.haspanel .dbot { margin-right:0; }
    .dpanel { left:68px; width:auto; bottom:auto; height: calc(100% - 66px); }
    .dcard2.witharea .dpanel { height: calc(100% - 80px); }
  }
  /* small marks sit with the drawing: a colour dot on its corner, the rest just beside it */
  .dcard2 .dtop2 { justify-content:flex-start; align-items:center; }
  .dartw { position:relative; flex:none; line-height:0; }
  .dartw .cm.dot { position:absolute; right:-6px; bottom:-2px; margin:0; }
  .dcorner { flex:none; display:flex; align-items:center; gap:4px; min-width:0; }
  .cm { flex:none; overflow:hidden; box-sizing:border-box; display:inline-flex; align-items:center; gap:3px; height:22px; padding:0 7px; border-radius:11px; font-size:11px; font-weight:600; line-height:1; white-space:nowrap;
        color: var(--cc); background: color-mix(in srgb, var(--cc) 14%, transparent); --mdc-icon-size:14px; font-variant-numeric:tabular-nums; }
  .cm.ic { width:22px; padding:0; justify-content:center; }
  .cm b { font-weight:600; color: color-mix(in srgb, var(--cc) 70%, var(--primary-text-color, #212121)); }
  .cm.dot { width:12px; height:12px; padding:0; margin:5px; border-radius:50%; background: var(--cc); box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color, #fff)), 0 0 0 3px rgba(0,0,0,.12); }
  .dupd { flex:none; display:grid; place-items:center; width:24px; height:24px; border-radius:50%; background: color-mix(in srgb, var(--primary-color, #03a9f4) 16%, transparent); color: var(--primary-color, #03a9f4); --mdc-icon-size:16px; }
  .darea span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dbot { display:flex; align-items:flex-end; gap:12px; min-width:0; }
  .dbot .dt { flex:1; min-width:0; }
  .sc.one { flex:none; width:44px; height:44px; padding:0; border-radius:16px; --mdc-icon-size:24px; }
  /* one of the device's other entities, on its card: a chip in the state line, like the chips in the device sheet */
  .dlead { display:inline-flex; align-items:center; gap:4px; max-width:100%; margin-top:2px; padding:1px 8px 1px 4px; border-radius:999px; box-sizing:border-box;
           font-size:12px; line-height:18px; color: var(--primary-text-color); background: color-mix(in srgb, var(--lc, var(--primary-text-color)) 14%, transparent); --mdc-icon-size:14px; }
  .dlead ha-state-icon { flex:none; color: var(--lc, var(--secondary-text-color)); }
  .dlead span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  /* the reading of a read-only main entity, in the button's corner but not shaped like one: plain text, nothing to press */
  /* the unit sits under the value, so the reading stays narrow on a phone's two-column cards */
  .rv { flex:none; display:flex; flex-direction:column; align-items:flex-end; justify-content:flex-end; gap:0; max-width:50%; padding:0 2px 1px; align-self:flex-end;
        color: var(--primary-text-color); overflow:hidden; pointer-events:none; }
  .rv b { max-width:100%; font-size:22px; font-weight:600; line-height:26px; letter-spacing:-.4px; font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .rv small { font-size:12px; line-height:14px; color: var(--secondary-text-color); white-space:nowrap; margin-top:-2px; }
  .rv.txt b { font-size:15px; line-height:20px; letter-spacing:0; color: var(--rvc, var(--secondary-text-color)); }
  .sc.one::before { opacity:.2; }
  .sc.one ha-state-icon { color: var(--sc); }
  @keyframes dc-fade { from { opacity:0 } }
  @media (prefers-reduced-motion: no-preference) { .dcard2.settle :is(.dart, .sc) { animation: dc-fade .36s ease-out; } }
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
  /* backgrounds under a reading (45-reading-fx.js): on the card's surface, behind the text, never over it */
  .dcard2.hasfx { overflow:hidden; isolation:isolate; }
  .dcard2.hasfx > .dtop2, .dcard2.hasfx > .dbot { position:relative; z-index:1; }
  .dfx { position:absolute; inset:0; z-index:0; pointer-events:none; overflow:hidden; border-radius:inherit; }
  .dfx i, .dfx b { position:absolute; display:block; }
  .dfx > svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .dfx.trend { color: var(--primary-color, #009ac7); }
  .dfx.trend > svg { top:auto; height:62%; -webkit-mask-image: linear-gradient(to right, transparent, #000 50%); mask-image: linear-gradient(to right, transparent, #000 50%); }
  .dfx.trend .ln { fill:none; stroke:currentColor; stroke-opacity:.6; stroke-width:1.5; vector-effect:non-scaling-stroke; }
  .dfx.glow i { right:-80px; bottom:-100px; width:260px; height:260px; border-radius:50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--fc) 42%, transparent), transparent); animation: hsc-fx-breathe 6s ease-in-out infinite; }
  .dfx.level { --lc: color-mix(in srgb, var(--state-climate-cool-color, #2b9af9) 13%, transparent); }
  .dfx.level .fill { left:0; right:0; bottom:0; height:var(--p); background: var(--lc); }
  .dfx.level .wave { inset:auto auto calc(var(--p) - 1px) 0; width:200%; height:10px; fill: var(--lc); animation: hsc-fx-wave 7s linear infinite; }
  .dfx.halo i { right:-24px; bottom:-36px; width:170px; height:130px; border-radius:42% 58% 60% 40% / 50% 45% 55% 50%; background: color-mix(in srgb, var(--fc) 55%, transparent); filter: blur(22px); animation: hsc-fx-morph 9s ease-in-out infinite; }
  .dfx.flow > svg { color: var(--energy-grid-consumption-color, #488fc2); -webkit-mask-image: linear-gradient(to right, transparent 25%, #000 70%); mask-image: linear-gradient(to right, transparent 25%, #000 70%); }
  .dfx.flow line { stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-dasharray:2 10; stroke-opacity:.45; animation: hsc-fx-flow var(--fd) linear infinite; }
  .dfx.flow line:nth-child(2) { stroke-opacity:.65; animation-duration: calc(var(--fd) * .8); } .dfx.flow line:nth-child(3) { animation-duration: calc(var(--fd) * 1.2); }
  .dfx.light i { border-radius:50%; opacity: var(--s); }
  .dfx.light .sun { right:-90px; top:-90px; width:260px; height:260px; background: radial-gradient(closest-side, color-mix(in srgb, var(--state-light-active-color, #ffc107) 50%, transparent), transparent); }
  .dfx.light .rays { right:-150px; top:-150px; width:380px; height:380px; background: repeating-conic-gradient(color-mix(in srgb, var(--state-light-active-color, #ffc107) 16%, transparent) 0 4deg, transparent 4deg 15deg);
     -webkit-mask-image: radial-gradient(closest-side, #000, transparent); mask-image: radial-gradient(closest-side, #000, transparent); animation: hsc-fx-rays 40s linear infinite; }
  .dfx.pulse > i { right:8px; bottom:-20px; width:120px; height:120px; }
  .dfx.pulse b { inset:0; border-radius:50%; border:1.5px solid color-mix(in srgb, var(--fc) 70%, transparent); opacity:0; animation: hsc-fx-ring 3s ease-out var(--fn, 1) both; }
  .dfx.pulse b:nth-child(2) { animation-delay:1s; } .dfx.pulse b:nth-child(3) { animation-delay:2s; }
  .dfx.pulse.still b { animation:none; } .dfx.pulse.still b:first-child { opacity:.3; transform: scale(.75); }
  .rv.gauge { position:relative; overflow:visible; align-items:center; min-width:52px; max-width:none; margin:0 6px 6px 0; padding:0; }
  .rv.gauge .ring { position:absolute; left:50%; top:50%; width:76px; height:76px; transform: translate(-50%, -50%) rotate(135deg); z-index:-1; overflow:visible; }
  .rv.gauge .ring circle { fill:none; stroke-width:6; stroke-linecap:round; stroke: color-mix(in srgb, var(--primary-text-color, #212121) 9%, transparent); }
  .rv.gauge .ring circle.on { stroke: var(--gc); }
  @keyframes hsc-fx-breathe { 50% { transform: scale(1.08); opacity:.8; } }
  @keyframes hsc-fx-wave { to { transform: translateX(-50%); } }
  @keyframes hsc-fx-morph { 50% { border-radius:58% 42% 45% 55% / 45% 58% 42% 55%; transform: translate(-6px, 4px) rotate(8deg); } }
  @keyframes hsc-fx-flow { to { stroke-dashoffset:-24; } }
  @keyframes hsc-fx-rays { to { transform: rotate(30deg); } }
  @keyframes hsc-fx-ring { from { transform: scale(.3); opacity:.9; } to { transform: scale(1.6); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .dfx *, .dfx > svg line { animation:none !important; } .dfx.pulse b:first-child { opacity:.3; transform: scale(.75); } }
  .dreading { font-size:22px; line-height:28px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
`;
// Device artwork from ha-icons (loaded as its own module, window.HAI_ART). Home Assistant devices have no type,
// so the artwork comes from the device's entities ("entity signature"); no match keeps the main entity's icon.
function devArtKey(hass, key, primaryId, onlyPicked) {
  if (!window.HAI_ART || !key) return null;
  // settings and diagnostics (a config switch, a chip temperature) say nothing about what the device is
  const all = devEntities(hass, key).filter((id) => hass.states[id] && !(hass.entities[id] && hass.entities[id].entity_category));
  // a main entity the person picked decides the drawing: the device is drawn as what they made it be
  const picked = typeof hscMain === "function" && hscMain(hass, key);
  if (picked && !onlyPicked) { const k = devArtKey(hass, key, primaryId, true); if (k) return k; }
  const ents = onlyPicked ? [picked] : all;
  const dc = (id) => hass.states[id].attributes.device_class;
  const has = (d, c) => ents.some((id) => domainOf(id) === d && (!c || (Array.isArray(c) ? c.includes(dc(id)) : dc(id) === c)));
  const dev = hass.devices && hass.devices[key];
  // a picked sensor is drawn by what it measures, not by the device's name ("Multisensor" says nothing about CO2)
  const name = onlyPicked && ["sensor", "binary_sensor"].includes(domainOf(picked)) ? "" : (devName(hass, key, primaryId) + " " + ((dev && dev.model) || "")).toLowerCase();
  const ok = (k) => (window.HAI_ART.devices[k] ? k : null);  // a drawing the loaded ha-icons build has
  if (has("fan") && (has("sensor", "pm25") || /purifier/.test(name))) return "purifier";
  if (has("climate")) return /radiator|\btrv\b|valve/.test(name) || has("valve") ? ok("trv") || "thermostat" : "thermostat";
  if (has("vacuum")) return "vacuum";
  if (has("lock")) return "lock";
  if (has("cover", ["garage", "gate"]) || /garage/.test(name)) return ok("garage") || "blind";
  if (has("cover", "curtain") || /curtain/.test(name)) return ok("curtain") || "blind";
  if (has("cover")) return "blind";  // every other cover (blind, shade, awning, shutter, window, damper, door, gate…) draws as the blind
  if (has("event", "doorbell") || /doorbell/.test(name)) return "doorbell";
  if (has("camera")) return "camera";
  if (has("media_player")) return has("media_player", "tv") || /\btv\b|television/.test(name) ? "tv" : "speaker";
  if (has("fan")) return "fan";
  if (has("light")) return /strip|\bled\b|tape/.test(name) ? ok("strip") || "bulb" : /dimmer/.test(name) ? ok("dimmer") || "bulb"
    : /pendant/.test(name) ? "pendant" : /ceiling/.test(name) ? ok("ceiling") || "pendant" : /floor|lamp/.test(name) ? "lamp" : "bulb";
  if (has("binary_sensor", "smoke") || /smoke/.test(name)) return "smoke";
  if (has("sensor", "carbon_dioxide")) return "air";
  if (/(?<!dish)wash|dryer/.test(name)) return "washer";
  if (has("switch") && (has("sensor", "power") || has("sensor", "energy") || has("switch", "outlet") || /plug|socket|outlet/.test(name))) return "plug";
  if (has("switch")) return ok("wallswitch") || "plug";
  if ((has("sensor", "energy") || has("sensor", "power"))) return "meter";
  if (has("binary_sensor", "moisture") || /leak|water sensor/.test(name)) return ok("leak");
  if (has("binary_sensor", ["door", "window", "garage_door", "opening"])) return ok("contact");
  if (has("binary_sensor", ["occupancy", "presence"]) || /presence|mmwave/.test(name)) return ok("presence") || "motion";
  if (has("binary_sensor", "motion")) return "motion";
  if (has("event", "button") || /remote|button/.test(name)) return ok("remote");
  if (has("sensor", "temperature")) return ok("thermo");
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
  // a dimmer's ring and a strip's LEDs follow the brightness
  if (d === "light") out.pos = pos != null ? pos : typeof a.brightness === "number" ? Math.round(a.brightness / 2.55) : (st.state === "on" ? 100 : 0);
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
  c.className = "dcard2" + (m.off ? " off" : "") + (opts.list ? " row" : m.wide === true || m.wide === "wide" ? " wide" : m.wide === "narrow" ? " narrow" : m.wide === "tall" ? " tall" : m.wide === "big" ? " wide tall" : "");
  c.setAttribute("role", "button"); c.tabIndex = 0;
  // Where the device is (Favorites, "Not in an area" off): a small label with the area's icon, top right beside the artwork,
  // in the space the control leaves free, so the card keeps its height.
  // every favorite gets the area line, "No area" included, so all favorites are the same height
  const showArea = !!opts.showArea;
  c.innerHTML = `<div class="dtop2"><ha-icon class="dglyph lg"></ha-icon></div><div class="dbot"><div class="dt">${showArea ? `<div class="darea"><span></span></div>` : ""}<div class="dn"></div><div class="ds"></div></div></div>`;
  if (showArea) c.classList.add("witharea");
  // the corner: at most two small marks for what is worth a glance (a problem, a low battery, an update, a light's colour…)
  const marks = devCorner(hass, m.key, m.id);
  if (marks.length) {
    const w = document.createElement("span"); w.className = "dcorner";
    w.innerHTML = marks.map((k) => k.dot ? `<span class="cm dot" style="--cc:${esc(k.dot)}" title="${esc(k.title)}" role="img" aria-label="${esc(k.title)}"></span>`
      : `<span class="cm${k.icon && !k.text ? " ic" : ""}" style="--cc:${esc(k.color || "var(--secondary-text-color, #727272)")}" title="${esc(k.title)}" role="img" aria-label="${esc(k.title)}">${k.icon ? `<ha-icon icon="${k.icon}"></ha-icon>` : ""}${k.text ? `<b>${esc(k.text)}</b>` : ""}</span>`).join("");
    const top = c.querySelector(".dtop2"), artEl = top.firstElementChild;
    const dots = marks.filter((k) => k.dot);
    if (dots.length && artEl) { const holder = document.createElement("span"); holder.className = "dartw"; artEl.replaceWith(holder); holder.appendChild(artEl);
      holder.insertAdjacentHTML("beforeend", `<span class="cm dot" style="--cc:${esc(dots[0].dot)}" title="${esc(dots[0].title)}" role="img" aria-label="${esc(dots[0].title)}"></span>`); }
    w.querySelectorAll(".cm.dot").forEach((x) => x.remove());
    if (w.children.length) top.appendChild(w);
  }
  const artSvg = devArt(hass, m.key, m.id, 48);
  if (artSvg) { const a = document.createElement("div"); a.className = "dart"; a.innerHTML = artSvg; c.querySelector(".dglyph").replaceWith(a); artCss(opts.root || host.shadowRoot); }
  else c.querySelector(".dglyph").icon = deviceGlyph(hass, m);
  c.querySelector(".ds").textContent = m.state;
  // A card shown for one of the device's other entities (the Lights dialog showing a speaker for its LED matrix): the device
  // stays itself (drawing, name, main entity); that entity takes the state line as a chip, as in the device sheet, and the button
  const lead = opts.lead && hass.states[opts.lead] ? opts.lead : null;
  if (lead) {
    const ls = hass.states[lead], chip = document.createElement("span");
    chip.className = "dlead"; const col = activeColor(ls); if (col) chip.style.setProperty("--lc", col); else chip.setAttribute("hai-stroked", "");
    const si = document.createElement("ha-state-icon"); si.hass = hass; si.stateObj = ls; chip.appendChild(si);
    const t = document.createElement("span"); t.textContent = `${shortName(hass, lead, m.name)} · ${fstate(hass, ls)}`; chip.appendChild(t);
    c.querySelector(".ds").replaceChildren(chip);
    c.title = `${m.name}: ${shortName(hass, lead, m.name)}`;
  }
  // One shortcut, on the right of the name row. The multi-shortcut row below is kept but off.
  const one = lead ? (SHORTCUT_DOMAINS.includes(domainOf(lead)) ? lead : null) : deviceShortcuts(hass, m.key, m.id)[0];
  // A read-only main entity (a CO2 sensor, a thermometer) has no button: its reading takes the button's place, as big as
  // the button, and the line under the name says what is measured instead of repeating the value
  const pst = hass.states[m.id];
  let readFx = null;
  if (!lead && !one && pst && ["sensor", "binary_sensor"].includes(domainOf(m.id)) && !["unavailable", "unknown"].includes(pst.state)) {
    const unit = pst.attributes.unit_of_measurement || "", n0 = parseFloat(pst.state), isNum = domainOf(m.id) === "sensor" && !isNaN(n0) && isFinite(pst.state);
    const full = fstate(hass, pst);
    const val = isNum ? full.replace(new RegExp(`\\s*${unit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), "") : full;
    const rv = document.createElement("div"); rv.className = "rv" + (isNum ? "" : " txt");
    const col = activeColor(pst); if (col) rv.style.setProperty("--rvc", col);
    rv.innerHTML = `<b></b>${isNum && unit ? "<small></small>" : ""}`;
    rv.querySelector("b").textContent = val;
    if (isNum && unit) rv.querySelector("small").textContent = unit;
    rv.title = `${shortName(hass, m.id, m.name)}: ${full}`;
    c.querySelector(".dbot").appendChild(rv);
    const what = shortName(hass, m.id, m.name);
    const dcl = pst.attributes.device_class;
    c.querySelector(".ds").textContent = what && what !== m.name ? what : dcl ? dcl.replace(/_/g, " ").replace(/^./, (x) => x.toUpperCase()).replace("Carbon dioxide", "Carbon dioxide") : "Reading";
    // a background under the reading that says something about it (45-reading-fx.js); its word joins the state line
    readFx = readingFx(hass, pst);
    if (readFx && readFx.word && !c.classList.contains("narrow")) c.querySelector(".ds").textContent += " · " + readFx.word;
  }
  if (one && !SHOW_SHORTCUT_ROW) {
    const st = hass.states[one];
    const b = document.createElement("button"); b.className = "sc one";
    // tinted in the state colour, or grey and stroked when off
    const col = activeColor(st);
    b.style.setProperty("--sc", col || "color-mix(in srgb, var(--primary-text-color, #212121) 40%, var(--card-background-color, #fff))");
    if (!col) b.setAttribute("hai-stroked", "");
    const si = document.createElement("ha-state-icon"); si.hass = hass; si.stateObj = st; b.appendChild(si);
    b.title = `${shortName(hass, one, m.name)}: ${fstate(hass, st)}`; b.setAttribute("aria-label", b.title);
    b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(!!col));
    b.addEventListener("click", (e) => { e.stopPropagation(); runShortcut(host, m.key, one); });
    // a narrow card holds it in its top corner, over everything, so it goes on the card itself
    (c.classList.contains("narrow") ? c : c.querySelector(".dbot")).appendChild(b); c.classList.add("hasone");
  }
  // a camera's picture, or what a player plays, takes the drawing's place; the voice window sits on the right instead of
  // the button and the reading
  window.__hscHass = hass;  // the camera refresh reads fresh picture addresses from here
  const pnl = !lead && !opts.list && devPanel(hass, m.key, m.id);  // a row has no room for a picture or a panel
  const pic = pnl && pnl.st.attributes.entity_picture && !["unavailable", "unknown"].includes(pnl.st.state) && (pnl.kind === "camera" || pnl.kind === "media") ? pnl : null;
  if (pic) {
    // The picture fills the card when it has the card's shape (a camera, mostly): shaded from the foot so the name, the
    // state and the button read in white. A picture of another shape (a square cover, a poster) is shown whole on the
    // right and fades into the card on its left, so the text stays on the card as usual. While it loads, a shimmer.
    const a = pic.st.attributes, bg = document.createElement("div");
    bg.className = "dbg loading " + pic.kind; bg.innerHTML = `<img alt="">`;
    const img = bg.querySelector("img"); img.decoding = "async";
    const fitFor = (w, h) => { const r = w / h, cr = (c.offsetWidth || 240) / (c.offsetHeight || 132); return Math.abs(r - cr) / cr > 0.22; };
    const mode = (fit) => { c.classList.toggle("fit", fit); bg.classList.toggle("fit", fit); };
    const narrow = c.classList.contains("narrow");  // a narrow card has no room beside a picture: it always fills
    // a tall card has the room for the whole cover: it fills, whole, over a blurred copy, like a camera
    const whole = pic.kind === "media" && c.classList.contains("tall");
    if (whole) { bg.classList.add("whole"); const bl = document.createElement("img"); bl.className = "blur"; bl.alt = ""; bl.src = a.entity_picture; bg.prepend(bl); }
    mode(pic.kind === "media" && !narrow && !whole);  // a guess until the picture is in: covers are square
    img.onload = () => {
      const fit = pic.kind === "media" && !narrow && !whole && fitFor(img.naturalWidth, img.naturalHeight); mode(fit);  // a camera always fills
      if (fit) bg.style.setProperty("--fw", Math.round((img.naturalWidth / img.naturalHeight) * (c.offsetHeight || 132)) + "px");
      bg.classList.remove("loading"); c.classList.remove("feedwait");
    };
    img.onerror = () => { bg.remove(); c.classList.remove("hasfeed", "fit"); };
    img.src = a.entity_picture;
    c.classList.add("hasfeed", "feedwait"); c.classList.remove("off"); c.prepend(bg);
    if (pic.kind === "camera") {
      // the whole picture, never cropped: over a blurred copy of itself that fills what it leaves of the card
      const blur = document.createElement("img"); blur.className = "blur"; blur.alt = ""; blur.src = a.entity_picture; bg.prepend(blur);
      img.dataset.src = a.entity_picture; img.dataset.eid = pic.st.entity_id; HSC_CAMS.add(img); blur.dataset.src = a.entity_picture; blur.dataset.eid = pic.st.entity_id; HSC_CAMS.add(blur);
      const art = c.querySelector(".dart, .dglyph"), live = document.createElement("span");
      live.className = "dlive"; live.innerHTML = `<i></i>${pic.st.state === "recording" ? "Recording" : "Live"}`;
      if (art) art.replaceWith(live);
    } else {
      const play = pic.st.state === "playing", dur = +a.media_duration || 0;
      let pos = +a.media_position || 0; if (play && a.media_position_updated_at) pos += (Date.now() - new Date(a.media_position_updated_at).getTime()) / 1000;
      if (dur) { const pr = document.createElement("span"); pr.className = "dprog"; pr.innerHTML = "<i></i>"; c.appendChild(pr); const bar = pr.firstChild;
        if (play && dur > pos) bar.style.animation = `hsc-prog ${dur.toFixed(1)}s linear ${(-pos).toFixed(1)}s forwards`; else bar.style.transform = `scaleX(${Math.max(0, Math.min(1, pos / dur)).toFixed(3)})`; }
      if (a.media_title) c.querySelector(".ds").textContent = [a.media_title, a.media_artist].filter(Boolean).join(" · ");
      c.title = [a.media_title, a.media_artist].filter(Boolean).join(" · ");
    }
  } else if (pnl && pnl.kind === "voice") {
    c.querySelectorAll(".dbot > .sc, .dbot > .rv, :scope > .sc").forEach((x) => x.remove()); c.classList.remove("hasone");
    c.classList.add("haspanel"); c.appendChild(devPanelEl(host, hass, m, pnl));
  }
  if (readFx) applyReadingFx(hass, c, pst, readFx);
  if (showArea) {
    const aId = entityArea(hass, m.id), area = aId && hass.areas && hass.areas[aId];
    c.querySelector(".darea span").textContent = m.area || "No area";
    c.querySelector(".darea").title = m.area || "Not in an area";
  }
  c.querySelector(".dn").textContent = m.name;
  if (c.classList.contains("narrow")) {
    // just the state, in a word; the colour when it wants attention (open, wet, moving)
    const ns = hass.states[m.id];
    if (ns) { c.querySelector(".ds").textContent = fstate(hass, ns);
      const col = activeColor(ns), dc = ns.attributes.device_class, wet = ["moisture", "smoke", "gas", "carbon_monoxide", "safety", "problem", "tamper"].includes(dc);
      if (domainOf(m.id) === "binary_sensor" && ns.state === "on") { c.classList.add("alert"); c.style.setProperty("--nc", wet ? "var(--error-color, #db4437)" : col || "var(--warning-color, #ffa600)"); } }
  }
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
  // a device switched on or off since the last draw fades its artwork and control into the new colour
  host._dcOn = host._dcOn || new Map();
  const nowOn = !!m.color, wasOn = host._dcOn.get(m.key);
  if (wasOn !== undefined && wasOn !== nowOn) c.classList.add("settle");
  host._dcOn.set(m.key, nowOn);
  // the sheet opens on the device with its main entity pinned; a card shown for another entity opens with that one picked
  c.addEventListener("click", () => openDeviceDialog(host, m.key, m.id, lead, c));
  c.addEventListener("keydown", (e) => { if (e.target === c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDeviceDialog(host, m.key, m.id, lead, c); } });
  return c;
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
