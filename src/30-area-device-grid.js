class AreaDeviceGrid extends HTMLElement {
  setConfig(config) {
    if (!config || (!config.area && !config.unassigned)) throw new Error("Set area: <area_id> or unassigned: true");
    this._config = config; this._sig = null;
    if (config.navigation_base) HSC_NAV = config.navigation_base;
  }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  set hass(hass) {
    this._hass = hass;
    // the area's automations, at the foot: an element of its own that keeps its state across redraws of the devices
    if (this._config.area && this._config.automations !== false) {
      if (!this._autos) this._autos = document.createElement("hsc-area-automations");
      this._autos.area = this._config.area; this._autos.hass = hass;
    }
    const scope = this._config.area ? "area" : "home";
    hscOnLayout(this, () => (this._config.area ? "area" : "home"), () => { this._sig = null; if (this._hass) this.hass = this._hass; });
    const m = this._model(hass);
    const sig = JSON.stringify([hscLayout(scope), m]);
    if (sig === this._sig) return;
    if (hscHold(this)) return;  // a finger on the page: draw once it lifts
    this._sig = sig;
    this._render(m);
  }
  _model(hass) {
    const area = this._config.area;
    const groups = new Map();
    for (const st of Object.values(hass.states)) {
      const id = st.entity_id, reg = hass.entities[id];
      if (!reg || reg.hidden || reg.entity_category) continue;
      if (this._config.unassigned) {
        if (entityArea(hass, id) || !reg.device_id) continue;
        const dv = hass.devices[reg.device_id];
        if (!dv || dv.entry_type === "service") continue;
      } else if (entityArea(hass, id) !== area) continue;
      const d = domainOf(id);
      if (!DOMAIN_RANK.includes(d)) continue;
      const key = reg.device_id || id;
      (groups.get(key) || groups.set(key, []).get(key)).push(st);
    }
    const tiles = [];
    for (const [key, sts] of groups) {
      sts.sort((a, b) => DOMAIN_RANK.indexOf(domainOf(a.entity_id)) - DOMAIN_RANK.indexOf(domainOf(b.entity_id))
        || Number(a.state === "unavailable") - Number(b.state === "unavailable"));
      hscPickFirst(hass, key, sts);
      const p = sts[0];
      const dev = hass.devices[key];
      const devName = dev ? dev.name_by_user || dev.name : null;
      const pName = hass.formatEntityName ? hass.formatEntityName(p) : p.attributes.friendly_name || p.entity_id;
      const power = sts.find((s) => s !== p && s.attributes.device_class === "power" && num(hass, s.entity_id) !== null);
      let state = hass.formatEntityState ? hass.formatEntityState(p) : p.state;
      if (power) state += ` · ${hass.formatEntityState ? hass.formatEntityState(power) : power.state}`;
      const d = domainOf(p.entity_id);
      const group = (GROUPS.find(([, ds]) => ds.includes(d)) || ["Other"])[0];
      tiles.push({ id: p.entity_id, key, name: devName || pName, state, more: sts.length - 1, group, color: activeColor(p), toggle: TOGGLE.has(d), off: p.state === "unavailable", m: deviceModel(hass, key, p.entity_id) });
    }
    tiles.sort((a, b) => a.name.localeCompare(b.name));
    const by = this._config.area ? hscGroup("area") : "type";
    if (this._config.flat || by === "none") return tiles.length ? [{ g: "", tiles }] : [];
    if (by === "status") {  // what is on, what is off, what only reads, what is out of reach
      const ro = (t) => !HSC_CONTROLLABLE.has(domainOf(t.id));
      return [["On", tiles.filter((t) => !t.off && !ro(t) && t.color)], ["Off", tiles.filter((t) => !t.off && !ro(t) && !t.color)],
        ["Readings", tiles.filter((t) => !t.off && ro(t))], ["Unavailable", tiles.filter((t) => t.off)]].map(([g, l]) => ({ g, tiles: l, plain: true })).filter((x) => x.tiles.length);
    }
    const order = [...GROUPS.map(([g]) => g), "Other"];
    return order.map((g) => ({ g, tiles: tiles.filter((t) => t.group === g) })).filter((x) => x.tiles.length);
  }
  _render(m) {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const hideEmpty = this._config.hide_when_empty;
    this.style.display = hideEmpty && !m.length ? "none" : "";
    const count = m.reduce((a, g) => a + g.tiles.length, 0);
    const list = hscLayout(this._config.area ? "area" : "home") === "list";
    this.shadowRoot.innerHTML = `
      <style>${DEVICE_CSS}${SHORTCUT_CSS}${COLLAPSE_CSS}
        :host { display:block; container-type:inline-size; }
        .title { display:flex; align-items:baseline; gap:8px; margin:0 4px 10px; font-size:16px; color: var(--primary-text-color); }
        .title .c { font-size:14px; color: var(--secondary-text-color); }
        .hint { margin:-6px 4px 12px; font-size:14px; color: var(--secondary-text-color); }
        h2 { font-size:20px; font-weight:700; line-height:26px; margin:20px 4px 10px; color: var(--primary-text-color); }
        .group:first-child h2 { margin-top:4px; }
        /* a heading that opens the kind page: that kind of device in every area */
        h2 .kl { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:4px; margin-inline:-8px; padding:2px 4px 2px 8px; border-radius:10px;
                 --mdc-icon-size:20px; }
        h2 .kl ha-icon { color: var(--secondary-text-color); }
        h2 .kl:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
        h2 .kl:focus-visible { outline:2px solid var(--primary-color); }
        /* half-column tracks: a card spans two, a wide one four, a narrow one one */
        .grid { display:grid; gap:12px; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-flow: row dense; }
        .grid > * { grid-column: span 2; } .grid > .dcard2.wide { grid-column: span 4; } .grid > .dcard2.narrow { grid-column: span 1; } .grid > .dcard2.tall { grid-row: span 2; }
        @container (min-width: 600px) { .grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
        @container (min-width: 860px) { .grid { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
        @container (min-width: 1150px) { .grid { grid-template-columns: repeat(10, minmax(0, 1fr)); } }
        .tile { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; padding:10px; min-height:56px; min-width:0;
                border-radius: var(--ha-card-border-radius, 12px); background: var(--ha-card-background, var(--card-background-color, #fff));
                border: 1px solid var(--divider-color, #e0e0e0); }
        .tile:hover, .tile:focus-visible { background: rgba(var(--rgb-primary-text-color, 0,0,0), .04); }
        .tile.off { opacity:.55; }
        .ic { width:36px; height:36px; border-radius:18px; flex:none; display:flex; align-items:center; justify-content:center; position:relative;
              color: var(--state-inactive-color, #8a8a8a); --mdc-icon-size:22px; overflow:hidden; }
        .ic::before { content:""; position:absolute; inset:0; background: currentColor; opacity:.18; }
        .ic.tg { cursor:pointer; }
        .t { flex:1; min-width:0; }
        .n { font-size:14px; font-weight:500; line-height:20px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .s { font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .empty { color: var(--secondary-text-color); padding:8px 4px; }
      </style>
      ${this._config.title && !this._config.collapsible ? `<div class="title">${esc(this._config.title)}<span class="c">${count || ""}</span></div>` : ""}
      ${this._config.hint && !this._config.collapsible ? `<div class="hint">${esc(this._config.hint)}</div>` : ""}
      ${m.length ? "" : `<div class="empty">No devices in this area yet.</div>`}`;
    if (this._config.collapsible) this.shadowRoot.appendChild(collapsibleHeader(this, this._config.title || "Devices", count, this._config.hint, this._config.title || "devices"));
    for (const grp of m) {
      const g = document.createElement("div"); g.className = "group";
      const kp = this._config.kind_path && !this._config.unassigned && !grp.plain;  // a type heading opens that type's page
      g.innerHTML = `${grp.g ? `<h2>${kp ? `<button class="kl">${esc(grp.g)}<ha-icon icon="mdi:chevron-right"></ha-icon></button>` : esc(grp.g)}</h2>` : ""}<div class="${this._config.tiles ? "grid" : "dgrid"}${list ? " list" : ""}"></div>`;
      if (kp && grp.g) g.querySelector(".kl").addEventListener("click", () => hscNavigate(`${this._config.kind_path}?kind=${encodeURIComponent(grp.g)}&from=${encodeURIComponent(this._config.area)}`));
      const grid = g.querySelector(".grid, .dgrid");
      if (!this._config.tiles) { for (const t of grp.tiles) if (t.m) grid.appendChild(buildDeviceCard(this, t.m, { showArea: !!this._config.unassigned, list })); this.shadowRoot.appendChild(g); continue; }
      for (const t of grp.tiles) {
        const b = document.createElement("button");
        b.className = "tile" + (t.off ? " off" : "");
        b.innerHTML = `<div class="ic${t.toggle ? " tg" : ""}"></div><div class="t"><div class="n"></div><div class="s"></div></div>`;
        const ic = b.querySelector(".ic");
        if (t.color) ic.style.color = t.color;
        const si = document.createElement("ha-state-icon");
        si.hass = this._hass; si.stateObj = this._hass.states[t.id];
        ic.appendChild(si);
        b.querySelector(".n").textContent = t.name;
        b.querySelector(".s").textContent = t.state + (t.more ? ` · ${t.more} more` : "");
        b.addEventListener("click", () => openMoreInfo(this, t.id));
        if (t.toggle) ic.addEventListener("click", (e) => { e.stopPropagation(); this._hass.callService(domainOf(t.id), "toggle", { entity_id: t.id }); });
        grid.appendChild(b);
      }
      this.shadowRoot.appendChild(g);
    }
    if (this._autos) this.shadowRoot.appendChild(this._autos);
  }
}
