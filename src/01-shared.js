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

// A small list dialog: the entities behind a summary. One entity skips straight to its more-info.
function openMoreInfo(host, entityId) {
  host.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
}
function openSummaryDialog(host, hass, title, subtitle, ids, color, icon) {
  ids = (ids || []).filter((id) => hass.states[id]);
  if (ids.length === 1) { openMoreInfo(host, ids[0]); return; }
  const prev = document.querySelector("hsc-dialog-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-dialog-root");
  const sh = root.attachShadow({ mode: "open" });
  const areaName = (id) => { const a = entityArea(hass, id); return a && hass.areas && hass.areas[a] ? hass.areas[a].name : ""; };
  const stateText = (st) => (hass.formatEntityState ? hass.formatEntityState(st) : st.state);
  const nameOf = (st) => (hass.formatEntityName ? hass.formatEntityName(st) : st.attributes.friendly_name || st.entity_id);
  sh.innerHTML = `
    <style>
      .scrim { position:fixed; inset:0; z-index:9999; background: rgba(0,0,0,.32); display:flex; align-items:center; justify-content:center;
               font-family: ${HSC_FONT}; animation: fade .15s ease; }
      .dlg { width:min(440px, 92vw); max-height:72vh; display:flex; flex-direction:column; border-radius:24px; overflow:hidden;
             background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-shadow: 0 12px 40px rgba(0,0,0,.25);
             animation: pop .2s ease; }
      .hd { display:flex; align-items:center; gap:12px; padding:16px 12px 12px 20px; }
      .hchip { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center;
               background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); --mdc-icon-size:24px; flex:none; }
      .ht { flex:1; min-width:0; }
      .t { font-size:20px; font-weight:700; line-height:26px; }
      .s { font-size:14px; color: var(--secondary-text-color, #727272); }
      button.x { all:unset; cursor:pointer; width:40px; height:40px; border-radius:20px; display:flex; align-items:center; justify-content:center;
                 color: var(--secondary-text-color, #727272); --mdc-icon-size:22px; }
      button.x:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .06); }
      .list { overflow:auto; padding:0 8px 12px; }
      .row { all:unset; box-sizing:border-box; width:100%; cursor:pointer; display:flex; align-items:center; gap:12px; padding:8px 12px; border-radius:12px; }
      .row:hover, .row:focus-visible { background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
      .ric { width:40px; height:40px; border-radius:20px; flex:none; display:flex; align-items:center; justify-content:center;
             background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); --mdc-icon-size:22px; }
      .rt { flex:1; min-width:0; }
      .rn { font-size:14px; font-weight:500; line-height:20px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .ra { font-size:12px; color: var(--secondary-text-color, #727272); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .rs { font-size:14px; color: var(--secondary-text-color, #727272); white-space:nowrap; }
      .empty { padding:8px 20px 20px; color: var(--secondary-text-color, #727272); font-size:14px; }
      @keyframes fade { from { opacity:0 } } @keyframes pop { from { opacity:0; transform: scale(.96) } }
      @media (max-width: 600px) { .scrim { align-items:flex-end; } .dlg { width:100vw; border-radius:24px 24px 0 0; } }
    </style>
    <div class="scrim">
      <div class="dlg" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="hd">
          <div class="hchip" style="color:${color}"><ha-icon icon="${icon}"></ha-icon></div>
          <div class="ht"><div class="t">${esc(title)}</div>${subtitle ? `<div class="s">${esc(subtitle)}</div>` : ""}</div>
          <button class="x" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>
        </div>
        <div class="list">${ids.length ? "" : `<div class="empty">Nothing here right now.</div>`}</div>
      </div>
    </div>`;
  const list = sh.querySelector(".list");
  for (const id of ids) {
    const st = hass.states[id];
    const b = document.createElement("button");
    b.className = "row";
    b.innerHTML = `<div class="ric"></div><div class="rt"><div class="rn"></div><div class="ra"></div></div><div class="rs"></div>`;
    const ic = document.createElement("ha-state-icon");
    ic.hass = hass; ic.stateObj = st; ic.style.color = color;
    b.querySelector(".ric").appendChild(ic);
    b.querySelector(".rn").textContent = nameOf(st);
    b.querySelector(".ra").textContent = areaName(id);
    b.querySelector(".rs").textContent = stateText(st);
    b.addEventListener("click", () => { close(); openMoreInfo(host, id); });
    list.appendChild(b);
  }
  const close = () => { root.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  sh.querySelector(".scrim").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  sh.querySelector("button.x").addEventListener("click", close);
  document.body.appendChild(root);
  const first = sh.querySelector(".row, button.x"); if (first) first.focus();
}

const num = (hass, id) => {
  const s = id && hass.states[id];
  if (!s) return null;
  const v = parseFloat(s.state);
  return Number.isFinite(v) ? v : null;
};
const fmt = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString(undefined, { maximumFractionDigits: d });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
