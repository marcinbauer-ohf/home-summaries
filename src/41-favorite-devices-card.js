class FavoriteDevicesCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._fav = null; this._sug = null; this._sig = null; }
  getCardSize() { return 4; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  connectedCallback() { this._timer = setInterval(() => this._load(), 10 * 60000); }
  disconnectedCallback() { clearInterval(this._timer); }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._load(); else this._update();
  }
  async _load() {
    const hass = this._hass, c = this._config;
    let fav = Array.isArray(c.entities) ? c.entities : null;
    if (!fav) {
      try {
        const r = await hass.callWS({ type: "frontend/get_system_data", key: "home" });
        const v = (r && (r.value || r)) || {};
        fav = v.favorite_entities || v.favorites || [];
      } catch (e) { fav = []; }
    }
    let sug = [];
    if (c.show_suggested !== false) {
      try {
        const r = await hass.callWS({ type: "usage_prediction/common_control" });
        sug = (r && (r.entities || r.entity_ids)) || [];
      } catch (e) { sug = []; }
    }
    this._fav = fav; this._sug = sug;
    this._update();
  }
  _tile(id, kind) {
    const hass = this._hass, st = hass.states[id];
    if (!st) return null;
    const reg = hass.entities[id] || {};
    const dev = reg.device_id ? hass.devices[reg.device_id] : null;
    const devName = dev ? dev.name_by_user || dev.name : null;
    const full = st.attributes.friendly_name || id;
    let short = devName && full.startsWith(devName) ? full.slice(devName.length).trim() : "";
    const siblings = reg.device_id ? Object.values(hass.entities).filter((e) => e.device_id === reg.device_id && !e.hidden && !e.entity_category && hass.states[e.entity_id]).length : 1;
    let state = hass.formatEntityState ? hass.formatEntityState(st) : st.state;
    if (short) state = `${short} · ${state}`;
    const a = entityArea(hass, id);
    return { id, key: reg.device_id || id, name: devName || full, state, more: Math.max(0, siblings - 1), area: a && hass.areas[a] ? hass.areas[a].name : "",
             color: activeColor(st), toggle: TOGGLE.has(domainOf(id)), off: st.state === "unavailable", kind, m: deviceModel(hass, reg.device_id || id, (reg.device_id && hscMain(hass, reg.device_id)) || id) };
  }
  _update() {
    if (!this._hass || this._fav === null) return;
    const seen = new Set(), tiles = [];
    for (const id of this._fav) { const t = this._tile(id, "fav"); if (t && !seen.has(t.key)) { seen.add(t.key); tiles.push(t); } }
    const max = this._config.suggested_count || 6;
    let n = 0;
    for (const id of this._sug || []) {
      if (n >= max) break;
      const t = this._tile(id, "sug"); if (t && !seen.has(t.key)) { seen.add(t.key); tiles.push(t); n++; }
    }
    hscOnLayout(this, () => "home", () => { this._sig = null; if (this._hass) this.hass = this._hass; });
    const sig = JSON.stringify([hscLayout("home"), tiles]);
    if (sig === this._sig) return;
    this._sig = sig;
    this._render(tiles);
  }
  _render(tiles) {
    const list = hscLayout("home") === "list";
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    // With hide_when_empty, no favorites and no suggestions means no section at all, heading included
    const gone = !tiles.length && !!this._config.hide_when_empty;
    if (gone !== !!this.hidden) {
      this.hidden = gone; this.style.display = gone ? "none" : "";
      this.dispatchEvent(new CustomEvent("card-visibility-changed", { detail: { value: !gone }, bubbles: true, composed: true }));
    }
    const rows2 = this._config.mobile_rows === 2;
    const capM = this._config.limit_mobile || 6, capD = this._config.limit || 12;
    this.shadowRoot.innerHTML = `
      <style>${DEVICE_CSS}${SHORTCUT_CSS}
        :host { display:block; container-type:inline-size; }
        .dcard2 .kind { --mdc-icon-size:14px; color: var(--secondary-text-color); opacity:.7; margin-right:4px; vertical-align:-2px; }
        .tile { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; padding:10px; min-height:56px; min-width:0; position:relative;
                border-radius: var(--ha-card-border-radius, 12px); background: var(--ha-card-background, var(--card-background-color, #fff));
                border: 1px solid var(--divider-color, #e0e0e0); }
        .tile:hover, .tile:focus-visible { background: rgba(var(--rgb-primary-text-color, 0,0,0), .04); }
        .tile.off { opacity:.55; }
        .tile.sug .kind { position:absolute; top:6px; right:8px; --mdc-icon-size:14px; color: var(--secondary-text-color); opacity:.6; }
        .ic { width:36px; height:36px; border-radius:18px; flex:none; display:flex; align-items:center; justify-content:center; position:relative;
              color: var(--state-inactive-color, #8a8a8a); --mdc-icon-size:22px; overflow:hidden; }
        .ic::before { content:""; position:absolute; inset:0; background: currentColor; opacity:.18; }
        .ic.tg { cursor:pointer; }
        .t { flex:1; min-width:0; }
        .n { font-size:14px; font-weight:500; line-height:20px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; padding-right:12px; }
        .s { font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .empty { color: var(--secondary-text-color); padding:4px; font-size:14px; }
        /* Favorites wrap instead of scrolling: 2 per row on phones, capped, with Show all */
        .dgrid.fav { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        @container (min-width: 600px) { .dgrid.fav { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
        @container (min-width: 860px) { .dgrid.fav { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
        @container (min-width: 1150px) { .dgrid.fav { grid-template-columns: repeat(10, minmax(0, 1fr)); } }
        .dgrid.fav:not(.all) > :nth-child(n+${capM + 1}) { display:none; }
        @container (min-width: 600px) { .dgrid.fav:not(.all) > :nth-child(n+${capM + 1}) { display:flex; } .dgrid.fav:not(.all) > :nth-child(n+${capD + 1}) { display:none; } }
        .showall { all:unset; box-sizing:border-box; cursor:pointer; display:none; margin:10px auto 0; padding:8px 16px; border-radius:18px; font-size:14px; font-weight:500;
                   color: var(--primary-color, #009ac7); }
        .showall:hover { background: rgba(var(--rgb-primary-color, 0,154,199), .08); }
        .showall.m { display:block; }
        @container (min-width: 600px) { .showall.m:not(.d) { display:none; } }
        .ftitle { font-size: var(--ha-font-size-l, 20px); font-weight: var(--ha-font-weight-normal, 400); line-height:28px; color: var(--primary-text-color); padding:0 4px 8px; }
      </style>
      ${this._config.title ? `<div class="ftitle">${esc(this._config.title)}</div>` : ""}
      ${tiles.length ? "" : `<div class="empty">Star devices on the Home dashboard to pin them here. Devices you use often will show up on their own.</div>`}
      <div class="dgrid${list ? " list fav" : rows2 ? " rows2" : " fav"}${this._all ? " all" : ""}"></div>`;
    const grid = this.shadowRoot.querySelector(".dgrid");
    let shown = 0;
    for (const t of tiles) {
      if (!t.m) continue;
      const card = buildDeviceCard(this, t.m, { showArea: true, list });
      grid.appendChild(card); shown++;
    }
    if ((list || !rows2) && (shown > capM)) {
      const b = document.createElement("button");
      b.className = "showall" + (shown > capM ? " m" : "") + (shown > capD ? " d" : "");
      b.textContent = this._all ? "Show less" : `Show all ${shown}`;
      b.addEventListener("click", () => { this._all = !this._all; grid.classList.toggle("all", this._all); b.textContent = this._all ? "Show less" : `Show all ${shown}`; });
      this.shadowRoot.appendChild(b);
    }
    return;
    for (const t of tiles) {
      const b = document.createElement("button");
      b.className = `tile ${t.kind}` + (t.off ? " off" : "");
      b.title = t.kind === "sug" ? "Suggested: you use this often" : "Favorite";
      b.innerHTML = `<div class="ic${t.toggle ? " tg" : ""}"></div><div class="t"><div class="n"></div><div class="s"></div></div>${t.kind === "sug" ? `<ha-icon class="kind" icon="mdi:creation"></ha-icon>` : ""}`;
      const ic = b.querySelector(".ic");
      if (t.color) ic.style.color = t.color;
      const si = document.createElement("ha-state-icon");
      si.hass = this._hass; si.stateObj = this._hass.states[t.id];
      ic.appendChild(si);
      b.querySelector(".n").textContent = t.name;
      b.querySelector(".s").textContent = [t.state, t.area].filter(Boolean).join(" · ") + (t.more ? ` · ${t.more} more` : "");
      b.addEventListener("click", () => openMoreInfo(this, t.id));
      if (t.toggle) ic.addEventListener("click", (e) => { e.stopPropagation(); this._hass.callService(domainOf(t.id), "toggle", { entity_id: t.id }); });
      grid.appendChild(b);
    }
  }
}
if (!customElements.get("favorite-devices-card")) customElements.define("favorite-devices-card", d01Patch(FavoriteDevicesCard));
