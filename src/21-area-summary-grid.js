const AREA_GRIDS = new Set();
// A grid of area cards: 2 across on a phone, up to 4 on a wide screen
class AreaSummaryGrid extends HTMLElement {
  setConfig(config) {
    if (!config || !Array.isArray(config.areas)) throw new Error("Set areas: [area_id, ...]");
    this._config = config; this._cards = null;
    if (config.navigation_base) HSC_NAV = config.navigation_base;
  }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  set hass(hass) {
    this._hass = hass;
    hscOnLayout(this, () => "home", () => { if (this._hass) this.hass = this._hass; });
    // Home shows rooms (the cards) or devices: under each floor's own heading, every room's name and its device cards
    if (hscGroup("home") === "none") return this._devices(hass);
    if (this._devs) { this._devs = null; this._cards = null; }
    if (!this._cards) this._build();
    // cards or a list, as chosen on the home page
    const list = hscLayout("home") === "list", grid = this.shadowRoot.querySelector(".grid");
    if (grid && grid.classList.contains("list") !== list) {
      grid.classList.toggle("list", list); grid.classList.toggle("rows2", !list && this._config.mobile_rows === 2);
      for (const c of this._cards) c.toggleAttribute("list", list);
    }
    for (const c of this._cards) c.hass = hass;
  }
  _devices(hass) {
    if (!this._devs) {
      this._cards = null;
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      const base = this._config.navigation_base || "";
      this.shadowRoot.innerHTML = `<style>
          :host { display:block; }
          .room + .room { margin-top:20px; }
          .rh { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:8px; margin:0 0 10px 4px; font-size:18px; font-weight:600;
                color: var(--primary-text-color); --mdc-icon-size:20px; border-radius:10px; }
          .rh > ha-icon:first-child { color: var(--secondary-text-color); } .rh > ha-icon:last-child { color: var(--secondary-text-color); --mdc-icon-size:18px; }
          .rh:hover { text-decoration:underline; } .rh:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
        </style>`;
      this._devs = this._config.areas.map((a) => {
        const id = typeof a === "string" ? a : a.area, ar = hass.areas[id];
        const wrap = document.createElement("div"); wrap.className = "room";
        wrap.innerHTML = `<button class="rh"><ha-icon icon="${esc((ar && ar.icon) || "mdi:texture-box")}"></ha-icon><span></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`;
        wrap.querySelector("span").textContent = ar ? ar.name : id;
        wrap.querySelector(".rh").addEventListener("click", () => hscNavigate(base + id));
        const g = document.createElement("area-device-grid");
        g.setConfig({ area: id, flat: true, automations: false, navigation_base: base });
        wrap.appendChild(g); this.shadowRoot.appendChild(wrap);
        return g;
      });
    }
    for (const g of this._devs) g.hass = hass;
  }
  _build() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>${D01_CSS}
        :host { display:block; container-type:inline-size; }
        .grid { display:grid; gap:12px; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items:stretch; }
        @container (min-width: 600px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @container (min-width: 860px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
        .grid.list { grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)) !important; gap:8px 12px; }
        @container (max-width: 599px) {
          .grid.rows2 { grid-template-columns:none; grid-template-rows:repeat(2, auto); grid-auto-flow:column; grid-auto-columns: calc((100% - 8px) / 2.2);
                        overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory; scrollbar-width:none; overscroll-behavior-x:contain; }
          .grid.rows2::-webkit-scrollbar { display:none; }
          .grid.rows2 > * { scroll-snap-align:start; }
        }
        /* Hidden layout switcher: press L (Shift+L backwards) or open the page with ?area_layout=cover. A short note says which design is on. */
        :host { position:relative; }
        .toast { position:absolute; left:50%; top:8px; transform:translate(-50%, -6px); z-index:5; pointer-events:none; opacity:0;
                 padding:8px 16px; border-radius:18px; background: rgba(0,0,0,.78); color:#fff; font: 500 14px ${HSC_FONT};
                 transition: opacity .2s ease, transform .2s ease; }
        .toast.on { opacity:1; transform:translate(-50%, 0); }
      </style>
      <div class="grid${this._config.mobile_rows === 2 ? " rows2" : ""}"></div>`;
    const grid = this.shadowRoot.querySelector(".grid");
    // Live switcher for trying picture layouts. The choice is kept per browser.
    const LAYOUTS = [["none", "No picture"], ["banner", "Banner"], ["cover", "Cover"], ["thumb", "Thumbnail"], ["fade", "Fade"]];
    const KEYS = LAYOUTS.map(([k]) => k);
    const STORE = "hsc-area-layout";
    let pick = null;
    if (this._config.layout_switcher) {
      try { pick = localStorage.getItem(STORE); } catch (e) {}
      const q = new URLSearchParams(location.search).get("area_layout");
      if (KEYS.includes(q)) { pick = q; try { localStorage.setItem(STORE, q); } catch (e) {} }
      if (!KEYS.includes(pick)) pick = null;
    }
    const apply = (choice) => {
      for (const el of this._cards || []) {
        const base = el._baseConfig;
        el.setConfig(choice === "none" ? { ...base, images: false } : { ...base, images: true, layout: choice });
        el._picKey = undefined;
        if (this._hass) el.hass = this._hass;
      }
    };
    // One L key for every area grid on the page (a grid per floor), one note at the bottom of the screen
    if (this._config.layout_switcher) {
      this._layoutNow = pick || (this._config.images ? this._config.layout || "banner" : "none");
      this._applyLayout = apply;
      AREA_GRIDS.add(this);
      if (!AREA_GRIDS.key) {
        AREA_GRIDS.key = (e) => {
          if (e.key.toLowerCase() !== "l" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
          const t = e.composedPath()[0];
          if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
          for (const g of AREA_GRIDS) if (!g.isConnected) AREA_GRIDS.delete(g);
          const grids = [...AREA_GRIDS];
          if (!grids.length) return;
          const next = KEYS[(KEYS.indexOf(grids[0]._layoutNow) + (e.shiftKey ? -1 : 1) + KEYS.length) % KEYS.length];
          try { localStorage.setItem(STORE, next); } catch (err) {}
          for (const g of grids) { g._layoutNow = next; g._applyLayout(next); }
          let note = document.getElementById("hsc-layout-note");
          if (!note) {
            note = document.createElement("div"); note.id = "hsc-layout-note"; note.setAttribute("role", "status");
            note.style.cssText = `position:fixed; left:50%; bottom:88px; transform:translate(-50%, 6px); z-index:9999; pointer-events:none; opacity:0;
              padding:8px 16px; border-radius:18px; background:rgba(0,0,0,.78); color:#fff; font:500 14px ${HSC_FONT}; transition:opacity .2s ease, transform .2s ease;`;
            document.body.appendChild(note);
          }
          note.textContent = `Area cards: ${LAYOUTS[KEYS.indexOf(next)][1]}`;
          note.style.opacity = "1"; note.style.transform = "translate(-50%, 0)";
          clearTimeout(AREA_GRIDS.t); AREA_GRIDS.t = setTimeout(() => { note.style.opacity = "0"; note.style.transform = "translate(-50%, 6px)"; }, 1400);
        };
        window.addEventListener("keydown", AREA_GRIDS.key);
      }
    }
    this._cards = this._config.areas.map((a) => {
      const el = document.createElement("area-summary-card");
      const cfg = typeof a === "string" ? { area: a } : { ...a };
      if (!cfg.navigation_path && this._config.navigation_base) cfg.navigation_path = this._config.navigation_base + cfg.area;
      if (this._config.images && cfg.images === undefined) cfg.images = true;
      if (this._config.layout && cfg.layout === undefined) cfg.layout = this._config.layout;
      el._baseConfig = { ...cfg };
      if (pick) { if (pick === "none") cfg.images = false; else { cfg.images = true; cfg.layout = pick; } }
      el.setConfig(cfg);
      grid.appendChild(el);
      return el;
    });
  }
}

// Devices of an area, one tile per device, grouped by what the device is for
// The main entity of a device is what the device is: a thermostat or a speaker with a status light leads with the thermostat
// or the speaker (a voice assistant's LED rings are lights, but it is a speaker), a lamp with its light
const DOMAIN_RANK = ["climate", "media_player", "light", "cover", "fan", "lock", "vacuum", "humidifier", "water_heater", "switch", "camera", "binary_sensor", "sensor"];
const GROUPS = [
  ["Lights", ["light"]], ["Climate", ["climate", "humidifier", "water_heater", "fan"]], ["Media", ["media_player", "camera"]],
  ["Covers and locks", ["cover", "lock"]], ["Switches and plugs", ["switch", "vacuum"]], ["Sensors", ["binary_sensor", "sensor"]],
];
const TOGGLE = new Set(["light", "switch", "fan", "input_boolean"]);
function activeColor(st) {
  const d = domainOf(st.entity_id), s = st.state, a = st.attributes;
  if (d === "light" && s === "on") return COLOR.lights;
  if (d === "climate") return a.hvac_action === "heating" ? COLOR.heating : a.hvac_action === "cooling" ? COLOR.cooling : null;
  if (d === "media_player" && ["playing", "on", "paused", "idle"].includes(s)) return COLOR.media;
  if (d === "cover" && s === "open") return "var(--state-cover-active-color, #9c27b0)";
  if (d === "lock") return s === "locked" ? "var(--state-lock-locked-color, #43a047)" : COLOR.unlocked;
  if ((d === "switch" || d === "fan") && s === "on") return "var(--state-switch-active-color, #ffc107)";
  if (d === "binary_sensor" && s === "on") return COLOR.security;
  if (d === "vacuum" && s === "cleaning") return "var(--state-vacuum-active-color, #009ac7)";
  return null;
}
