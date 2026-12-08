// ---------------------------------------------------------------------------
// The automations of an area, at the foot of its devices: everything Home Assistant relates to the area (it targets the
// area, its devices or their entities). A section of its own colour that folds; each automation as a short card: its
// name, its description, the devices it uses, and its switch. Tapping one opens it in the automation editor.

const AU_CFG = new Map();   // entity id -> config, or null while loading
const AU_REL = new Map();   // area id -> { at, ids }
// prototype: four ways to show them, picked from the section's ⋮ (kept per browser)
const AU_VIEWS = [["tiles", "Tiles", "Like the tile card: the icon turns it on or off"], ["list", "List", "One compact list, devices in a line"],
  ["faces", "Device faces", "The devices it uses, drawn, above its name"], ["timeline", "Last run", "In the order they last ran"]];
let AU_VIEW = (() => { try { const v = localStorage.getItem("hsc-autos-view"); return AU_VIEWS.some(([k]) => k === v) ? v : "tiles"; } catch (e) { return "tiles"; } })();
let AU_FOLD = (() => { try { return localStorage.getItem("hsc-autos-folded") === "1"; } catch (e) { return false; } })();

const auList = (xs) => (Array.isArray(xs) ? xs : xs == null ? [] : [xs]);
const auHuman = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
function auNames(hass, t) {
  const ent = (id) => (hass.states[id] && hass.states[id].attributes.friendly_name) || id;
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

class HscAreaAutomations extends HTMLElement {
  set area(a) { if (a !== this._area) { this._area = a; this._sig = null; } }
  set hass(h) {
    this._h = h;
    if (!this._area) return;
    const rel = AU_REL.get(this._area);
    if (!rel || (Date.now() - rel.at > 60000 && !rel.loading)) {
      const next = { at: Date.now(), ids: rel ? rel.ids : null, loading: true };
      AU_REL.set(this._area, next);
      h.callWS({ type: "search/related", item_type: "area", item_id: this._area })
        .then((r) => { next.ids = (r && r.automation) || []; }).catch(() => { next.ids = next.ids || []; })
        .finally(() => { next.loading = false; this._sig = null; if (this._h) this.hass = this._h; });
    }
    const ids = ((AU_REL.get(this._area) || {}).ids || []).filter((id) => h.states[id]);
    for (const id of ids) if (!AU_CFG.has(id)) {
      AU_CFG.set(id, null);
      h.callWS({ type: "automation/config", entity_id: id }).then((r) => AU_CFG.set(id, (r && r.config) || {})).catch(() => AU_CFG.set(id, {}))
        .finally(() => { this._sig = null; clearTimeout(this._t); this._t = setTimeout(() => this._h && (this.hass = this._h), 50); });
    }
    const sig = JSON.stringify([ids.map((id) => [id, h.states[id].state, h.states[id].attributes.last_triggered, !!AU_CFG.get(id)]), AU_FOLD, AU_VIEW, !!this._menu, !!(AU_REL.get(this._area) || {}).ids]);
    if (sig === this._sig) return;
    this._sig = sig;
    this._draw(ids);
  }
  _draw(ids) {
    const h = this._h;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" }).addEventListener("click", (e) => this._click(e));
    const loaded = !!(AU_REL.get(this._area) || {}).ids;
    this.style.display = loaded && !ids.length ? "none" : "";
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
    const view = AU_VIEW, order = view === "timeline" ? ids.slice().sort((a, b) => String(h.states[b].attributes.last_triggered || "").localeCompare(String(h.states[a].attributes.last_triggered || ""))) : sorted;
    const body = !loaded ? `<div class="au-x">Looking for automations…</div>` : view === "list" ? `<div class="al">${order.map(row).join("")}</div>`
      : view === "timeline" ? `<div class="atl">${order.map(step).join("")}</div>` : `<div class="au-g ${view}">${order.map(view === "faces" ? face : tile).join("")}</div>`;
    const active = ids.filter((id) => h.states[id].state === "on").length;
    this.shadowRoot.innerHTML = `<style>${AU_CSS}</style><section class="au${AU_FOLD ? " folded" : ""}">
      <div class="au-hr"><button class="au-h" data-fold aria-expanded="${!AU_FOLD}"><span class="ic"><ha-icon icon="mdi:robot-outline"></ha-icon></span>Automations
        <span class="c">${loaded ? `${ids.length}${active < ids.length ? ` · ${active} on` : ""}` : ""}</span><ha-icon class="ch" icon="mdi:chevron-down"></ha-icon></button>
        <button class="au-m" data-menu aria-haspopup="menu" aria-expanded="${!!this._menu}" aria-label="View options" title="View options"><ha-icon icon="mdi:dots-vertical"></ha-icon></button>
        ${this._menu ? `<div class="au-pop" role="menu"><small>Show as · prototype</small>${AU_VIEWS.map(([k, l, d]) => `<button role="menuitemradio" aria-checked="${k === view}" data-view="${k}"><span class="ck">${k === view ? `<ha-icon icon="mdi:check"></ha-icon>` : ""}</span><span><b>${l}</b><small>${d}</small></span></button>`).join("")}</div>` : ""}</div>
      <div class="au-b"><div class="au-w">${body}</div></div></section>`;
    if (view === "faces" && typeof artCss === "function") artCss(this.shadowRoot);
  }
  _click(e) {
    const h = this._h, t = e.target;
    if (t.closest("[data-menu]")) { this._menu = !this._menu; this._sig = null; this.hass = h; return; }
    const vb = t.closest("[data-view]");
    if (vb) { AU_VIEW = vb.dataset.view; try { localStorage.setItem("hsc-autos-view", AU_VIEW); } catch (_) {} this._menu = false; this._sig = null; this.hass = h; return; }
    if (this._menu) { this._menu = false; this._sig = null; this.hass = h; }
    if (t.closest("[data-fold]")) { AU_FOLD = !AU_FOLD; try { localStorage.setItem("hsc-autos-folded", AU_FOLD ? "1" : "0"); } catch (_) {} this._sig = null; this.hass = h; return; }
    const sw = t.closest("[data-sw]");
    if (sw) { e.stopPropagation(); return h.callService("automation", "toggle", { entity_id: sw.dataset.sw }); }
    const c = t.closest("[data-id]"); if (!c) return;
    const st = h.states[c.dataset.id], aid = st && st.attributes.id;
    if (aid && h.user && h.user.is_admin) { history.pushState(null, "", `/config/automation/edit/${aid}`); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
    else this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: c.dataset.id }, bubbles: true, composed: true }));
  }
  connectedCallback() {
    if (this._kd) return;
    this._kd = (e) => { if ((e.key === "Enter" || e.key === " ") && e.composedPath()[0].classList && e.composedPath()[0].dataset && e.composedPath()[0].dataset.id) { e.preventDefault(); e.composedPath()[0].click(); } };
    this.addEventListener("keydown", this._kd);
  }
}
if (!customElements.get("hsc-area-automations")) customElements.define("hsc-area-automations", HscAreaAutomations);
