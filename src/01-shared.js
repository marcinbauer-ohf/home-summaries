// Prototype font: Geist, loaded once into the page so every card and dialog here can use it.
const HSC_FONT = "'Geist', var(--ha-font-family-body, Roboto), sans-serif";
if (!document.getElementById("hsc-geist")) {
  const l = document.createElement("link");
  l.id = "hsc-geist"; l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Geist:wght@300..700&display=swap";
  document.head.appendChild(l);
}
// Home summary + area summary cards (prototype, OHF UX exploration)
// home-summary-card: the Home summary bar (category over value)
// area-summary-card: an area with its share of the summaries (state over count)

const ICON = {
  lights: "mdi:lightbulb", climate: "mdi:thermostat", security: "mdi:shield-check",
  securityAlert: "mdi:shield-alert", media: "mdi:speaker", maintenance: "mdi:wrench",
  energy: "mdi:flash", open: "mdi:door-open", unlocked: "mdi:lock-open-variant",
  heating: "mdi:fire", cooling: "mdi:snowflake",
};
const COLOR = {
  lights: "var(--state-light-active-color, #ffc107)",
  climate: "var(--state-climate-heat-color, #ff8100)",
  heating: "var(--state-climate-heat-color, #ff8100)",
  cooling: "var(--state-climate-cool-color, #2b9af9)",
  security: "var(--primary-color, #009ac7)",
  open: "var(--primary-color, #009ac7)",
  unlocked: "var(--state-lock-unlocked-color, #e45e65)",
  media: "var(--state-media_player-active-color, #4da6ff)",
  maintenance: "var(--secondary-text-color, #727272)",
  energy: "var(--state-light-active-color, #ffc107)",
};

const domainOf = (id) => id.split(".", 1)[0];

function entityArea(hass, entityId) {
  const e = hass.entities && hass.entities[entityId];
  if (!e) return null;
  if (e.area_id) return e.area_id;
  if (e.device_id && hass.devices && hass.devices[e.device_id]) return hass.devices[e.device_id].area_id || null;
  return null;
}

// What is going on, per entity. Returns a summary key or null.
function classify(hass, st) {
  const id = st.entity_id;
  const reg = hass.entities && hass.entities[id];
  if (reg && reg.hidden) return null;
  const domain = domainOf(id);
  const cat = reg && reg.entity_category;
  const dc = st.attributes.device_class;
  if (domain === "light") {
    if (cat) return null;
    if (Array.isArray(st.attributes.entity_id)) return null; // light groups would double count
    return st.state === "on" ? "lights" : null;
  }
  if (domain === "media_player") return !cat && st.state === "playing" ? "media" : null;
  if (domain === "climate") {
    const a = st.attributes.hvac_action;
    if (a === "heating" || a === "preheating") return "heating";
    if (a === "cooling") return "cooling";
    return null;
  }
  if (domain === "lock") return ["unlocked", "open", "opening", "unlocking"].includes(st.state) ? "unlocked" : null;
  if (domain === "binary_sensor") {
    if (dc === "problem") return st.state === "on" ? "problem" : null;
    if (cat) return null;
    if (["door", "window", "garage_door", "opening"].includes(dc)) return st.state === "on" ? "open" : null;
  }
  return null;
}

function tally(hass) {
  const home = {}, areas = {}, homeIds = {}, areaIds = {};
  for (const st of Object.values(hass.states)) {
    const k = classify(hass, st);
    if (!k) continue;
    home[k] = (home[k] || 0) + 1;
    (homeIds[k] = homeIds[k] || []).push(st.entity_id);
    const a = entityArea(hass, st.entity_id);
    if (a) {
      areas[a] = areas[a] || {}; areas[a][k] = (areas[a][k] || 0) + 1;
      areaIds[a] = areaIds[a] || {}; (areaIds[a][k] = areaIds[a][k] || []).push(st.entity_id);
    }
  }
  return { home, areas, homeIds, areaIds };
}

// Home Assistant's own more-info dialog for one entity. The summary sheet is in 43-summary-sheet.js.
function openMoreInfo(host, entityId) {
  host.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
}
const num = (hass, id) => {
  const s = id && hass.states[id];
  if (!s) return null;
  const v = parseFloat(s.state);
  return Number.isFinite(v) ? v : null;
};
const fmt = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString(undefined, { maximumFractionDigits: d });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// The main entity a person picked for a device (device settings > Entities). Home Assistant has no place for it, so it is
// kept in their user data on the server ("home-summaries"), and every card puts it first. Cards redraw on "hsc-prefs".
const HSC_PREFS = { main: {}, size: {}, loaded: false, loading: false };  // size: device id -> "narrow" | "normal" | "wide" | "tall" | "big"
function hscPrefsLoad(hass) {
  if (HSC_PREFS.loaded || HSC_PREFS.loading || !hass || !hass.callWS) return;
  HSC_PREFS.loading = true;
  hass.callWS({ type: "frontend/get_user_data", key: "home-summaries" })
    .then((r) => { const v = (r && r.value) || {}; HSC_PREFS.main = v.main || {}; HSC_PREFS.size = v.size || {}; })
    .catch(() => {})
    .finally(() => { HSC_PREFS.loaded = true; window.dispatchEvent(new Event("hsc-prefs")); });
}
function hscPrefsSave(hass) {
  window.dispatchEvent(new Event("hsc-prefs"));
  return hass.callWS({ type: "frontend/set_user_data", key: "home-summaries", value: { main: HSC_PREFS.main, size: HSC_PREFS.size } })
    .catch((err) => console.warn("home-summaries: could not save the main entity", err));
}
// the picked main entity of a device, while it still shows
function hscMain(hass, key) {
  hscPrefsLoad(hass);
  const id = HSC_PREFS.main[key], reg = id && hass.entities[id];
  return id && hass.states[id] && !(reg && reg.hidden) ? id : null;
}
// a device card two columns wide: as the person set it, or on its own for a camera (its picture needs the room)
function hscWide(hass, key, mainId) {
  hscPrefsLoad(hass);
  const v = HSC_PREFS.size[key]; if (v) return v === "wide" || v === "big";  // narrow, normal and tall say no
  if (!hass.devices || !hass.devices[key]) return false;
  return Object.values(hass.entities).some((e) => e.device_id === key && !e.hidden && e.entity_id.startsWith("camera.") && hass.states[e.entity_id] && hass.states[e.entity_id].state !== "unavailable");
}
// The automatic size, from what the card has to show; it never changes with the device's state:
//  wide   a live picture: a camera
//  narrow one read-only feature with two states (a window, a leak, a contact, a vibration) or a wall button
//  normal everything else
const HSC_NARROW_DOMAINS = new Set(["binary_sensor", "event"]);
function hscAutoSize(hass, key) {
  if (hscWide(hass, key)) return "wide";
  if (!hass.devices || !hass.devices[key]) return "normal";
  const ents = Object.values(hass.entities).filter((e) => e.device_id === key && !e.hidden && !e.entity_category && hass.states[e.entity_id]);
  if (ents.length === 1 && HSC_NARROW_DOMAINS.has(ents[0].entity_id.split(".")[0])) return "narrow";
  return "normal";
}
function hscSize(hass, key) {
  hscPrefsLoad(hass);
  const v = HSC_PREFS.size[key];
  return ["narrow", "normal", "wide", "tall", "big"].includes(v) ? v : hscAutoSize(hass, key);
}
// sts sorted by rank: the picked main entity moves to the front
function hscPickFirst(hass, key, sts) {
  const m = hscMain(hass, key); if (!m) return;
  const i = sts.findIndex((s) => s.entity_id === m);
  if (i > 0) sts.unshift(sts.splice(i, 1)[0]);
}

// how long an area card keeps its last summary after the room goes quiet
const AREA_LINGER_MS = 1800;

// temperature and humidity as compactly as they read: 21.4° · 48%
const climText = (t, hu) => [t !== null && t !== undefined ? `${fmt(t)}°` : null, hu !== null && hu !== undefined ? `${Math.round(hu)}%` : null].filter(Boolean).join(" · ") || "No sensors";

// Cards or a list: one choice per kind of page (home, a room, a device type, the device dialog), kept per browser.
// Every grid on such a page follows it, and changes as soon as the toggle is pressed anywhere.
const HSC_LAYOUT_KEY = "hsc-layout:";
function hscLayout(scope) { if (scope !== "dialog") return "grid";  // dashboards are cards; the dialog can be a list
  try { return localStorage.getItem(HSC_LAYOUT_KEY + scope) === "list" ? "list" : "grid"; } catch (e) { return "grid"; } }
function hscSetLayout(scope, v) {
  try { localStorage.setItem(HSC_LAYOUT_KEY + scope, v); } catch (e) {}
  window.dispatchEvent(new CustomEvent("hsc-layout", { detail: { scope, layout: v } }));
}
// the toggle: two icons in one pill, the chosen one raised, like a segmented control
const HSC_LT_CSS = `
  .hsc-lt { display:inline-flex; align-items:center; gap:2px; height:36px; padding:2px; box-sizing:border-box; border-radius:18px;
            background: rgba(var(--rgb-primary-text-color, 0,0,0), .06); flex:none; }
  .hsc-lt button { all:unset; box-sizing:border-box; cursor:pointer; display:grid; place-items:center; width:40px; height:32px; border-radius:16px;
                   color: var(--secondary-text-color); --mdc-icon-size:20px; transition: background-color .15s, color .15s; }
  .hsc-lt button:hover { color: var(--primary-text-color); }
  .hsc-lt button[aria-checked=true] { background: var(--ha-card-background, var(--card-background-color, #fff)); color: var(--primary-text-color); box-shadow: 0 1px 3px rgba(0,0,0,.14); }
  .hsc-lt button:focus-visible { outline:2px solid var(--primary-color, #03a9f4); outline-offset:1px; }
  .hsc-lt.sm { height:32px; } .hsc-lt.sm button { width:36px; height:28px; border-radius:14px; --mdc-icon-size:18px; }`;
function hscLayoutToggle(scope, small) {
  const v = hscLayout(scope);
  return `<div class="hsc-lt${small ? " sm" : ""}" role="radiogroup" aria-label="Show as">${[["grid", "mdi:view-grid-outline", "Cards"], ["list", "mdi:format-list-bulleted", "List"]]
    .map(([k, i, l]) => `<button role="radio" data-lay="${k}" data-scope="${scope}" aria-checked="${v === k}" aria-label="${l}" title="${l}"><ha-icon icon="${i}"></ha-icon></button>`).join("")}</div>`;
}
// clicks on any toggle inside root (delegated, so a re-rendered toggle keeps working)
function hscLayoutWire(root) {
  if (root.__hscLt) return; root.__hscLt = true;
  const closeAll = () => root.querySelectorAll(".hsc-vmenu:not([hidden])").forEach((m) => { m.hidden = true; const o = m.parentNode.querySelector("[data-vm-open]"); if (o) o.setAttribute("aria-expanded", "false"); });
  root.addEventListener("click", (e) => {
    const path = e.composedPath();
    const open = path.find((x) => x.dataset && x.dataset.vmOpen !== undefined);
    if (open) {
      e.stopPropagation();
      const m = open.parentNode.querySelector(".hsc-vmenu"), was = !m.hidden;
      closeAll(); if (was) return;
      m.hidden = false; open.setAttribute("aria-expanded", "true");
      const off = (ev) => { if (!ev.composedPath().includes(m) && !ev.composedPath().includes(open)) { closeAll(); window.removeEventListener("click", off, true); } };
      setTimeout(() => window.addEventListener("click", off, true));
      return;
    }
    const tg = path.find((x) => x.dataset && x.dataset.vmToggle !== undefined);
    if (tg) { e.stopPropagation(); const sc = tg.dataset.scope; hscSetGroup(sc, hscGroup(sc) === "none" ? "group" : "none"); return; }
    if (path.find((x) => x.dataset && x.dataset.vmClose !== undefined)) { e.stopPropagation(); closeAll(); return; }
    if (path.find((x) => x.getAttribute && x.getAttribute("aria-disabled") === "true" && x.closest && x.closest(".hsc-vmenu"))) { e.stopPropagation(); return; }
    const g = path.find((x) => x.dataset && x.dataset.vmG);
    if (g) { e.stopPropagation(); closeAll(); if (g.getAttribute("aria-checked") !== "true") hscSetGroup(g.dataset.scope, g.dataset.vmG); return; }
    const b = path.find((x) => x.dataset && x.dataset.lay); if (!b) return;
    e.stopPropagation(); closeAll();
    if (b.getAttribute("aria-checked") !== "true") hscSetLayout(b.dataset.scope, b.dataset.lay);
  });
}
// a component re-renders when its page's choice changes
function hscOnLayout(el, scope, fn) {
  if (el.__hscLo) window.removeEventListener("hsc-layout", el.__hscLo);
  el.__hscLo = (e) => { if (e.detail.scope === scope()) fn(); };
  window.addEventListener("hsc-layout", el.__hscLo);
}

// How a dashboard page is grouped: rooms by floor on Home; a room's devices by type; a type's devices by room. Or by
// whether they are on, or not at all. One choice per kind of page, kept per browser, like cards or a list.
// a room by type and a type by room, or not grouped; on Home "none" means devices instead of the room cards
const HSC_GROUP_OPTS = [["group", "Group", "mdi:format-list-group"], ["none", "No group", "mdi:view-grid-outline"]];
const HSC_GROUPS = { home: HSC_GROUP_OPTS, area: HSC_GROUP_OPTS, kind: HSC_GROUP_OPTS };
function hscGroup(scope) {
  const all = (HSC_GROUPS[scope] || []).map(([k]) => k);
  try { const v = localStorage.getItem("hsc-group:" + scope); if (all.includes(v)) return v; } catch (e) {}
  return all[0];
}
function hscSetGroup(scope, v) {
  try { localStorage.setItem("hsc-group:" + scope, v); } catch (e) {}
  window.dispatchEvent(new CustomEvent("hsc-layout", { detail: { scope, group: v } }));
}
// iOS-style glass: a round button (or a pill with a label) on the page, 44 tall, and its menu
const HSC_GLASS_CSS = `
  .hsc-gl { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:8px; height:44px; min-width:44px; border-radius:22px;
            color: var(--primary-text-color); --mdc-icon-size:22px; white-space:nowrap; -webkit-tap-highlight-color:transparent;
            background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #fff)) 72%, transparent);
            -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%);
            box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color, #000) 9%, transparent), inset 0 1px 0 rgba(255,255,255,.3), 0 4px 14px rgba(0,0,0,.08);
            transition: transform .25s cubic-bezier(.32,.72,0,1), background-color .15s; }
  .hsc-gl:hover, .hsc-gl[aria-expanded=true] { background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #fff)) 92%, transparent); }
  .hsc-gl:active { transform: scale(.94); }
  .hsc-gl:focus-visible { outline:2px solid var(--primary-color, #03a9f4); outline-offset:2px; }
  .hsc-gl.txt { padding:0 18px 0 14px; font-size:16px; font-weight:600; letter-spacing:-.1px; }
  .hsc-vm { position:relative; flex:none; display:inline-flex; }
  .hsc-vmenu { position:absolute; right:0; top:calc(100% + 8px); z-index:20; min-width:240px; padding:6px; border-radius:24px; box-sizing:border-box; display:grid;
               background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #fff)) 84%, transparent);
               -webkit-backdrop-filter: blur(30px) saturate(180%); backdrop-filter: blur(30px) saturate(180%);
               box-shadow: 0 18px 50px rgba(0,0,0,.22), inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color, #000) 8%, transparent);
               transform-origin: top right; animation: hsc-pop .24s cubic-bezier(.32,.72,0,1); }
  .hsc-vmenu[hidden] { display:none; }
  @keyframes hsc-pop { from { opacity:0; transform: scale(.9); } }
  .hsc-vmenu p { margin:8px 12px 4px; font-size:13px; font-weight:500; color: var(--secondary-text-color); }
  .hsc-vmenu hr { border:0; height:1px; margin:6px 8px; background: color-mix(in srgb, var(--primary-text-color, #000) 10%, transparent); }
  .hsc-vmenu button { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; height:44px; padding:0 14px 0 10px; border-radius:16px;
                      font-size:16px; color: var(--primary-text-color); --mdc-icon-size:20px; }
  .hsc-vmenu button:hover, .hsc-vmenu button:focus-visible { background: color-mix(in srgb, var(--primary-text-color, #000) 7%, transparent); outline:none; }
  .hsc-vmenu .ck { width:20px; flex:none; visibility:hidden; --mdc-icon-size:18px; }
  .hsc-vmenu [aria-checked=true] .ck { visibility:visible; }
  .hsc-vmenu button > span { flex:1; }
  .hsc-vmenu button > ha-icon:last-child { color: var(--secondary-text-color); }
  @media (prefers-reduced-motion: reduce) { .hsc-vmenu { animation:none; } .hsc-gl { transition:none; } }`;
// the group button: one tap groups the page (Home by floor, a room by type, a type by room), the next shows it all in one grid
function hscViewMenu(scope) {
  const on = hscGroup(scope) !== "none";
  // Home: rooms (the room cards) or devices (every room's devices, under the floors)
  if (scope === "home") return `<button class="hsc-gl" data-vm-toggle data-scope="home" aria-pressed="${!on}" aria-label="Show devices" title="${on ? "Rooms: show every room's devices" : "Devices: show the rooms"}"><ha-icon icon="${on ? "mdi:texture-box" : "mdi:devices"}"></ha-icon></button>`;
  return `<button class="hsc-gl" data-vm-toggle data-scope="${scope}" aria-pressed="${on}" aria-label="Group" title="${on ? "Grouped: show everything together" : "Not grouped: group"}"><ha-icon icon="${on ? "mdi:format-list-group" : "mdi:view-grid-outline"}"></ha-icon></button>`;
}
