// ---------------------------------------------------------------------------
// The automations of an area, at the foot of its devices: everything Home Assistant relates to the area (it targets the
// area, its devices or their entities). A section of its own colour that folds; each automation as a short card: its
// name, its description, the devices it uses, and its switch. Tapping one opens it in the automation editor.

const AU_CFG = new Map();   // entity id -> config, or null while loading
const AU_REL = new Map();   // "area:<id>" or "device:<id>" -> { at, ids }
// prototype: four ways to show them, picked from the section's ⋮ (kept per browser)
const AU_VIEWS = [["card", "Card", "Name, one line, the devices it changes"], ["tiles", "Tiles", "Like the tile card: the icon turns it on or off"], ["list", "List", "One compact list, devices in a line"],
  ["faces", "Device faces", "The devices it uses, drawn, above its name"], ["timeline", "Last run", "In the order they last ran"]];
let AU_VIEW = (() => { try { const v = localStorage.getItem("hsc-autos-view2"); return AU_VIEWS.some(([k]) => k === v) ? v : "card"; } catch (e) { return "card"; } })();
let AU_FOLD = (() => { try { return localStorage.getItem("hsc-autos-folded") === "1"; } catch (e) { return false; } })();

const auList = (xs) => (Array.isArray(xs) ? xs : xs == null ? [] : [xs]);
const auHuman = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
function auNames(hass, t) {
  // an entity by its device's name when it has one ("Hallway light", not "Hallway light Light")
  const ent = (id) => { const r = hass.entities && hass.entities[id], d = r && r.device_id && hass.devices && hass.devices[r.device_id];
    return d ? d.name_by_user || d.name : (hass.states[id] && hass.states[id].attributes.friendly_name) || id; };
  const dev = (id) => (hass.devices && hass.devices[id] && (hass.devices[id].name_by_user || hass.devices[id].name)) || "a device";
  const area = (id) => (hass.areas && hass.areas[id] && hass.areas[id].name) || id;
  const n = [...auList(t && t.entity_id).map(ent), ...auList(t && t.device_id).map(dev), ...auList(t && t.area_id).map(area)];
  return n.length <= 2 ? n.join(" and ") : `${n.slice(0, 2).join(", ")} and ${n.length - 2} more`;
}
const auTime = (v) => (typeof v === "string" && /^\d\d:\d\d/.test(v) ? v.slice(0, 5) : "a set time");
function auOffset(o) {
  if (!o) return "";
  const neg = String(o).startsWith("-"), [h, m] = String(o).replace("-", "").split(":").map(Number);
  const mins = (h || 0) * 60 + (m || 0);
  return mins ? `${mins >= 60 ? `${Math.round(mins / 6) / 10} h` : `${mins} min`} ${neg ? "before" : "after"} ` : "";
}
function auTrigger(hass, t) {
  const p = t.trigger || t.platform, who = auNames(hass, t) || "something";
  if (p === "state") {
    const to = auList(t.to)[0], from = auList(t.from)[0];
    if (to === "on" || to === "off") return `${who} turns ${to}`;
    if (to != null) return `${who} becomes ${auHuman(to)}`;
    if (from != null) return `${who} stops being ${auHuman(from)}`;
    return `${who} changes`;
  }
  if (p && p.includes(".")) {
    const [dom, ev] = p.split("."), on = auNames(hass, t.target || {}) || "something";
    if (dom === "sun") return `At ${auOffset(t.options && t.options.offset)}${ev}`;
    if (dom === "motion") return ev === "cleared" ? `No motion at ${on}` : `${on} sees motion`;
    if (dom === "occupancy" || dom === "presence") return ev === "cleared" ? `${on} is empty` : `Someone is at ${on}`;
    if (ev === "opened" || ev === "closed") return `${on} ${ev === "opened" ? "opens" : "closes"}`;
    if (dom === "event") return `${on} is pressed`;
    return `${on} ${auHuman(ev).toLowerCase()}`;
  }
  if (p === "numeric_state") return `${who} goes ${t.above != null ? `above ${t.above}` : `below ${t.below}`}`;
  if (p === "time") return `At ${auList(t.at).map(auTime).join(" or ")}`;
  if (p === "time_pattern") return t.minutes != null ? `Every ${String(t.minutes).replace("/", "")} min` : t.hours != null ? `Every ${String(t.hours).replace("/", "")} h` : "On a schedule";
  if (p === "sun") return `At ${auOffset(t.offset)}${t.event || "sunset"}`;
  if (p === "device") return `${auNames(hass, { device_id: t.device_id })} ${auHuman(t.subtype || t.type).toLowerCase()}`;
  if (p === "zone") return `${who} ${t.event === "leave" ? "leaves" : "enters"} ${auNames(hass, { entity_id: t.zone })}`;
  if (p === "homeassistant") return `Home Assistant ${t.event === "shutdown" ? "stops" : "starts"}`;
  if (p === "conversation") return `You say “${auList(t.command)[0] || "…"}”`;
  if (p === "event") return `${auHuman(t.event_type)} happens`;
  if (p === "tag") return "A tag is scanned";
  if (p === "webhook") return "A webhook is called";
  if (p === "mqtt") return "An MQTT message arrives";
  if (p === "template") return "A template becomes true";
  if (p === "calendar") return `A calendar event ${t.event === "end" ? "ends" : "starts"}`;
  return auHuman(p) || "Something happens";
}
const AU_VERB = { turn_on: "Turn on", turn_off: "Turn off", toggle: "Toggle", open_cover: "Open", close_cover: "Close", lock: "Lock", unlock: "Unlock",
  media_play: "Play", media_pause: "Pause", play_media: "Play on", volume_set: "Set volume of", set_temperature: "Set the temperature of", select_option: "Choose an option of", press: "Press" };
function auAction(hass, a) {
  if (!a || typeof a !== "object") return "";
  const svc = a.action || a.service;
  if (svc) {
    const [dom, name] = svc.split("."), who = auNames(hass, { ...(a.target || {}), ...(a.data && a.data.entity_id ? { entity_id: a.data.entity_id } : {}), ...(a.entity_id ? { entity_id: a.entity_id } : {}) });
    if (dom === "notify" || dom === "persistent_notification") return "Send a notification";
    if (dom === "scene" && name === "turn_on") return `Set the scene ${who}`.trim();
    if (dom === "script") return `Run ${who || auHuman(name)}`;
    const verb = AU_VERB[name] || auHuman(name);
    return who ? `${verb} ${who}` : `${verb} (${dom})`;
  }
  if (a.choose) return auList(a.choose).slice(0, 2).map((o) => auAction(hass, auList(o.sequence)[0])).filter(Boolean).join(" or ") || "Pick what to do";
  if (a.if) return auAction(hass, auList(a.then)[0]) || "Check, then act";
  if (a.delay) return "Wait a while";
  if (a.wait_template || a.wait_for_trigger) return "Wait for something";
  if (a.scene) return `Set the scene ${auNames(hass, { entity_id: a.scene })}`;
  if (a.device_id) return `${auNames(hass, { device_id: a.device_id })}: ${auHuman(a.type).toLowerCase()}`;
  if (a.repeat) return `Repeat: ${auAction(hass, auList(a.repeat.sequence)[0])}`;
  if (a.parallel || a.sequence) return auAction(hass, auList(a.parallel || a.sequence)[0]);
  if (a.event) return `Fire ${auHuman(a.event)}`;
  if (a.stop) return "Stop";
  return "Do something";
}
function auSteps(hass, list, one) {
  const xs = auList(list).filter((x) => !x || x.enabled !== false);
  if (!xs.length) return "";
  const first = one(hass, xs[0]);
  return xs.length > 1 ? `${first}, ${one === auTrigger ? "or" : "then"} ${xs.length - 1} more` : first;
}

// The devices an automation uses (in its triggers, conditions and actions), and the entities that have no device
function auDevices(hass, cfg) {
  const devs = new Set(), loose = new Set();
  const walk = (x, k) => {
    if (Array.isArray(x)) return x.forEach((y) => walk(y, k));
    if (x && typeof x === "object") return Object.entries(x).forEach(([kk, v]) => walk(v, kk));
    if (typeof x !== "string") return;
    if (k === "device_id" && hass.devices && hass.devices[x]) devs.add(x);
    if (k === "entity_id" || k === "scene") for (const e of x.split(",").map((y) => y.trim())) {
      const reg = hass.entities[e];
      if (reg && reg.device_id && hass.devices[reg.device_id]) devs.add(reg.device_id); else if (hass.states[e] && !e.startsWith("automation.")) loose.add(e);
    }
  };
  walk(cfg);
  return [...[...devs].map((d) => ({ name: hass.devices[d].name_by_user || hass.devices[d].name, d })), ...[...loose].map((e) => ({ name: hass.states[e].attributes.friendly_name || e, e }))];
}

const AU_CSS = `
  .au { --au: var(--hsc-automation-color, #6b5bd2); margin-top:12px; padding:6px 12px 12px; border-radius:28px; background: color-mix(in srgb, var(--au) 9%, transparent); }
  .au-hr { position:relative; display:flex; align-items:center; gap:4px; }
  /* in the device dialog: a plain section of its tab, nothing to fold, and a way to start a new one */
  .au.embed { margin-top:0; padding:0; background:none; } .au.embed .au-hr { margin-bottom:8px; } .au.embed.plain .au-h { padding:8px 4px; } .au.embed .au-h { cursor:default; } .au.embed .au-h .ch { display:none; }
  .au-new { all:unset; box-sizing:border-box; cursor:pointer; flex:none; display:inline-flex; align-items:center; gap:4px; height:36px; padding:0 14px 0 10px; border-radius:18px;
            font-size:14px; font-weight:500; color: var(--primary-text-color); background: rgba(var(--rgb-primary-text-color, 0,0,0), .06); --mdc-icon-size:18px; }
  .au-new:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .1); } .au-new:focus-visible { outline:2px solid var(--primary-color); }
  .au-m { all:unset; box-sizing:border-box; cursor:pointer; flex:none; display:grid; place-items:center; width:36px; height:36px; border-radius:50%; color: var(--secondary-text-color); --mdc-icon-size:20px; }
  .au-m:hover, .au-m[aria-expanded=true] { background: color-mix(in srgb, var(--au) 14%, transparent); color: var(--primary-text-color); }
  .au-pop { position:absolute; right:0; top:42px; z-index:3; display:grid; min-width:270px; padding:6px; border-radius:18px; background: var(--ha-card-background, var(--card-background-color, #fff));
            box-shadow: 0 12px 36px rgba(0,0,0,.18), 0 0 0 .5px rgba(0,0,0,.08); }
  .au-pop > small { padding:6px 10px 4px; font-size:12px; color: var(--secondary-text-color); }
  .au-pop button { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:flex-start; gap:10px; padding:9px 10px; border-radius:12px; --mdc-icon-size:18px; color: var(--primary-text-color); }
  .au-pop button:hover { background: color-mix(in srgb, var(--primary-text-color) 6%, transparent); }
  .au-pop .ck { flex:none; width:18px; color: var(--au); } .au-pop b { display:block; font-size:14px; font-weight:500; } .au-pop button small { display:block; font-size:12px; color: var(--secondary-text-color); }
  .au-w { min-height:0; overflow:hidden; } .au.folded .au-w { visibility:hidden; transition: visibility 0s .3s; }
  .tt { flex:1; min-width:0; } .tt b { display:block; font-size:14px; font-weight:600; line-height:20px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .tt small { display:block; font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .tag { display:inline-block; margin-left:6px; padding:1px 7px; border-radius:6px; font-size:11px; font-weight:600; vertical-align:1px; color: var(--secondary-text-color); background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); }
  .off .tt b, .off .tt small, .off .fc { opacity:.6; }
  /* tiles */
  .au-g.tiles .ac.tile { flex-direction:row; align-items:center; gap:12px; padding:10px 12px 10px 10px; min-height:60px; border-radius:16px; }
  .ti { all:unset; box-sizing:border-box; cursor:pointer; flex:none; display:grid; place-items:center; width:40px; height:40px; border-radius:50%; --mdc-icon-size:22px;
        color: var(--au); background: color-mix(in srgb, var(--au) 18%, transparent); transition: background-color .2s, color .2s; }
  .ti:hover { background: color-mix(in srgb, var(--au) 28%, transparent); } .ti:focus-visible { outline:2px solid var(--au); }
  .off .ti { color: var(--secondary-text-color); background: color-mix(in srgb, var(--primary-text-color) 7%, transparent); }
  /* list */
  .al { display:grid; border-radius:20px; overflow:hidden; background: var(--ha-card-background, var(--card-background-color, #fff)); }
  .ar { display:flex; align-items:center; gap:10px; min-height:56px; padding:8px 10px 8px 16px; cursor:pointer; }
  .ar + .ar { border-top:1px solid var(--divider-color, rgba(0,0,0,.08)); } .ar:hover { background: color-mix(in srgb, var(--au) 5%, transparent); }
  .ar .u { display:flex; align-items:center; gap:4px; --mdc-icon-size:13px; } .ar .u ha-icon { color: var(--au); flex:none; } .ar .chev { flex:none; color: var(--secondary-text-color); --mdc-icon-size:18px; }
  /* faces */
  .au-g.faces .ac.face { gap:10px; padding:12px 14px 14px; }
  .fs { display:flex; align-items:center; min-height:34px; } .fc { display:grid; place-items:center; width:34px; height:34px; margin-right:-8px; border-radius:50%; line-height:0;
        background: var(--ha-card-background, var(--card-background-color, #fff)); box-shadow: 0 0 0 2px color-mix(in srgb, var(--au) 9%, var(--ha-card-background, var(--card-background-color, #fff))), inset 0 0 0 1px var(--divider-color, rgba(0,0,0,.08));
        color: var(--secondary-text-color); --mdc-icon-size:18px; overflow:hidden; }
  .fc svg { width:24px; height:24px; } .fc.n { font-size:11px; font-weight:600; line-height:1; color: var(--au); }
  .fs .tag { margin-left:16px; }
  /* timeline */
  .atl { display:grid; padding:4px 4px 0; }
  .tl { position:relative; display:grid; grid-template-columns:76px 12px minmax(0,1fr); gap:10px; align-items:start; padding:6px 0 14px; cursor:pointer; }
  .tl time { font-size:12px; line-height:20px; color: var(--secondary-text-color); text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .tl i { position:relative; width:12px; height:12px; margin-top:4px; border-radius:50%; background: var(--au); box-shadow: 0 0 0 3px color-mix(in srgb, var(--au) 9%, var(--card-background-color, #fff)); }
  .tl:not(:last-child) i::after { content:""; position:absolute; left:5px; top:14px; width:2px; height:calc(100% + 26px); background: color-mix(in srgb, var(--au) 30%, transparent); }
  .tl.off i { background: color-mix(in srgb, var(--primary-text-color) 25%, transparent); }
  .tl:hover b { text-decoration:underline; text-decoration-color: color-mix(in srgb, var(--au) 50%, transparent); }
  .au-h { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; flex:1; min-width:0; padding:10px 6px; font-size:16px; font-weight:500; color: var(--primary-text-color); --mdc-icon-size:20px; }
  .au-h .ic { display:grid; place-items:center; width:32px; height:32px; border-radius:12px; background: color-mix(in srgb, var(--au) 18%, transparent); color: var(--au); }
  .au-h .c { color: var(--secondary-text-color); font-weight:400; }
  .au-h .ch { margin-left:auto; color: var(--secondary-text-color); transition: transform .25s; }
  .au.folded .au-h .ch { transform: rotate(-90deg); }
  .au-b { display:grid; grid-template-rows:1fr; transition: grid-template-rows .3s cubic-bezier(.2,.8,.2,1); } .au.folded .au-b { grid-template-rows:0fr; }
  .au-g { min-height:0; overflow:hidden; display:grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap:12px; }
  .au.folded .au-g { visibility:hidden; transition: visibility 0s .3s; }
  .au-x { font-size:14px; color: var(--secondary-text-color); padding:4px 8px 6px; }
  /* one automation: a recipe card, its two steps joined by a dashed rail */
  .ac { all:unset; box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; gap:8px; padding:14px 14px 14px 16px; min-width:0; border-radius:20px;
        background: var(--ha-card-background, var(--card-background-color, #fff)); box-shadow: 0 1px 2px rgba(0,0,0,.06); }
  .ac:hover { box-shadow: 0 0 0 1px color-mix(in srgb, var(--au) 40%, transparent), 0 1px 2px rgba(0,0,0,.06); }
  .ac:focus-visible { outline:2px solid var(--au); outline-offset:2px; }
  .ac-t { display:flex; align-items:flex-start; gap:10px; }
  .ac-n { flex:1; min-width:0; font-size:15px; font-weight:600; line-height:20px; color: var(--primary-text-color); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .sw { flex:none; width:40px; height:24px; padding:2px; box-sizing:border-box; border-radius:12px; background: color-mix(in srgb, var(--primary-text-color) 18%, transparent); display:flex; transition: background-color .2s; }
  .sw i { width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.3); transition: transform .2s; }
  .sw.on { background: var(--au); } .sw.on i { transform: translateX(16px); }
  .steps { position:relative; display:grid; gap:8px; }
  .steps::before { content:""; position:absolute; left:11px; top:22px; bottom:22px; border-left:2px dashed color-mix(in srgb, var(--au) 35%, transparent); }
  .st { position:relative; display:grid; grid-template-columns:24px minmax(0,1fr); gap:10px; align-items:start; }
  .st .d { display:grid; place-items:center; width:24px; height:24px; border-radius:50%; --mdc-icon-size:14px; background: color-mix(in srgb, var(--au) 16%, var(--ha-card-background, var(--card-background-color, #fff))); color: var(--au); }
  .st.then .d { background: var(--au); color:#fff; }
  .st small { display:block; font-size:11px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color: var(--au); line-height:14px; }
  .st span { display:block; font-size:13px; line-height:18px; color: var(--primary-text-color); overflow-wrap:anywhere; }
  .ac-f { display:flex; gap:6px; flex-wrap:wrap; font-size:12px; color: var(--secondary-text-color); }
  .ac-f b { font-weight:500; padding:1px 8px; border-radius:999px; background: color-mix(in srgb, var(--au) 10%, transparent); color: var(--au); }
  .ac.off .ac-u, .ac.off .ac-d, .ac.off .ac-n { opacity:.5; }
  .ac-d { margin:0; font-size:13px; line-height:18px; color: var(--secondary-text-color); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .ac-u { display:flex; flex-wrap:wrap; gap:6px; }
  .du { display:inline-flex; align-items:center; gap:4px; max-width:100%; height:24px; padding:0 9px 0 7px; border-radius:12px; font-size:12px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        color: var(--primary-text-color); background: color-mix(in srgb, var(--au) 10%, transparent); --mdc-icon-size:14px; }
  .du ha-icon { flex:none; color: var(--au); } .du.more { padding:0 9px; color: var(--secondary-text-color); }
  .wait { height:12px; border-radius:6px; background: color-mix(in srgb, var(--primary-text-color) 7%, transparent); }`;

// ---------------------------------------------------------------------------
// The automation card (F): the device card's shell. What starts it, top left; its name over one line, bottom left;
// the devices it changes where a device card has its button. Nothing on it is a control: a tap opens the details.
// The one line, the first that applies: a problem, running now, turned off, then what starts it (with the next time
// for a schedule). When the name already says what starts it, the line says what it does instead.
const AU_TRACE = new Map();   // entity id -> { key, last } (the newest run, from trace/list)
const AU_STOP = new Set(["at", "the", "and", "when", "turns", "becomes", "changes", "is", "on", "off", "in", "of", "a", "an", "you", "say", "goes"]);
function auGlyph(hass, t) {
  if (!t || typeof t !== "object") return "robot-outline";
  const p = t.trigger || t.platform || "";
  if (p.includes(".")) {
    const [dom, ev] = p.split(".");
    return { sun: ev === "sunrise" ? "weather-sunset-up" : "weather-sunset-down", motion: "motion-sensor", occupancy: "account-search", presence: "account-search",
      door: "door", window: "window-open-variant", garage_door: "garage", event: "gesture-tap-button", button: "gesture-tap-button" }[dom] || "flash";
  }
  if (p === "time") return "clock-outline";
  if (p === "time_pattern") return "update";
  if (p === "sun") return t.event === "sunrise" ? "weather-sunset-up" : "weather-sunset-down";
  if (p === "conversation") return "account-voice";
  if (p === "zone") return "map-marker-radius";
  if (p === "homeassistant") return "home-assistant";
  if (p === "calendar") return "calendar";
  if (p === "tag") return "nfc-variant";
  if (p === "device") return "gesture-tap-button";
  if (p === "webhook" || p === "mqtt" || p === "template" || p === "event") return "flash";
  const id = auList(t.entity_id)[0] || "", st = id && hass.states[id], d = id.split(".")[0], dc = st && st.attributes.device_class;
  if (d === "binary_sensor") return { motion: "motion-sensor", occupancy: "account-search", presence: "account-search", door: "door", window: "window-open-variant",
    opening: "door", garage_door: "garage", moisture: "water-alert", smoke: "smoke-detector", vibration: "vibrate" }[dc] || "radiobox-marked";
  if (d === "sensor") return dc === "temperature" ? "thermometer" : dc === "humidity" ? "water-percent" : dc === "illuminance" ? "brightness-5" : "gauge";
  if (d === "person" || d === "device_tracker") return "account";
  if (d === "event") return "gesture-tap-button";
  return { light: "lightbulb", switch: "power-socket-eu", cover: "blinds-horizontal", media_player: "speaker", climate: "thermostat", lock: "lock", input_boolean: "toggle-switch-outline" }[d] || "flash";
}
// When it runs next: a time of day, or the sun
function auNext(hass, t) {
  const p = (t && (t.trigger || t.platform)) || "";
  if (p === "time") {
    const at = auList(t.at).find((v) => typeof v === "string" && /^\d\d:\d\d/.test(v));
    if (!at) return null;
    const [hh, mm] = at.split(":").map(Number), d = new Date(); d.setHours(hh, mm, 0, 0);
    if (d <= new Date()) d.setDate(d.getDate() + 1);
    return d;
  }
  if (p === "sun" || p === "sun.sunset" || p === "sun.sunrise") {
    const sun = hass.states["sun.sun"], ev = p === "sun" ? t.event : p.split(".")[1];
    const v = sun && sun.attributes[ev === "sunrise" ? "next_rising" : "next_setting"];
    return v ? new Date(v) : null;
  }
  return null;
}
let AU_LOC = { lang: undefined, h12: undefined };
function auWhen(d, withClock) {
  const mins = Math.round((d - Date.now()) / 60000), clock = d.toLocaleTimeString(AU_LOC.lang, { hour: "numeric", minute: "2-digit", hour12: AU_LOC.h12 });
  if (mins < 60) return `in ${Math.max(1, mins)} min`;
  const day = new Date(); day.setHours(0, 0, 0, 0);
  const n = Math.round((new Date(d).setHours(0, 0, 0, 0) - day) / 86400000);
  const word = n === 0 ? "today" : n === 1 ? "tomorrow" : d.toLocaleDateString([], { weekday: "long" });
  return withClock ? `${word} at ${clock}` : word;
}
// The name without the area it is shown in: "[Hallway] Light at sunset", "Hallway: light at sunset", "Hallway light at sunset"
function auShortName(name, areaName) {
  if (!areaName) return name;
  const a = areaName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const out = String(name).replace(new RegExp(`^\\s*\\[?${a}\\]?\\s*[:\\-–—|·]?\\s*`, "i"), "");
  return out && out !== name ? out.charAt(0).toUpperCase() + out.slice(1) : name;
}
// The entities it changes (only its actions; a device target by its main entity), and whether it sends a notification
function auChanges(hass, cfg) {
  const acts = auList(cfg.actions || cfg.action), ids = new Set();
  const walk = (x, k) => {
    if (Array.isArray(x)) return x.forEach((y) => walk(y, k));
    // what it only checks (an if, a choose option's conditions, a wait) is not what it changes
    if (x && typeof x === "object") return Object.entries(x).forEach(([kk, v]) => { if (!["if", "conditions", "condition", "wait_for_trigger", "wait_template", "until", "while"].includes(kk)) walk(v, kk); });
    if (typeof x !== "string") return;
    if (k === "entity_id") for (const e of x.split(",").map((y) => y.trim())) { if (hass.states[e] && !e.startsWith("automation.")) ids.add(e); }
    if (k === "device_id" && hass.devices && hass.devices[x]) { const e = devEntities(hass, x)[0]; if (e && hass.states[e]) ids.add(e); }
  };
  walk(acts);
  const notify = JSON.stringify(acts).match(/"(?:action|service)":"(notify|persistent_notification)\./);
  return { list: [...ids], notify: !!notify };
}
// The entity pictograms: ha-state-icon needs its state object, so the tiles are filled in after each render
function auHydrate(root, hass) {
  for (const el of root.querySelectorAll("[data-si]")) {
    const st = hass.states[el.dataset.si]; if (!st) continue;
    let ic = el.querySelector("ha-state-icon");
    if (!ic) { ic = document.createElement("ha-state-icon"); el.appendChild(ic); }
    ic.hass = hass; ic.stateObj = st;
  }
}
function auStatus(hass, id, cfg, areaName) {
  const tf = hass.locale && hass.locale.time_format;
  AU_LOC = { lang: (hass.locale && hass.locale.language) || hass.language, h12: tf === "12" ? true : tf === "24" ? false : undefined };
  const st = hass.states[id], tr = AU_TRACE.get(id), trig = cfg ? auList(cfg.triggers || cfg.trigger).filter((x) => x && x.enabled !== false) : [];
  const name = auShortName(st.attributes.friendly_name || id, areaName);
  if (st.state === "unavailable") return { tone: "attention", name, line: "Needs attention · it can't start", badge: "alert-circle" };
  if (tr && tr.last && tr.last.script_execution === "error") return { tone: "attention", name, line: `Needs attention · last run stopped with an error`, badge: "alert-circle" };
  if (Number(st.attributes.current) > 0) return { tone: "running", name, line: "Running now", badge: "play-circle" };
  if (st.state === "off") return { tone: "off", name, line: "Turned off", badge: "pause-circle" };
  if (!cfg) return { tone: "normal", name, line: "…" };
  const first = trig[0], phrase = first ? auTrigger(hass, first) : "Only when you run it", next = trig.length === 1 ? auNext(hass, first) : null;
  const words = phrase.toLowerCase().replace(/[“”".,]/g, "").split(/\s+/).filter((w) => w.length > 2 && !AU_STOP.has(w) && !/^\d/.test(w));
  const said = words.length && words.every((w) => name.toLowerCase().includes(w));
  const what = auSteps(hass, cfg.actions || cfg.action, auAction);
  const clocked = /\d:\d\d/.test(phrase);
  let line = said ? (next ? auWhen(next, true).replace(/^./, (c) => c.toUpperCase()) : what || phrase)
    : next ? `${phrase} · ${auWhen(next, !clocked)}` : trig.length > 1 ? `${phrase}, or ${trig.length - 1} more` : phrase;
  return { tone: "normal", name, line };
}
function auTraceFetch(hass, id, onDone) {
  const st = hass.states[id], aid = st && st.attributes.id, key = `${aid}|${st && st.attributes.last_triggered}`;
  const had = AU_TRACE.get(id);
  if (!aid || (had && had.key === key)) return;
  AU_TRACE.set(id, { key, last: had && had.last });
  hass.callWS({ type: "trace/list", domain: "automation", item_id: aid }).then((r) => {
    const last = (r || []).slice().sort((a, b) => String((b.timestamp || {}).start).localeCompare(String((a.timestamp || {}).start)))[0];
    AU_TRACE.set(id, { key, last });
  }).catch(() => {}).finally(onDone);
}
function auTiles(hass, ch, max = 3) {
  const items = [];
  if (ch.notify) items.push(`<span class="ak-i" title="Notification"><ha-icon icon="mdi:cellphone-message"></ha-icon></span>`);
  for (const id of ch.list) {
    const st = hass.states[id], c = activeColor(st), nm = (hass.formatEntityName ? hass.formatEntityName(st) : st.attributes.friendly_name) || id;
    items.push(`<span class="ak-i" data-si="${esc(id)}" title="${esc(nm)}"${c ? ` style="color:${c}"` : " hai-stroked"}></span>`);
  }
  const more = items.length - max;
  return items.length ? `<span class="ak-d">${items.slice(0, more > 0 ? max - 1 : max).join("")}${more > 0 ? `<span class="ak-i n">+${more + 1}</span>` : ""}</span>` : "";
}
const AU_CARD_CSS = `
  .au.plain { background:none; padding:0; margin-top:8px; }
  .au.plain .au-h { padding:2px 4px 10px; font-size:16px; font-weight:600; } .au.plain .au-h .c { font-weight:400; } .au.plain .au-h .ic { display:none; }
  :host { display:block; container-type:inline-size; }
  /* the device grid's columns: one on a phone, then two, three from 860 px, four from 1150 px */
  .au-g.card { grid-template-columns: minmax(0, 1fr); }
  @container (min-width: 520px) { .au-g.card { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @container (min-width: 860px) { .au-g.card { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @container (min-width: 1150px) { .au-g.card { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  .ak { all:unset; box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between; gap:8px; height:132px; padding:16px; min-width:0;
        border-radius:20px; background: var(--ha-card-background, var(--card-background-color, #fff)); border:1px solid var(--divider-color, #e0e0e0); font-family:${HSC_FONT}; }
  .ak:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 5%, var(--ha-card-background, var(--card-background-color, #fff))); }
  .ak:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
  .ak-g { position:relative; align-self:flex-start; display:grid; place-items:center; width:36px; height:36px; --mdc-icon-size:32px; color: var(--secondary-text-color); }
  .ak > .ak-g { opacity:.8; } .ak.running > .ak-g, .ak.attention > .ak-g { opacity:1; }
  .ss-head .ak-g { width:40px; height:40px; border-radius:12px; --mdc-icon-size:24px; background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); }
  .ak-b { position:absolute; right:-6px; bottom:-4px; display:grid; place-items:center; width:20px; height:20px; border-radius:50%; --mdc-icon-size:16px;
          background: var(--ha-card-background, var(--card-background-color, #fff)); }
  .ak-bot { display:flex; align-items:flex-end; gap:12px; min-width:0; }
  .ak-t { flex:1; min-width:0; display:grid; gap:2px; }
  .ak-t b { font-size:16px; font-weight:500; line-height:22px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ak-t small { font-size:13px; line-height:18px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ak-d { flex:none; display:flex; gap:4px; padding:4px; border-radius:12px; background: color-mix(in srgb, var(--primary-text-color) 4%, transparent); }
  /* the drawings take the card's ink and panel, so an off device is grey like the rest, not black */
  .ak-i { display:grid; place-items:center; width:32px; height:32px; border-radius:9px; line-height:0; overflow:hidden; --mdc-icon-size:20px; color: var(--secondary-text-color);
          --ink: var(--secondary-text-color, #727272); --panel: var(--ha-card-background, var(--card-background-color, #fff));
          background: color-mix(in srgb, var(--primary-text-color) 7%, transparent); }
  .ak-i svg { width:24px; height:24px; } .ak-i.n { font-size:11px; font-weight:600; line-height:1; }
  .ak.running { border-color: color-mix(in srgb, var(--au) 60%, transparent); }
  .ak.running .ak-g { color: var(--au); } .ak.running .ak-t small, .ak.running .ak-b { color: var(--au); }
  .ak.attention { border-color: color-mix(in srgb, var(--warning-color, #ffa600) 50%, transparent); }
  .ak.attention .ak-g { color: var(--warning-color, #ffa600); }
  .ak.attention .ak-t small, .ak.attention .ak-b { color: var(--warning-color, #ffa600); }
  .ak.off { opacity:.6; } .ak.off .ak-b { color: var(--secondary-text-color); }
`;

// ---- the details, on a tap ----
function auDur(v) {
  if (v == null) return "a while";
  let s = 0;
  if (typeof v === "object") s = (v.hours || 0) * 3600 + (v.minutes || 0) * 60 + (v.seconds || 0);
  else if (typeof v === "string" && /^\d+:\d+(:\d+)?$/.test(v)) { const [a, b, c] = v.split(":").map(Number); s = c == null ? a * 60 + b : a * 3600 + b * 60 + c; }
  else if (!isNaN(Number(v))) s = Number(v);
  else return "a while";
  return s >= 3600 ? `${Math.round(s / 360) / 10} h` : s >= 60 ? `${Math.round(s / 60)} min` : `${s} s`;
}
const AU_DAYS = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };
function auCond(hass, c) {
  if (!c || typeof c !== "object") return "";
  const t = c.condition, who = auNames(hass, c) || "something";
  if (c.alias) return c.alias;
  if (t === "state") { const v = auList(c.state)[0]; return v === "not_home" ? `${who} is away` : v === "home" ? `${who} is home` : `${who} is ${auHuman(v).toLowerCase()}`; }
  if (t === "numeric_state") return `${who} is ${c.above != null ? `above ${c.above}` : `below ${c.below}`}`;
  if (t === "sun") return c.after === "sunset" && c.before === "sunrise" ? "It's dark outside" : c.after === "sunrise" && c.before === "sunset" ? "It's light outside"
    : c.after ? `It's after ${c.after}` : `It's before ${c.before}`;
  if (t === "time") {
    const days = auList(c.weekday);
    if (days.length) { const wk = ["mon", "tue", "wed", "thu", "fri"]; return days.length === 5 && wk.every((d) => days.includes(d)) ? "It's a weekday"
      : days.length === 2 && days.includes("sat") && days.includes("sun") ? "It's the weekend" : `It's ${days.map((d) => AU_DAYS[d] || d).join(" or ")}`; }
    return c.after && c.before ? `It's between ${auTime(c.after)} and ${auTime(c.before)}` : c.after ? `It's after ${auTime(c.after)}` : `It's before ${auTime(c.before)}`;
  }
  if (t === "zone") return `${who} is in ${auNames(hass, { entity_id: c.zone })}`;
  if (t === "trigger") return "It was started a certain way";
  if (t === "template") return "A custom check passes";
  if (t === "and" || t === "or") { const xs = auList(c.conditions).map((x) => auCond(hass, x)).filter(Boolean); return xs.join(t === "and" ? ", and " : ", or "); }
  if (t === "not") return `Not: ${auList(c.conditions).map((x) => auCond(hass, x)).join(", ")}`;
  return auHuman(t);
}
// Each step of its actions, as a row: what it does, a quiet line when it only sometimes happens, and the device it touches
const auLow = (s) => String(s).replace(/^(It's|It was|A |Not:)/, (x) => x.charAt(0).toLowerCase() + x.slice(1));
function auRows(hass, acts, only) {
  const rows = [];
  for (const a of auList(acts)) {
    if (!a || a.enabled === false) continue;
    if (a.delay != null) { const prev = rows[rows.length - 1]; if (prev) prev.sub = [prev.sub, `Then waits ${auDur(a.delay)}`].filter(Boolean).join(" · "); continue; }
    if (a.if) { const when = auList(a.if).map((c) => auCond(hass, c)).join(", "); rows.push(...auRows(hass, a.then, `Only if ${auLow(when)}`)); continue; }
    if (a.choose) { auList(a.choose).forEach((o) => rows.push(...auRows(hass, o.sequence, `Only if ${auLow(auList(o.conditions).map((c) => auCond(hass, c)).join(", "))}`))); continue; }
    if (a.sequence || a.parallel) { rows.push(...auRows(hass, a.sequence || a.parallel, only)); continue; }
    if (a.stop) continue;
    const ch = auChanges(hass, { actions: [a] });
    rows.push({ text: a.alias || auAction(hass, a), sub: only || "", tile: auTiles(hass, ch, 1) || `<span class="ak-d"><span class="ak-i"><ha-icon icon="mdi:flash"></ha-icon></span></span>` });
  }
  return rows;
}
const AU_RESULT = { finished: ["check-circle", "Finished"], failed_conditions: ["minus-circle-outline", "Stopped: a condition wasn't met"], failed_single: ["minus-circle-outline", "Skipped: it was already running"],
  error: ["alert-circle", "Stopped with an error"], aborted: ["minus-circle-outline", "Stopped early"], cancelled: ["minus-circle-outline", "Cancelled"], running: ["play-circle", "Running now"] };
function openAutoDialog(host, id, areaName) {
  const prev = document.querySelector("hsc-dialog-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-dialog-root"), sh = root.attachShadow({ mode: "open" });
  const h = () => host._h;
  sh.innerHTML = `<style>${MI_CSS}${SS_CSS}${AU_CSS}${AU_CARD_CSS}
    .ss-sheet { --au: var(--hsc-automation-color, #6b5bd2); }
    .ak-host.running .ss-head .ak-g { color: var(--au); background: color-mix(in srgb, var(--au) 20%, transparent); }
    .ak-host.attention .ss-head .ak-g { color: var(--warning-color, #ffa600); background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent); }
    .ad-b { overflow-y:auto; padding:4px 20px 20px; display:grid; gap:22px; border-top:1px solid var(--edge); padding-top:18px; }
    .ad-b h3 { margin:0 0 10px; font-size:13px; font-weight:500; color: var(--sub); }
    .ad-r { display:flex; align-items:center; gap:12px; min-height:36px; } .ad-r + .ad-r { margin-top:10px; }
    .ad-r .ak-d { padding:0; background:none; } .ad-r .ak-i { width:36px; height:36px; border-radius:12px; --mdc-icon-size:20px; } .ad-r .ak-i svg { width:24px; height:24px; }
    .ad-r span.t { display:grid; gap:2px; font-size:15px; line-height:20px; } .ad-r small { font-size:13px; color: var(--sub); }
    .ad-last { padding:14px 16px; border-radius:20px; border:1px solid var(--edge); display:flex; align-items:center; gap:10px; font-size:14px; --mdc-icon-size:20px; }
    .ad-f { display:flex; gap:8px; flex-wrap:wrap; padding:12px 16px 16px; border-top:1px solid var(--edge); }
    .ad-f button { height:44px; padding:0 18px; border-radius:22px; font-size:14px; font-weight:600; display:inline-flex !important; align-items:center; }
    .ad-f .p { background: var(--txt); color: var(--card); } .ad-f .s { background: var(--well); } .ad-f .l { color: var(--primary-color); padding:0 12px; }
  </style>
  <div class="mi in"><div class="ss-sheet" role="dialog" aria-modal="true" aria-labelledby="ad-t" tabindex="-1">
    <header class="ss-head"><span class="ak-g"><ha-icon></ha-icon></span><div style="min-width:0"><h2 id="ad-t"></h2><small></small></div>
      <button class="mi-ib" data-close aria-label="Close" title="Close">${miIcon("close")}</button></header>
    <div class="ad-b"></div><div class="ad-f"></div></div></div>`;
  const $ = (s) => sh.querySelector(s);
  let sig = "";
  function render() {
    const hs = h(), st = hs && hs.states[id]; if (!st) return;
    const cfg = AU_CFG.get(id) || {}, tr = (AU_TRACE.get(id) || {}).last;
    const s2 = JSON.stringify([st.state, st.attributes.current, st.attributes.last_triggered, !!AU_CFG.get(id), tr && tr.run_id]);
    if (s2 === sig) return; sig = s2;
    const status = auStatus(hs, id, AU_CFG.get(id), areaName), trig = auList(cfg.triggers || cfg.trigger).filter((x) => x && x.enabled !== false);
    $(".ss-sheet").className = `ss-sheet ak-host ${status.tone}`;
    $(".ss-head .ak-g ha-icon").setAttribute("icon", "mdi:" + auGlyph(hs, trig[0]));
    $("#ad-t").textContent = status.name;
    $(".ss-head small").textContent = st.state === "off" ? "Turned off" : st.attributes.last_triggered ? `Last ran ${miAgo(st.attributes.last_triggered)}` : "Hasn't run yet";
    const row = (r) => `<div class="ad-r">${r.tile}<span class="t"><span>${esc(r.text)}</span>${r.sub ? `<small>${esc(r.sub)}</small>` : ""}</span></div>`;
    const glyphTile = (t) => `<span class="ak-d"><span class="ak-i"><ha-icon icon="mdi:${auGlyph(hs, t)}"></ha-icon></span></span>`;
    const whens = trig.map((t) => ({ tile: glyphTile(t), text: auTrigger(hs, t) }));
    const conds = auList(cfg.conditions || cfg.condition).filter((c) => c && c.enabled !== false).map((c) => ({ tile: `<span class="ak-d"><span class="ak-i"><ha-icon icon="mdi:filter-outline"></ha-icon></span></span>`, text: auCond(hs, c) }));
    const thens = auRows(hs, cfg.actions || cfg.action);
    const res = tr && (AU_RESULT[tr.state === "running" ? "running" : tr.script_execution] || ["information-outline", auHuman(tr.script_execution)]);
    const col = !res ? "" : res[0] === "check-circle" ? "var(--success-color, #43a047)" : res[0] === "alert-circle" ? "var(--warning-color, #ffa600)" : "var(--sub)";
    $(".ad-b").innerHTML = !AU_CFG.get(id) ? `<div class="au-x">Reading the automation…</div>` : `
      ${whens.length ? `<section><h3>When</h3>${whens.map(row).join("")}</section>` : ""}
      ${conds.length ? `<section><h3>Only if</h3>${conds.map(row).join("")}</section>` : ""}
      ${thens.length ? `<section><h3>Then</h3>${thens.map(row).join("")}</section>` : ""}
      ${cfg.description ? `<section><h3>Notes</h3><div style="font-size:14px;line-height:1.5;color:var(--sub)">${esc(cfg.description)}</div></section>` : ""}
      ${res ? `<section><h3>Last time, ${esc(miAgo(st.attributes.last_triggered || (tr.timestamp || {}).start))}</h3><div class="ad-last"><ha-icon icon="mdi:${res[0]}" style="color:${col}"></ha-icon><span>${esc(res[1])}${tr.error ? `: ${esc(String(tr.error).slice(0, 140))}` : ""}</span></div></section>` : ""}`;
    const admin = hs.user && hs.user.is_admin && st.attributes.id;
    $(".ad-f").innerHTML = `<button class="p" data-run>Run now</button><button class="s" data-tog>${st.state === "off" ? "Turn on" : "Turn off"}</button>${admin ? `<button class="l" data-edit>Edit automation</button>` : ""}`;
    auHydrate(sh, hs);
  }
  const sheet = $(".ss-sheet");
  sheet.addEventListener("click", (e) => {
    const t = e.target.closest("[data-close],[data-run],[data-tog],[data-edit]"); if (!t) return;
    const hs = h();
    if (t.hasAttribute("data-close")) return close();
    if (t.hasAttribute("data-run")) return hs.callService("automation", "trigger", { entity_id: id, skip_condition: false });
    if (t.hasAttribute("data-tog")) return hs.callService("automation", "toggle", { entity_id: id });
    if (t.hasAttribute("data-edit")) { close(true); history.pushState(null, "", `/config/automation/edit/${hs.states[id].attributes.id}`); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
  });
  const timer = setInterval(render, 500);
  let closing = false;
  function close(now) {
    if (closing) return; closing = true; clearInterval(timer); document.removeEventListener("keydown", onKey);
    if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) return root.remove();
    $(".mi").classList.remove("in"); $(".mi").classList.add("out"); setTimeout(() => root.remove(), 180);
  }
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  $(".mi").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  document.body.appendChild(root);
  render(); sheet.focus();
}

class HscAreaAutomations extends HTMLElement {
  // what it lists the automations of: a room (the room page) or a device (the device dialog's Automations tab)
  set area(a) { if (a !== this._area) { this._area = a; this._type = "area"; this._rid = a; this._sig = null; } }
  set device(d) { if (d !== this._rid) { this._type = "device"; this._rid = d; this._area = null; this._sig = null; } }
  get _key() { return this._type + ":" + this._rid; }
  set hass(h) {
    this._h = h;
    if (!this._rid) return;
    const rel = AU_REL.get(this._key);
    if (!rel || (Date.now() - rel.at > 60000 && !rel.loading)) {
      const next = { at: Date.now(), ids: rel ? rel.ids : null, loading: true };
      AU_REL.set(this._key, next);
      h.callWS({ type: "search/related", item_type: this._type, item_id: this._rid })
        .then((r) => { next.ids = (r && r.automation) || []; }).catch(() => { next.ids = next.ids || []; })
        .finally(() => { next.loading = false; this._sig = null; if (this._h) this.hass = this._h; });
    }
    const ids = ((AU_REL.get(this._key) || {}).ids || []).filter((id) => h.states[id]);
    for (const id of ids) if (!AU_CFG.has(id)) {
      AU_CFG.set(id, null);
      h.callWS({ type: "automation/config", entity_id: id }).then((r) => AU_CFG.set(id, (r && r.config) || {})).catch(() => AU_CFG.set(id, {}))
        .finally(() => { this._sig = null; clearTimeout(this._t); this._t = setTimeout(() => this._h && (this.hass = this._h), 50); });
    }
    if (AU_VIEW === "card") for (const id of ids) auTraceFetch(h, id, () => { this._sig = null; clearTimeout(this._t); this._t = setTimeout(() => this._h && (this.hass = this._h), 50); });
    const sig = JSON.stringify([ids.map((id) => [id, h.states[id].state, h.states[id].attributes.last_triggered, h.states[id].attributes.current, !!AU_CFG.get(id),
      ((AU_TRACE.get(id) || {}).last || {}).script_execution]), AU_FOLD, AU_VIEW, !!this._menu, !!(AU_REL.get(this._key) || {}).ids, AU_VIEW === "card" ? Math.floor(Date.now() / 60000) : 0,
      AU_VIEW === "card" ? ids.map((id) => (AU_CFG.get(id) ? auChanges(h, AU_CFG.get(id)).list.map((e) => h.states[e] && h.states[e].state).join() : "")) : 0]);
    if (sig === this._sig) return;
    this._sig = sig;
    this._draw(ids);
  }
  _draw(ids) {
    const h = this._h;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" }).addEventListener("click", (e) => this._click(e));
    const loaded = !!(AU_REL.get(this._key) || {}).ids, embed = this._type === "device";
    this.style.display = loaded && !ids.length && !embed ? "none" : "";
    const sorted = ids.slice().sort((a, b) => Number(h.states[b].state === "on") - Number(h.states[a].state === "on")
      || (h.states[a].attributes.friendly_name || a).localeCompare(h.states[b].attributes.friendly_name || b));
    const info = (id) => {
      const st = h.states[id], cfg = AU_CFG.get(id);
      return { st, cfg, on: st.state === "on", name: st.attributes.friendly_name || id, desc: cfg && cfg.description ? String(cfg.description).trim() : "", used: cfg ? auDevices(h, cfg) : null, last: st.attributes.last_triggered };
    };
    const usedLine = (u) => !u ? "" : !u.length ? "" : u.length <= 2 ? u.map((x) => x.name).join(" and ") : `${u.slice(0, 2).map((x) => x.name).join(", ")} and ${u.length - 2} more`;
    const ran = (t) => (t ? (typeof miAgo === "function" ? miAgo(t) : new Date(t).toLocaleString()) : "never");
    const offTag = `<span class="tag">Off</span>`;
    // tiles: a round icon you can tap to turn it on or off, the name, then the description or what it uses
    const tile = (id) => { const x = info(id);
      return `<div class="ac tile${x.on ? "" : " off"}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(x.name)}">
        <button class="ti" data-sw="${esc(id)}" role="switch" aria-checked="${x.on}" aria-label="${x.on ? "Turn off" : "Turn on"} ${esc(x.name)}" title="${x.on ? "On: tap to turn off" : "Off: tap to turn on"}"><ha-icon icon="mdi:${x.on ? "robot-happy-outline" : "robot-off-outline"}"></ha-icon></button>
        <div class="tt"><b>${esc(x.name)}</b><small>${esc(x.desc || usedLine(x.used) || (x.cfg ? "" : "…"))}</small></div></div>`; };
    // list: rows in one group
    const row = (id) => { const x = info(id);
      return `<div class="ar${x.on ? "" : " off"}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(x.name)}"><div class="tt"><b>${esc(x.name)}${x.on ? "" : offTag}</b>
        ${x.desc ? `<small>${esc(x.desc)}</small>` : ""}${x.used && x.used.length ? `<small class="u"><ha-icon icon="mdi:devices"></ha-icon>${esc(usedLine(x.used))}</small>` : ""}</div><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></div>`; };
    // faces: the devices it uses, drawn and overlapping, over its name and description
    const face = (id) => { const x = info(id), ds = (x.used || []).filter((u) => u.d).slice(0, 4);
      const pics = ds.map((u) => { const e = devEntities(h, u.d)[0], art = e && typeof devArt === "function" ? devArt(h, u.d, e, 26) : ""; return `<span class="fc" title="${esc(u.name)}">${art || `<ha-icon icon="mdi:devices"></ha-icon>`}</span>`; }).join("");
      const more = (x.used || []).length - ds.length;
      return `<div class="ac face${x.on ? "" : " off"}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(x.name)}">
        <div class="fs">${pics || `<span class="fc"><ha-icon icon="mdi:robot-outline"></ha-icon></span>`}${more > 0 ? `<span class="fc n">+${more}</span>` : ""}${x.on ? "" : offTag}</div>
        <div class="tt"><b>${esc(x.name)}</b>${x.desc ? `<small>${esc(x.desc)}</small>` : x.used && x.used.length ? `<small>${esc(usedLine(x.used))}</small>` : ""}</div></div>`; };
    // timeline: most recent run first, the time on the left of a rail
    const step = (id) => { const x = info(id);
      return `<div class="tl${x.on ? "" : " off"}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(x.name)}"><time>${esc(x.last ? ran(x.last) : "Never")}</time><i></i>
        <div class="tt"><b>${esc(x.name)}${x.on ? "" : offTag}</b>${x.used && x.used.length ? `<small>${esc(usedLine(x.used))}</small>` : x.desc ? `<small>${esc(x.desc)}</small>` : ""}</div></div>`; };
    // card: the automation card (F), problems first, then running, then the rest, turned off last
    const areaName = this._areaName();
    const RANK = { attention: 0, running: 1, normal: 2, off: 3 };
    const stat = new Map(ids.map((id) => [id, auStatus(h, id, AU_CFG.get(id), areaName)]));
    const card = (id) => { const x = stat.get(id), cfg = AU_CFG.get(id), trig = cfg ? auList(cfg.triggers || cfg.trigger).filter((t) => t && t.enabled !== false) : [];
      return `<div class="ak ${x.tone}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(`${x.name}: ${x.line}`)}">
        <span class="ak-g"><ha-icon icon="mdi:${auGlyph(h, trig[0])}"></ha-icon>${x.badge ? `<span class="ak-b"><ha-icon icon="mdi:${x.badge}"></ha-icon></span>` : ""}</span>
        <div class="ak-bot"><div class="ak-t"><b>${esc(x.name)}</b><small>${esc(x.line)}</small></div>${cfg ? auTiles(h, auChanges(h, cfg)) : ""}</div></div>`; };
    const byStatus = ids.slice().sort((a, b) => RANK[stat.get(a).tone] - RANK[stat.get(b).tone] || stat.get(a).name.localeCompare(stat.get(b).name));
    const view = AU_VIEW, order = view === "card" ? byStatus : view === "timeline" ? ids.slice().sort((a, b) => String(h.states[b].attributes.last_triggered || "").localeCompare(String(h.states[a].attributes.last_triggered || ""))) : sorted;
    const body = !loaded ? `<div class="au-x">Looking for automations…</div>` : !ids.length ? `<div class="au-x">No automation uses this device yet.</div>` : view === "list" ? `<div class="al">${order.map(row).join("")}</div>`
      : view === "timeline" ? `<div class="atl">${order.map(step).join("")}</div>` : `<div class="au-g ${view}">${order.map(view === "card" ? card : view === "faces" ? face : tile).join("")}</div>`;
    const active = ids.filter((id) => h.states[id].state === "on").length, attn = ids.filter((id) => stat.get(id).tone === "attention").length;
    this.shadowRoot.innerHTML = `<style>${AU_CSS}${AU_CARD_CSS}</style><section class="au${AU_FOLD && !embed ? " folded" : ""}${view === "card" ? " plain" : ""}${embed ? " embed" : ""}">
      <div class="au-hr"><button class="au-h" data-fold aria-expanded="${!AU_FOLD}"><span class="ic"><ha-icon icon="mdi:robot-outline"></ha-icon></span>Automations
        <span class="c">${!loaded ? "" : view === "card" ? (attn ? `${attn} need${attn > 1 ? "" : "s"} attention` : String(ids.length)) : `${ids.length}${active < ids.length ? ` · ${active} on` : ""}`}</span><ha-icon class="ch" icon="mdi:chevron-down"></ha-icon></button>
        ${embed && h.user && h.user.is_admin ? `<button class="au-new" data-new title="Start an automation with this device: pick what it should react to or do"><ha-icon icon="mdi:plus"></ha-icon>New</button>` : ""}
        <button class="au-m" data-menu aria-haspopup="menu" aria-expanded="${!!this._menu}" aria-label="View options" title="View options"><ha-icon icon="mdi:dots-vertical"></ha-icon></button>
        ${this._menu ? `<div class="au-pop" role="menu"><small>Show as · prototype</small>${AU_VIEWS.map(([k, l, d]) => `<button role="menuitemradio" aria-checked="${k === view}" data-view="${k}"><span class="ck">${k === view ? `<ha-icon icon="mdi:check"></ha-icon>` : ""}</span><span><b>${l}</b><small>${d}</small></span></button>`).join("")}</div>` : ""}</div>
      <div class="au-b"><div class="au-w">${body}</div></div></section>`;
    if (view === "faces" && typeof artCss === "function") artCss(this.shadowRoot);
    if (view === "card") auHydrate(this.shadowRoot, h);
  }
  _click(e) {
    const h = this._h, t = e.target;
    if (t.closest("[data-menu]")) { this._menu = !this._menu; this._sig = null; this.hass = h; return; }
    const vb = t.closest("[data-view]");
    if (vb) { AU_VIEW = vb.dataset.view; try { localStorage.setItem("hsc-autos-view2", AU_VIEW); } catch (_) {} this._menu = false; this._sig = null; this.hass = h; return; }
    if (this._menu) { this._menu = false; this._sig = null; this.hass = h; }
    if (t.closest("[data-new]")) {  // the device's own page: Home Assistant's way to start an automation from a device's triggers and actions
      history.pushState(null, "", `/config/devices/device/${this._rid}`); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      this.dispatchEvent(new CustomEvent("hsc-leave", { bubbles: true, composed: true })); return;
    }
    if (t.closest("[data-fold]")) { if (this._type === "device") return; AU_FOLD = !AU_FOLD; try { localStorage.setItem("hsc-autos-folded", AU_FOLD ? "1" : "0"); } catch (_) {} this._sig = null; this.hass = h; return; }
    const sw = t.closest("[data-sw]");
    if (sw) { e.stopPropagation(); return h.callService("automation", "toggle", { entity_id: sw.dataset.sw }); }
    const c = t.closest("[data-id]"); if (!c) return;
    if (AU_VIEW === "card") return openAutoDialog(this, c.dataset.id, this._areaName());
    const st = h.states[c.dataset.id], aid = st && st.attributes.id;
    if (aid && h.user && h.user.is_admin) { history.pushState(null, "", `/config/automation/edit/${aid}`); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
    else this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: c.dataset.id }, bubbles: true, composed: true }));
  }
  _areaName() {
    const h = this._h, d = this._type === "device" && h.devices && h.devices[this._rid], a = this._type === "area" ? this._area : d && d.area_id;
    return (a && h.areas && h.areas[a] && h.areas[a].name) || "";
  }
  connectedCallback() {
    if (this._kd) return;
    this._kd = (e) => { if ((e.key === "Enter" || e.key === " ") && e.composedPath()[0].classList && e.composedPath()[0].dataset && e.composedPath()[0].dataset.id) { e.preventDefault(); e.composedPath()[0].click(); } };
    this.addEventListener("keydown", this._kd);
  }
}
if (!customElements.get("hsc-area-automations")) customElements.define("hsc-area-automations", HscAreaAutomations);
