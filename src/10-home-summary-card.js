const BASE_CSS = `
  :host { display:block; height:100%; font-family: ${HSC_FONT}; }
  ha-card { height:100%; box-sizing:border-box; border-radius:28px; overflow:hidden; }
  .chip { width:28px; height:40px; flex:none; display:flex; align-items:center; justify-content:center; background:none; --mdc-icon-size:24px; }
  .lab { font-size:14px; font-weight:500; line-height:18px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .val { font-size:16px; line-height:20px; margin-top:4px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .txt2 { display:flex; flex-direction:column; min-width:0; }
${D01_CSS}`;

class HomeSummaryCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._sig = null; if (this._config.navigation_base) HSC_NAV = this._config.navigation_base; }
  static getStubConfig() { return { title: "Home" }; }
  disconnectedCallback() { hscHeader(this, false); }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  set hass(hass) {
    window.__hscHass = hass; hscUpdStart(hass);
    if (this._config.hide_header) hscHeader(this, true);
    this._hass = hass;
    const m = this._model(hass);
    const sig = JSON.stringify(m);
    if (sig === this._sig) return;
    this._sig = sig;
    this._render(m);
  }
  _model(hass) {
    if (this._config.area) return this._areaModel(hass);
    const { home } = tally(hass);
    const c = this._config;
    // Climate: temperature and humidity, as an area card shows them, averaged over the areas' own sensors: 20.1° · 48%
    const avgOf = (key) => { const v = [...new Set(Object.values(hass.areas || {}).map((a) => a[key]).filter(Boolean))].map((id) => num(hass, id)).filter((x) => x !== null);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const climate = climText(avgOf("temperature_entity_id"), avgOf("humidity_entity_id"));
    const sec = [];
    if (home.open) sec.push(`${home.open} open`);
    if (home.unlocked) sec.push(`${home.unlocked} unlocked`);
    const updates = Object.values(hass.states).filter((s) => domainOf(s.entity_id) === "update" && s.state === "on").length;
    const maint = [];
    if (home.problem) maint.push(`${home.problem} problem${home.problem > 1 ? "s" : ""}`);
    if (updates) maint.push(`${updates} update${updates > 1 ? "s" : ""}`);
    let energy = null;
    if (Array.isArray(c.energy_entities) && c.energy_entities.length) {
      const w = c.energy_entities.map((id) => num(hass, id)).filter((v) => v !== null).reduce((a, b) => a + b, 0);
      energy = w >= 1000 ? `${fmt(w / 1000, 2)} kW now` : `${Math.round(w)} W now`;
    }
    const h = new Date().getHours();
    const greet = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    const { homeIds } = tally(hass);
    const tempIds = [...new Set(Object.values(hass.areas || {}).map((a) => a.temperature_entity_id).filter(Boolean))];
    const updIds = Object.values(hass.states).filter((s) => domainOf(s.entity_id) === "update" && s.state === "on").map((s) => s.entity_id);
    const items = [
      { k: "lights", icon: ICON.lights, label: "Lights", value: home.lights ? `${home.lights} on` : "All off", ids: homeIds.lights || [], title: "Lights on" },
      { k: "climate", icon: ICON.climate, label: "Climate", value: climate + (home.heating ? ` · ${home.heating} heating` : ""), ids: [...(homeIds.heating || []), ...(homeIds.cooling || []), ...tempIds], title: "Climate" },
      { k: "security", icon: sec.length ? ICON.securityAlert : ICON.security, label: "Security", value: sec.length ? sec.join(", ") : "All secure", ids: [...(homeIds.open || []), ...(homeIds.unlocked || [])], title: "Security" },
      { k: "media", icon: ICON.media, label: "Media players", value: home.media ? `${home.media} playing` : "Nothing playing", ids: homeIds.media || [], title: "Playing" },
      { k: "maintenance", icon: ICON.maintenance, label: "Maintenance", value: maint.length ? maint.join(", ") : "All good", ids: [...(homeIds.problem || []), ...updIds], title: "Maintenance" },
    ];
    if (energy) items.push({ k: "energy", icon: ICON.energy, label: "Energy", value: energy, ids: c.energy_entities, title: "Energy" });
    return { greet, title: c.title || hass.config.location_name || "Home", items, showHeader: c.show_header !== false, scope: "Whole home", rows2: c.mobile_rows === 2 };
  }
  _areaModel(hass) {
    const c = this._config;
    const area = (hass.areas && hass.areas[c.area]) || {};
    const tl = tally(hass);
    const n = tl.areas[c.area] || {}, ids = tl.areaIds[c.area] || {};
    const tId = c.temperature_entity || area.temperature_entity_id, hId = c.humidity_entity || area.humidity_entity_id;
    const t = num(hass, tId), hu = num(hass, hId);
    const clim = climText(t, hu);
    const sec = [];
    if (n.open) sec.push(`${n.open} open`);
    if (n.unlocked) sec.push(`${n.unlocked} unlocked`);
    const powerIds = Object.values(hass.states).filter((s) => domainOf(s.entity_id) === "sensor" && s.attributes.device_class === "power"
      && s.attributes.unit_of_measurement === "W" && entityArea(hass, s.entity_id) === c.area
      && !(hass.entities[s.entity_id] && (hass.entities[s.entity_id].hidden || hass.entities[s.entity_id].entity_category))).map((s) => s.entity_id);
    const w = powerIds.map((id) => num(hass, id)).filter((v) => v !== null).reduce((a, b) => a + b, 0);
    const floor = area.floor_id && hass.floors && hass.floors[area.floor_id] ? hass.floors[area.floor_id].name : "Area";
    // only what the room has: lights if it has lights, security if it has locks, doors or covers, media if it has players, maintenance when something is wrong
    const here = Object.keys(hass.states).filter((id) => entityArea(hass, id) === c.area && !(hass.entities[id] && (hass.entities[id].hidden || hass.entities[id].entity_category)));
    const has = (d, classes) => here.some((id) => domainOf(id) === d && (!classes || classes.includes(hass.states[id].attributes.device_class)));
    const show = { lights: has("light"), climate: true, security: has("lock") || has("cover") || has("binary_sensor", ["door", "window", "opening", "garage_door", "lock"]),
      media: has("media_player"), maintenance: !!n.problem };
    const items = [
      { k: "lights", icon: ICON.lights, label: "Lights", value: n.lights ? `${n.lights} on` : "All off", ids: ids.lights || [], title: "Lights on" },
      { k: "climate", icon: ICON.climate, label: "Climate", value: clim + (n.heating ? ` · heating` : ""), ids: [...(ids.heating || []), ...(ids.cooling || []), tId, hId].filter(Boolean), title: "Climate" },
      { k: "security", icon: sec.length ? ICON.securityAlert : ICON.security, label: "Security", value: sec.length ? sec.join(", ") : "All secure", ids: [...(ids.open || []), ...(ids.unlocked || [])], title: "Security" },
      { k: "media", icon: ICON.media, label: "Media players", value: n.media ? `${n.media} playing` : "Nothing playing", ids: ids.media || [], title: "Playing" },
      { k: "maintenance", icon: ICON.maintenance, label: "Maintenance", value: n.problem ? `${n.problem} problem${n.problem > 1 ? "s" : ""}` : "All good", ids: ids.problem || [], title: "Maintenance" },
    ];
    const shown = items.filter((i) => show[i.k]);
    if (powerIds.length) shown.push({ k: "energy", icon: ICON.energy, label: "Energy", value: w >= 1000 ? `${fmt(w / 1000, 2)} kW now` : `${Math.round(w)} W now`, ids: powerIds, title: "Power" });
    return { greet: floor, back: c.back !== false, title: c.title || area.name || c.area, items: shown, showHeader: c.show_header !== false, scope: area.name || c.area, rows2: c.mobile_rows === 2 };
  }
  _render(m) {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>${BASE_CSS}
        :host { height:auto; container-type:inline-size; }
        @container (max-width: 599px) {
          ha-card.rows2 { display:grid; grid-auto-flow:column; grid-template-rows:repeat(2, auto); grid-auto-columns: calc((100% - 20px) / 2.25);
                          gap:4px 8px; overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory; scroll-padding-left:12px;
                          scrollbar-width:none; overscroll-behavior-x:contain; padding:10px 0 10px 12px; }
          ha-card.rows2::-webkit-scrollbar { display:none; }
          ha-card.rows2 .item { margin:0; scroll-snap-align:start; }
        }
        ${HSC_GLASS_CSS}
        .hact { display:flex; align-items:center; gap:8px; margin-bottom:0; }
        .hdr { padding: 4px 4px 16px; display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:end; gap:12px; position:relative; }
        /* Edit home (Edit room on a room's page): on the heading's line, scrolling with it */
        /* the same glass as the view button, 44 tall, with its label */
        .emenu { position:absolute; right:4px; top:calc(100% - 8px); z-index:5; display:grid; min-width:250px; padding:6px; border-radius:24px;
                 background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #fff)) 84%, transparent); -webkit-backdrop-filter: blur(30px) saturate(180%); backdrop-filter: blur(30px) saturate(180%);
                 box-shadow: 0 18px 50px rgba(0,0,0,.22), inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color, #000) 8%, transparent); animation: hsc-pop .24s cubic-bezier(.32,.72,0,1); transform-origin: top right; }
        .emenu button { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:12px; height:44px; padding:0 12px; border-radius:16px; font-size:16px; color: var(--primary-text-color); --mdc-icon-size:20px; }
        .emenu button ha-icon { color: var(--secondary-text-color); }
        .emenu button:hover, .emenu button:focus-visible { background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.06); }
        .emenu hr { border:0; height:1px; margin:4px 10px; background: var(--divider-color, rgba(0,0,0,.12)); }
        @keyframes epop { from { opacity:0; transform: scale(.94); } }
        .greet { font-size:16px; color: var(--secondary-text-color); }
        /* the home switcher, left of the greeting and the title: one home for now, more to come */
        .hl { display:flex; align-items:center; gap:12px; min-width:0; } .ht { min-width:0; }
        .hl .hsc-vmenu { left:0; right:auto; transform-origin: top left; }
        .hl .hsc-vmenu .soon { cursor:default; height:auto; min-height:52px; padding-top:6px; padding-bottom:6px; color: var(--primary-text-color); } .hl .hsc-vmenu .soon:hover { background:none; }
        .hl .hsc-vmenu small { display:block; font-size:13px; line-height:16px; color: var(--secondary-text-color); }
        .title { font-size:clamp(28px, 6cqi, 40px); font-weight:700; letter-spacing:-1px; line-height:1.1; color: var(--primary-text-color); }
        /* an area page goes back to its floor */
        .back { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:6px; margin:-6px 0 8px -6px; padding:6px 10px 6px 6px;
                border-radius:999px; font-size:14px; color: var(--secondary-text-color); --mdc-icon-size:20px; }
        .back:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.05); }
        .back:focus-visible { outline:2px solid var(--primary-color); }
        ha-card { height:auto; padding:16px; display:flex; flex-wrap:wrap; gap:4px 24px; }
        .item { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; padding:6px 12px 6px 10px; margin:0 -8px; border-radius:16px; min-width:0; }
        .item:hover, .item:focus-visible { background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.05); }
        .wrap { position:relative; }
        .fade { position:absolute; top:0; right:0; bottom:0; width:56px; pointer-events:none; border-radius:0 28px 28px 0; opacity:0; transition: opacity .2s ease;
                background: linear-gradient(to right, transparent, var(--ha-card-background, var(--card-background-color, #fff)) 85%); }
        .wrap.more .fade { opacity:1; } .wrap.more.end .fade { opacity:0; }
      </style>
      ${m.showHeader ? `<div class="hdr"><div class="hl">${m.back ? "" : this._homeSel(m.title)}<div class="ht">${m.back ? `<button class="back"><ha-icon icon="mdi:arrow-left"></ha-icon>${esc(m.greet)}</button>` : `<div class="greet">${esc(m.greet)}</div>`}<div class="title">${esc(m.title)}</div></div></div><div class="hact">${hscViewMenu(this._config.area ? "area" : "home")}${this._editBtn()}</div></div>` : ""}
      <div class="wrap"><ha-card class="${m.rows2 ? "rows2" : ""}">
        ${m.items.map((i, n) => `
          <button class="item" data-i="${n}">
            <div class="chip" style="color:${COLOR[i.k]}"><ha-icon icon="${i.icon}"></ha-icon></div>
            <div class="txt2"><div class="lab">${esc(i.label)}</div><div class="val">${esc(i.value)}</div></div>
          </button>`).join("")}
      </ha-card><div class="fade"></div></div>`;
    // Fade on the right edge while the two-row strip has more to scroll to
    const wrap = this.shadowRoot.querySelector(".wrap"), sc = wrap.querySelector("ha-card");
    const fit = () => { wrap.classList.toggle("more", sc.scrollWidth > sc.clientWidth + 2); wrap.classList.toggle("end", sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 2); };
    sc.addEventListener("scroll", fit, { passive: true });
    if (this._fro) this._fro.disconnect();
    this._fro = new ResizeObserver(fit); this._fro.observe(sc);
    requestAnimationFrame(fit);
    this._editWire();
    hscLayoutWire(this.shadowRoot);
    hscOnLayout(this, () => (this._config.area ? "area" : "home"), () => { this._sig = null; if (this._hass) this.hass = this._hass; });
    const back = this.shadowRoot.querySelector(".back");
    if (back) back.addEventListener("click", () => {
      const to = this._config.back_path;
      if (!to) return history.back();
      history.pushState(null, "", to); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    });
    this.shadowRoot.querySelectorAll("button.item").forEach((b) => b.addEventListener("click", () => {
      const i = m.items[+b.dataset.i];
      openKindDialog(this, i.k, this._config.area || null, i.ids, b);
    }));
  }
  // Edit home: the home itself (rooms, name and place, people, zones, devices) and this dashboard; on a room's page, the room
  _editItems() {
    const a = this._config.area;
    const dash = !!(hscHuiRoot(this) && [...(hscHuiRoot(this).shadowRoot || document).querySelectorAll(".header ha-icon-button")].some((b) => /edit dashboard/i.test(b.label || b.getAttribute("label") || "")));
    return [dash && ["dash", "mdi:view-dashboard-edit-outline", "Edit this dashboard"], dash && ["-"],
      ...(a ? [["/config/areas/area/" + a, "mdi:texture-box", "Room settings"], ["/config/areas/dashboard", "mdi:floor-plan", "Rooms and floors"]]
        : [["/config/areas/dashboard", "mdi:floor-plan", "Rooms and floors"], ["/config/general", "mdi:home-edit-outline", "Name, location and units"],
           ["/config/person", "mdi:account-multiple-outline", "People"], ["/config/zone", "mdi:map-marker-radius-outline", "Zones"], ["/config/devices/dashboard", "mdi:devices", "Devices"]])].filter(Boolean);
  }
  _editBtn() {
    const h = this._hass;
    if (!h || !h.user || !h.user.is_admin || this._config.edit_button === false) return "";
    const label = this._config.area ? "Edit room" : "Edit home";
    return `<button class="edit hsc-gl" aria-haspopup="menu" aria-expanded="${!!this._editOpen}" aria-label="${label}" title="${label}"><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
      ${this._editOpen ? `<div class="emenu" role="menu">${this._editItems().map(([k, i, l]) => k === "-" ? "<hr>" : `<button role="menuitem" data-edit="${esc(k)}"><ha-icon icon="${i}"></ha-icon>${esc(l)}</button>`).join("")}</div>` : ""}`;
  }
  // Homes: this one, ticked, and a way to add another (not there yet)
  _homeSel(name) {
    return `<div class="hsc-vm"><button class="hsc-gl" data-vm-open aria-haspopup="menu" aria-expanded="false" aria-label="Switch home" title="Switch home"><ha-icon icon="mdi:home-outline"></ha-icon></button>
      <div class="hsc-vmenu" role="menu" hidden><p>Homes</p>
        <button role="menuitemradio" aria-checked="true" data-vm-close><ha-icon class="ck" icon="mdi:check"></ha-icon><span>${esc(name)}</span><ha-icon icon="mdi:home-outline"></ha-icon></button>
        <hr><button role="menuitem" class="soon" aria-disabled="true"><ha-icon class="ck" icon="mdi:check"></ha-icon><span>Add a home<small>Not available yet</small></span><ha-icon icon="mdi:plus"></ha-icon></button></div></div>`;
  }
  _editWire() {
    const b = this.shadowRoot.querySelector(".edit"); if (!b) return;
    const redraw = () => { this._sig = null; if (this._hass) this.hass = this._hass; };
    b.addEventListener("click", (e) => { e.stopPropagation(); this._editOpen = !this._editOpen; redraw(); });
    this.shadowRoot.querySelectorAll("[data-edit]").forEach((x) => x.addEventListener("click", () => {
      this._editOpen = false; redraw();
      const k = x.dataset.edit;
      if (k === "dash") { const r = hscHuiRoot(this), eb = r && [...r.shadowRoot.querySelectorAll(".header ha-icon-button")].find((y) => /edit dashboard/i.test(y.label || y.getAttribute("label") || "")); if (eb) eb.click(); return; }
      history.pushState(null, "", k); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    }));
    if (!this._editOut) { this._editOut = (e) => { if (this._editOpen && !e.composedPath().includes(this)) { this._editOpen = false; redraw(); } }; document.addEventListener("click", this._editOut, true); }
  }
}

// What you would notice standing in a room where nothing is going on:
// is it dark, is anything moving, is it shut, and for how long has it been like that.
function ago(ts) {
  const m = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 60000));
  if (m < 1) return "a moment";
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "a day" : `${d} days`;
}
function roomAtRest(hass, areaId) {
  const lights = [], motion = [], openings = [], all = [];
  for (const st of Object.values(hass.states)) {
    const reg = hass.entities[st.entity_id];
    if (!reg || reg.hidden || reg.entity_category) continue;
    if (entityArea(hass, st.entity_id) !== areaId) continue;
    if (["unavailable", "unknown"].includes(st.state)) continue;
    all.push(st);
    const d = domainOf(st.entity_id), dc = st.attributes.device_class;
    if (d === "light") lights.push(st);
    if (d === "binary_sensor" && ["motion", "occupancy", "presence"].includes(dc)) motion.push(st);
    if ((d === "binary_sensor" && ["door", "window", "garage_door", "opening"].includes(dc))) openings.push(st);
  }
  const latest = (list) => list.reduce((a, s) => (!a || s.last_changed > a ? s.last_changed : a), null);
  if (lights.length) {
    const sub = motion.length ? `No movement for ${ago(latest(motion))}` : `Lights off for ${ago(latest(lights))}`;
    return { big: "Dark", sub };
  }
  if (motion.length) return { big: "Still", sub: `No movement for ${ago(latest(motion))}` };
  if (openings.length) return { big: "Closed", sub: `Shut for ${ago(latest(openings))}` };
  if (all.length) return { big: "Calm", sub: `Nothing changed for ${ago(latest(all))}` };
  return { big: "Empty", sub: "No devices here yet" };
}

// Generated room illustrations for area cards (flat style, 240x96 banner). No external files.
const R = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const C = (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>`;
const P = (d, f, extra = "") => `<path d="${d}" fill="${f}" ${extra}/>`;
const room = (wall, floor, body, floorY = 74) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice">${R(0, 0, 240, 96, wall)}${R(0, floorY, 240, 96 - floorY, floor)}${body}</svg>`;
const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${P("M0 -6 C-10 -16 -12 -28 -4 -34 C-2 -24 2 -16 0 -6Z", "#6e9f6a")}${P("M0 -6 C8 -14 14 -26 8 -32 C4 -24 0 -16 0 -6Z", "#87b780")}${P("M-7 -6 h14 l-2 12 h-10Z", "#c98a5e")}</g>`;
const frame = (x, y, w, h, a, b) => R(x - 2, y - 2, w + 4, h + 4, "#ffffff") + R(x, y, w, h, a) + P(`M${x} ${y + h} L${x + w * 0.4} ${y + h * 0.45} L${x + w * 0.65} ${y + h * 0.75} L${x + w * 0.8} ${y + h * 0.55} L${x + w} ${y + h}Z`, b);
const lamp = (x, y, h, shade) => R(x - 1, y - h, 2, h, "#7a6a5a") + P(`M${x - 9} ${y - h} h18 l-4 -12 h-10Z`, shade) + R(x - 6, y - 2, 12, 3, "#7a6a5a", 1.5);

const ROOM_ART = {
  living_room: room("#efe4d6", "#d9c3a8",
    frame(40, 18, 34, 24, "#a9c6d9", "#7fa58a") + lamp(200, 74, 34, "#f2c46b") +
    R(88, 48, 86, 22, "#7d95a8", 8) + R(84, 40, 94, 16, "#93aabb", 8) + R(84, 52, 14, 18, "#6d8597", 6) + R(164, 52, 14, 18, "#6d8597", 6) +
    R(100, 44, 18, 10, "#e9c98f", 3) + R(144, 44, 16, 10, "#d99a83", 3) + R(92, 70, 4, 6, "#5c4a3c") + R(166, 70, 4, 6, "#5c4a3c") + plant(26, 74, 1.1)),
  kitchen: room("#e7eee9", "#c9b9a5",
    R(20, 14, 200, 22, "#ffffff", 3) + [0, 1, 2, 3, 4].map((i) => R(24 + i * 39, 17, 36, 16, "#dfe6e2", 2) + R(40 + i * 39, 30, 4, 1.5, "#8a9a92")).join("") +
    R(20, 50, 200, 26, "#9db7a6", 3) + R(18, 46, 204, 6, "#f4f1ea", 2) + [0, 1, 2, 3].map((i) => R(30 + i * 48, 60, 14, 2, "#e8efe9", 1)).join("") +
    R(118, 38, 22, 8, "#55606a", 3) + R(122, 34, 14, 5, "#6c7883", 2) + P("M60 46 q6 -14 12 0Z", "#d98b6b") + C(66, 40, 2, "#f2c46b") + plant(196, 46, 0.7)),
  office: room("#e4e8f0", "#b9a894",
    frame(26, 16, 30, 22, "#c8d4e8", "#8fa3c9") + R(70, 50, 120, 5, "#8a6e55", 2) + R(76, 55, 4, 20, "#7a604a") + R(180, 55, 4, 20, "#7a604a") +
    R(108, 22, 48, 28, "#3d4654", 3) + R(111, 25, 42, 22, "#7fb2e0", 1) + R(128, 50, 8, 2, "#3d4654") + R(150, 44, 14, 6, "#e8d5b5", 1) +
    R(196, 40, 22, 30, "#4f5d75", 6) + R(204, 70, 6, 6, "#3a4558") + lamp(84, 50, 16, "#f2c46b") + plant(220, 74, 0.8)),
  bedroom: room("#e9e2ee", "#cbb9a6",
    frame(100, 12, 40, 20, "#d7c6e6", "#a891c4") + R(60, 34, 120, 24, "#8d7aa6", 6) + R(66, 46, 108, 22, "#f3eef7", 6) + R(66, 56, 108, 14, "#b9a7d2", 4) +
    R(74, 40, 28, 12, "#ffffff", 5) + R(138, 40, 28, 12, "#ffffff", 5) + R(30, 52, 22, 22, "#a48b73", 3) + lamp(41, 52, 12, "#f2c46b") +
    R(188, 52, 22, 22, "#a48b73", 3) + C(199, 47, 4, "#87b780")),
  kids_room: room("#e2f0f2", "#d6c7a4",
    [[30, 18], [62, 10], [180, 14], [212, 24], [150, 8]].map(([x, y]) => P(`M${x} ${y - 4} l1.2 3 3.2 0.3 -2.4 2 0.8 3.2 -2.8 -1.8 -2.8 1.8 0.8 -3.2 -2.4 -2 3.2 -0.3Z`, "#f2c46b")).join("") +
    R(40, 36, 70, 8, "#e5866f", 3) + R(40, 58, 70, 8, "#e5866f", 3) + R(36, 30, 5, 44, "#c9705b") + R(110, 30, 5, 44, "#c9705b") + R(44, 31, 62, 6, "#ffffff", 3) + R(44, 53, 62, 6, "#ffffff", 3) +
    R(150, 62, 14, 12, "#6cb4d9", 2) + R(166, 66, 10, 8, "#f2c46b", 2) + R(156, 52, 12, 10, "#87b780", 2) + C(196, 68, 7, "#e5866f") + R(186, 40, 30, 4, "#a48b73") + C(194, 36, 4, "#6cb4d9") + C(206, 36, 4, "#e5866f")),
  bathroom: room("#e3eef3", "#c4d3da",
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => R(i * 20, 44, 19, 30, i % 2 ? "#d6e6ee" : "#dcebf2")).join("") +
    R(36, 50, 100, 22, "#ffffff", 10) + R(30, 48, 112, 6, "#f5f8fa", 3) + R(130, 30, 3, 20, "#9fb3bf") + R(124, 30, 12, 3, "#9fb3bf", 1.5) +
    C(70, 46, 5, "#ffffff") + C(80, 44, 4, "#ffffff") + C(88, 47, 3, "#ffffff") + R(166, 14, 30, 36, "#bcd6e3", 15) + R(168, 16, 26, 32, "#e9f4f9", 13) +
    R(160, 54, 42, 6, "#ffffff", 2) + R(170, 60, 22, 14, "#9fb3bf", 2) + plant(216, 74, 0.7)),
  balcony: room("#cfe5f2", "#b7a58f",
    C(196, 22, 11, "#f6d27a") + P("M0 52 C40 40 70 48 110 42 C150 36 190 46 240 40 V60 H0Z", "#a9cfa2") + P("M0 58 C50 50 100 56 150 50 C190 46 220 52 240 50 V62 H0Z", "#8fbf88") +
    R(0, 60, 240, 4, "#6e6a66") + Array.from({ length: 24 }, (_, i) => R(4 + i * 10, 64, 3, 10, "#6e6a66")).join("") +
    plant(30, 74, 1) + plant(56, 74, 0.8) + R(150, 54, 30, 4, "#c98a5e", 2) + R(154, 58, 3, 16, "#a46e4a") + R(173, 58, 3, 16, "#a46e4a") + R(190, 48, 20, 26, "#e9e1d4", 4)),
  hallway: room("#ece6dc", "#bfa98f",
    R(30, 14, 34, 60, "#c7b199", 2) + C(58, 46, 2, "#7a6a5a") + R(176, 14, 34, 60, "#c7b199", 2) + C(182, 46, 2, "#7a6a5a") +
    R(84, 22, 72, 3, "#7a6a5a") + [96, 116, 136].map((x) => R(x, 25, 2, 6, "#7a6a5a")).join("") +
    P("M92 31 h12 l2 22 h-16Z", "#8fa3b5") + P("M130 31 h12 l2 18 h-16Z", "#d9a37f") + R(92, 64, 56, 10, "#a48b73", 2) + R(70, 80, 100, 8, "#b8735c", 3) + R(76, 82, 88, 4, "#c98a6e", 2)),
  entry: room("#e8e3da", "#b49d84",
    R(90, 10, 60, 64, "#6f8a9c", 3) + R(96, 16, 48, 22, "#9cb3c2", 2) + R(96, 42, 48, 26, "#647e90", 2) + C(140, 48, 2.5, "#f2c46b") +
    R(84, 8, 72, 4, "#ffffff", 1) + R(94, 76, 52, 6, "#7a6a5a", 2) + R(40, 24, 26, 3, "#7a6a5a") + C(46, 30, 3, "#e5866f") + C(58, 30, 3, "#87b780") +
    R(44, 33, 8, 18, "#8fa3b5", 3) + plant(186, 74, 1.1) + R(200, 64, 14, 10, "#c98a5e", 2)),
  mirror: room("#f1e8e6", "#cdb8b0",
    R(82, 8, 76, 52, "#c9a96e", 6) + R(86, 12, 68, 44, "#dfeaf0", 4) + P("M96 50 L118 20 L124 28 L110 50Z", "#ffffff", 'opacity=".6"') +
    [0, 1, 2, 3, 4].map((i) => C(92 + i * 14, 8, 3, "#f6d27a")).join("") + R(70, 60, 100, 6, "#ffffff", 2) + R(74, 66, 92, 10, "#d7bfb6", 2) +
    R(90, 54, 6, 6, "#e5866f", 1) + R(100, 52, 4, 8, "#8fa3b5", 1) + C(146, 56, 4, "#f3eef7") + plant(196, 74, 0.8)),
  server: room("#dfe3e8", "#a9aeb5",
    [44, 104, 164].map((x) => R(x, 10, 40, 64, "#38404b", 3) + [0, 1, 2, 3, 4, 5].map((i) => R(x + 4, 14 + i * 10, 32, 8, "#4a5361", 1) + C(x + 8, 18 + i * 10, 1.4, i % 3 ? "#59d18c" : "#f2c46b") + C(x + 12, 18 + i * 10, 1.4, "#59d18c") + R(x + 18, 17 + i * 10, 14, 2, "#2c333c")).join("")).join("") +
    P("M84 30 C92 30 96 40 104 40", "none", 'stroke="#6cb4d9" stroke-width="2"') + P("M144 50 C152 50 156 34 164 34", "none", 'stroke="#e5866f" stroke-width="2"')),
  basement: room("#dcd6cc", "#9e9384",
    [0, 1, 2, 3, 4, 5].map((i) => R(20 + i * 12, 74 - (i + 1) * 9, 12 + (5 - i) * 0, 9, "#8a7563") + R(20 + i * 12, 74 - (i + 1) * 9, 12, 2, "#a48b73")).join("") +
    R(120, 40, 40, 34, "#f1f1ef", 3) + C(140, 59, 10, "#9fb3bf") + C(140, 59, 7, "#c9dbe4") + R(124, 43, 20, 4, "#d6d6d2", 1) +
    R(176, 52, 26, 22, "#c9a77f", 2) + R(184, 36, 22, 18, "#b8956c", 2) + R(176, 62, 26, 2, "#a48b73") + C(210, 16, 4, "#f6d27a") + R(209, 6, 2, 6, "#7a6a5a")),
};

// Areas without their own drawing borrow the closest one
const ROOM_ART_ALIAS = { terrace: "balcony", garden: "balcony", guest_room: "bedroom", walk_in_closet: "mirror", workshop: "basement", storage: "basement",
  garage: "basement", server_room: "server", home_gym: "office", dining_room: "kitchen", laundry: "bathroom", attic_studio: "living_room", bath: "bathroom" };
const artFor = (a) => ROOM_ART[a] || ROOM_ART[ROOM_ART_ALIAS[a]] || "";
const AREA_ORDER = [
  ["lights", "On", ICON.lights], ["media", "Playing", ICON.media], ["heating", "Heating", ICON.heating],
  ["cooling", "Cooling", ICON.cooling], ["open", "Open", ICON.open], ["unlocked", "Unlocked", ICON.unlocked],
  ["problem", "Problem", ICON.maintenance],
];
