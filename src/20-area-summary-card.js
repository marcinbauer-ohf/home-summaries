class AreaSummaryCard extends HTMLElement {
  setConfig(config) {
    if (!config || !config.area) throw new Error("Set area: <area_id>");
    this._config = config; this._sig = null;
  }
  static getStubConfig(hass) { return { area: Object.keys((hass && hass.areas) || {})[0] || "" }; }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 6, rows: "auto", min_columns: 4 }; }
  set hass(hass) {
    this._hass = hass;
    const m = this._model(hass);
    const sig = JSON.stringify(m);
    if (sig === this._sig) return;
    this._sig = sig;
    this._render(m);
  }
  _model(hass) {
    const c = this._config;
    const area = (hass.areas && hass.areas[c.area]) || {};
    const t = num(hass, c.temperature_entity || area.temperature_entity_id);
    const hu = num(hass, c.humidity_entity || area.humidity_entity_id);
    const tl = tally(hass);
    const counts = tl.areas[c.area] || {};
    const idsOf = tl.areaIds[c.area] || {};
    let sums = AREA_ORDER.filter(([k]) => counts[k]).map(([k, label, icon]) => ({ k: k === "problem" ? "maintenance" : k, label, icon, n: counts[k], ids: idsOf[k] }));
    // The last summary lingers: when the room goes quiet, what was on stays a moment (faded) before the card turns to its
    // reading, so a light switched off and on again, or a track skipped, does not flip the card back and forth
    let linger = false;
    if (sums.length) { this._lastSums = sums; this._lingerUntil = 0; clearTimeout(this._lingerT); }
    else if (this._lastSums) {
      const now = Date.now();
      if (!this._lingerUntil) this._lingerUntil = now + AREA_LINGER_MS;
      if (now < this._lingerUntil) {
        sums = this._lastSums; linger = true;
        clearTimeout(this._lingerT);
        this._lingerT = setTimeout(() => { if (this._hass) this.hass = this._hass; }, this._lingerUntil - now + 20);
      } else { this._lastSums = null; this._lingerUntil = 0; }
    }
    this._bigIds = [c.temperature_entity || area.temperature_entity_id, c.humidity_entity || area.humidity_entity_id].filter(Boolean);
    const status = t !== null || hu !== null ? climText(t, hu) : "";
    let big, sub;
    if (t !== null) { big = `${fmt(t)}°`; sub = hu !== null ? `Humidity ${Math.round(hu)} %` : "Temperature"; }
    else if (hu !== null) { big = `${Math.round(hu)} %`; sub = "Humidity"; }
    else ({ big, sub } = roomAtRest(hass, c.area));
    return { name: c.name || area.name || c.area, icon: c.icon || area.icon || "mdi:texture-box", status, big, sub, sums, active: sums.length > 0, linger, nav: c.navigation_path || null };
  }
  _render(m) {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `
        <style>${BASE_CSS}
          ha-card { padding:16px; display:flex; flex-direction:column; gap:12px; cursor:default; }
          ha-card.nav { cursor:pointer; transition: background-color .15s ease; }
          /* the same hover as a device card: a light tint of the card, only when it goes somewhere */
          ha-card.nav:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 5%, var(--ha-card-background, var(--card-background-color, #fff))); }
          ha-card.nav:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
          ha-card.haspic.nav:hover { background: var(--ha-card-background, var(--card-background-color, #fff)); filter: brightness(.97); }
          .pic { display:none; overflow:hidden; background-size:cover; background-position:center;
                 position:absolute; top:0; left:0; right:0; height:64px; margin:0; }
          /* banner (default): the picture is a band behind the header, washed with the card colour so the text reads */
          .pic::after { content:""; position:absolute; inset:0;
            background: linear-gradient(to right, color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent) 0%, color-mix(in srgb, var(--card-background-color, #fff) 35%, transparent) 70%, transparent 100%); }
          ha-card.haspic:not(.lay-cover):not(.lay-fade):not(.lay-thumb) .pic { opacity:.45;
            -webkit-mask-image: linear-gradient(to bottom, #000 45%, transparent); mask-image: linear-gradient(to bottom, #000 45%, transparent); }
          .pic svg { display:block; width:100%; height:100%; }
          ha-card.haspic .pic { display:block; }
          ha-card.haspic .aicon { display:none; }
          ha-card.haspic .chev { margin-left:0; }
          /* Picture layouts, picked with layout: banner (default) | cover | side | thumb | tall */
          ha-card.haspic { position:relative; }
          ha-card.haspic .head, ha-card.haspic .body { position:relative; z-index:1; }
          /* cover: the picture is the card, text sits on a dark scrim */
          ha-card.haspic.lay-fade .pic::after, ha-card.haspic.lay-thumb .pic::after { display:none; }
          ha-card.haspic.lay-cover { justify-content:space-between; }
          ha-card.haspic.lay-cover .pic { position:absolute; inset:0; margin:0; height:auto; opacity:.85; }
          ha-card.haspic.lay-cover .pic::after { content:""; position:absolute; inset:0;
            background: linear-gradient(to top, rgba(0,0,0,.82) 0%, rgba(0,0,0,.6) 55%, rgba(0,0,0,.62) 100%); }
          ha-card.haspic.lay-cover .name, ha-card.haspic.lay-cover .bigv { color:#fff; }
          ha-card.haspic.lay-cover .status, ha-card.haspic.lay-cover .bigs { color: rgba(255,255,255,.85); }
          ha-card.haspic.lay-cover .well { background: rgba(0,0,0,.35); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
          ha-card.haspic.lay-cover .well .lab { color:#fff; } ha-card.haspic.lay-cover .well .val { color:#fff; } ha-card.haspic.lay-cover .well .sum.lbl .val { color: rgba(255,255,255,.8); }
          ha-card.haspic.lay-cover .sum:hover { background: rgba(255,255,255,.12); }
          /* fade: half of the picture sits where the icon was, fading out toward the text */
          ha-card.haspic.lay-fade .pic { position:absolute; top:0; left:auto; right:0; width:45%; height:80px; margin:0; opacity:.6;
            -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 55%), linear-gradient(to top, transparent 0%, #000 45%);
            -webkit-mask-composite: source-in; mask-image: linear-gradient(to right, transparent 0%, #000 55%), linear-gradient(to top, transparent 0%, #000 45%); mask-composite: intersect; }
          /* thumb: a small rounded picture takes the place of the area icon */
          ha-card.haspic.lay-thumb .pic { position:absolute; top:16px; left:auto; right:16px; width:48px; height:48px; margin:0; border-radius:18px; }
          ha-card.haspic.lay-thumb .head { padding-right:56px; }
          .head { display:flex; align-items:center; gap:12px; padding:2px 4px 0; }
          /* list: one row per room: its icon, name and status, then what is on in it */
          :host([list]) ha-card { flex-direction:row; align-items:center; gap:12px; min-height:68px; padding:10px 12px 10px 14px; }
          :host([list]) .head { flex:1; min-width:0; padding:0; flex-direction:row-reverse; justify-content:flex-end; }
          :host([list]) .body { flex:0 1 auto; max-width:58%; height:auto; }
          :host([list]) .big, :host([list]) .pic { display:none !important; }
          :host([list]) .well { opacity:1 !important; transform:none !important; pointer-events:auto !important; }
          :host([list]) ha-card.haspic .aicon { display:block; }
          :host([list]) .well:not(:has(.sum)) { display:none; }  /* nothing on in the room: no empty well */
          .ht { flex:1; min-width:0; }
          .name { font-size:20px; font-weight:700; line-height:26px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
          .status { font-size:14px; line-height:18px; min-height:18px; color: var(--secondary-text-color); margin-top:2px;
                    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; transition: opacity .35s ease; }
          .aicon { --mdc-icon-size:32px; color: var(--secondary-text-color); opacity:.7; flex:none; }
          .chev { display:none; flex:none; --mdc-icon-size:18px; color: var(--secondary-text-color); opacity:.6; margin-left:-8px; }
          /* On a picture the chevron sits in a small translucent disc so it stays visible */
          ha-card.haspic .chev { box-sizing:content-box; padding:3px; border-radius:50%; opacity:1; color: var(--primary-text-color);
            background: color-mix(in srgb, var(--card-background-color, #fff) 70%, transparent); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
          ha-card.haspic.lay-cover .chev { background: rgba(0,0,0,.35); color:#fff; }
          /* The body is as tall as what it shows: the big reading when quiet, the summary well when something is going on */
          /* One fixed body height for both states, so a quiet room's reading and an active room's summaries take the same space */
          ha-card { --body-h:56px; } ha-card.labels { --body-h:64px; }
          .body { display:grid; grid-template-columns: minmax(0, 1fr); min-width:0; position:relative; height:var(--body-h); }
          .big, .well { grid-area: 1 / 1; align-self:end; transition: opacity .4s ease, transform .4s ease; }
          .big { align-self:stretch; display:flex; flex-direction:column; justify-content:center; box-sizing:border-box;
                 padding:0 4px; margin:0; height:var(--body-h); overflow:hidden; }
          .sum { cursor:pointer; } .sum:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.06); }
          /* a quiet room's reading: secondary, like the status line of an active room, so the area name stays the strongest text */
          .bigv { font-size:30px; font-weight:400; line-height:36px; letter-spacing:-.5px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
          .bigs { font-size:14px; line-height:18px; color: var(--secondary-text-color); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
          ha-card { border-radius:28px; }
          /* The well keeps its rounded shape; the summaries scroll inside it on their own track */
          .well { display:flex; padding:6px; height:var(--body-h); box-sizing:border-box; border-radius:18px; min-width:0; overflow:hidden; background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.05); }
          .track { display:flex; flex:1; flex-wrap:nowrap; gap:4px; min-width:0; border-radius:12px;
                  overflow-x:auto; overflow-y:hidden; scrollbar-width:none; scroll-snap-type:x proximity; overscroll-behavior-x:contain; }
          .track::-webkit-scrollbar { display:none; }
          /* Overflow: only the summaries fade out, into the well's own tone, so the well's edge stays crisp */
          .well.more .track { -webkit-mask-image: linear-gradient(to right, #000 62%, rgba(0,0,0,.25) 88%, transparent); mask-image: linear-gradient(to right, #000 62%, rgba(0,0,0,.25) 88%, transparent); }
          .well.more.end .track { -webkit-mask-image:none; mask-image:none; }
          .sum { display:flex; align-items:center; gap:8px; padding:6px 14px 6px 8px; border-radius:12px; flex:none; scroll-snap-align:start;
                 box-sizing:border-box; min-width:0; overflow:hidden; white-space:nowrap; }
          /* Compact summaries: icon and number on one line, no category label (set show_labels: true to bring it back) */
          .sum { gap:4px; } .sum .chip { height:24px; width:24px; }
          .sum .val { margin-top:0; font-weight:500; color: var(--primary-text-color); }
          .sum.lbl { gap:8px; } .sum.lbl .chip { height:40px; width:28px; } .sum.lbl .val { margin-top:4px; font-weight:400; color: var(--secondary-text-color); }
          /* a single summary stays its own size: the rest of the strip opens the room, like the card around it */
          .quiet .well { opacity:0; transform: translateY(24px); pointer-events:none; }
          /* what was on, lingering a moment after it went off */
          .linger .well .sum { opacity:.45; transition: opacity .3s ease; }
          ha-card.quiet .status { opacity:0 !important; }
          .active .big { opacity:0; transform: translateY(-16px); pointer-events:none; position:absolute; left:0; right:0; top:0; }
          @media (prefers-reduced-motion: reduce) { .big, .well, .status { transition:none; } }
        </style>
        <ha-card>
          <div class="pic" aria-hidden="true"></div>
          <div class="head">
            <div class="ht"><div class="name"></div><div class="status"></div></div>
            <ha-icon class="aicon"></ha-icon>
          </div>
          <div class="body"><div class="big"><div class="bigv"></div><div class="bigs"></div></div><div class="well"><div class="track"></div></div></div>
        </ha-card>`;
      const wl = this.shadowRoot.querySelector(".well");
      wl.addEventListener("click", (e) => {
        const b = e.target.closest(".sum"); if (!b) return;
        e.stopPropagation();
        const s = this._sums.find((x) => x.k === b.dataset.k); if (!s) return;
        openKindDialog(this, s.k, this._config.area, s.ids, b);
      });
      const tr = wl.querySelector(".track");
      tr.addEventListener("scroll", () => wl.classList.toggle("end", tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 2), { passive: true });
      this._ro = new ResizeObserver(() => this._fit());
      this._ro.observe(tr);
      this.shadowRoot.querySelector("ha-card").addEventListener("click", () => {
        if (!this._nav) return;
        history.pushState(null, "", this._nav);
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      });
    }
    this._nav = m.nav; this._sums = m.sums; this._name = m.name;
    const r = this.shadowRoot;
    const card = r.querySelector("ha-card");
    const body = r.querySelector(".body");
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wasActive = card.classList.contains("active");
    const h0 = this._drawn ? body.offsetHeight : 0;
    card.classList.toggle("active", m.active);
    card.classList.toggle("quiet", !m.active);
    card.classList.toggle("linger", !!m.linger);
    card.classList.toggle("nav", !!m.nav);
    card.classList.toggle("labels", !!this._config.show_labels);
    r.querySelector(".name").textContent = m.name;
    r.querySelector(".status").textContent = m.status;
    r.querySelector(".aicon").setAttribute("icon", m.icon);
    for (const l of ["cover", "thumb", "fade"]) card.classList.toggle("lay-" + l, this._config.layout === l);
    // Area picture: the one set in Home Assistant wins, otherwise the generated illustration (when images are on).
    const areaReg = this._hass.areas && this._hass.areas[this._config.area];
    const picUrl = this._config.image || (areaReg && areaReg.picture) || "";
    const picKey = picUrl || (this._config.images ? "art:" + this._config.area : "");
    if (picKey !== this._picKey) {
      this._picKey = picKey;
      const pic = r.querySelector(".pic");
      pic.innerHTML = ""; pic.style.backgroundImage = "";
      if (picUrl) pic.style.backgroundImage = `url("${picUrl.replace(/"/g, "%22")}")`;
      else if (picKey && artFor(this._config.area)) pic.innerHTML = artFor(this._config.area);
      card.classList.toggle("haspic", !!(picUrl || (picKey && artFor(this._config.area))));
    }
    r.querySelector(".bigv").textContent = m.big;
    r.querySelector(".bigs").textContent = m.sub;
    // When the card goes quiet the old summaries stay put and fade out with the well
    if (m.sums.length) this._updateWell(r.querySelector(".track"), m.sums, motion && wasActive);
    // Ease the card to its new height instead of jumping
    const h1 = body.offsetHeight;
    if (this._drawn && motion && h0 && h0 !== h1) {
      if (this._hAnim) this._hAnim.cancel();
      this._hAnim = body.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 400, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
    this._drawn = true;
    requestAnimationFrame(() => this._fit());
  }
  // Update the summaries in place: new ones grow in, gone ones shrink out, the rest slide over, and a changed number rolls in.
  _updateWell(well, sums, animate) {
    const lbl = !!this._config.show_labels;
    const order = AREA_ORDER.map(([k]) => (k === "problem" ? "maintenance" : k));
    well.querySelectorAll(".sum").forEach((e) => { if (e._leaving) e.remove(); });
    const old = new Map([...well.querySelectorAll(".sum")].map((e) => [e.dataset.k, e]));
    const oldW = new Map([...old].map(([k, e]) => [k, e.offsetWidth]));
    const keep = new Set(sums.map((s) => s.k));
    const leaving = [...old].filter(([k]) => !keep.has(k)).map(([, e]) => e);
    const entering = new Set();
    const T = { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" };
    const els = sums.map((s) => {
      let el = old.get(s.k);
      if (!el) {
        el = document.createElement("div"); el.dataset.k = s.k; el.setAttribute("role", "button"); el.tabIndex = 0;
        el.innerHTML = `<div class="chip"><ha-icon></ha-icon></div><div class="txt2"><div class="lab"></div><div class="val"></div></div>`;
        entering.add(el);
      }
      el.className = "sum" + (sums.length === 1 ? " only" : "") + (lbl ? " lbl" : "");
      el.title = s.label; el.setAttribute("aria-label", `${s.label}: ${s.n}`);
      el.querySelector(".chip").style.color = COLOR[s.k];
      el.querySelector("ha-icon").setAttribute("icon", s.icon);
      const lab = el.querySelector(".lab"); lab.textContent = s.label; lab.hidden = !lbl;
      const val = el.querySelector(".val"), n = String(s.n);
      if (val.textContent !== n) {
        const had = val.textContent !== "";
        val.textContent = n;
        if (had && animate) val.animate([{ transform: "translateY(8px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 280, easing: T.easing });
      }
      return el;
    });
    [...els, ...leaving].sort((a, b) => order.indexOf(a.dataset.k) - order.indexOf(b.dataset.k)).forEach((e) => well.appendChild(e));
    if (!animate) { leaving.forEach((e) => e.remove()); return; }
    const leaveW = new Map(leaving.map((e) => [e, e.offsetWidth]));
    leaving.forEach((e) => { e.style.display = "none"; });
    const newW = new Map(els.map((e) => [e, e.offsetWidth]));
    leaving.forEach((e) => { e.style.display = ""; });
    for (const e of els) {
      const to = newW.get(e) + "px";
      const gap = e.previousElementSibling ? "-4px" : "0px";
      if (entering.has(e)) {
        e.animate([{ width: "0px", marginLeft: gap, opacity: 0, transform: "scale(.85)", flexGrow: 0 },
                   { width: to, marginLeft: "0px", opacity: 1, transform: "none", flexGrow: 0 }], T);
      } else if (oldW.get(e.dataset.k) !== newW.get(e)) {
        e.animate([{ width: oldW.get(e.dataset.k) + "px", flexGrow: 0 }, { width: to, flexGrow: 0 }], T);
      }
    }
    for (const e of leaving) {
      e._leaving = true; e.style.pointerEvents = "none"; e.removeAttribute("tabindex");
      const gap = e.previousElementSibling ? "-4px" : "0px";
      const a = e.animate([{ width: leaveW.get(e) + "px", marginLeft: "0px", opacity: 1, flexGrow: 0 },
                           { width: "0px", marginLeft: gap, opacity: 0, transform: "scale(.85)", flexGrow: 0 }], { ...T, fill: "forwards" });
      a.onfinish = () => e.remove();
    }
  }
  _fit() {
    const wl = this.shadowRoot && this.shadowRoot.querySelector(".well");
    if (!wl) return;
    const tr = wl.querySelector(".track");
    wl.classList.toggle("more", tr.scrollWidth > tr.clientWidth + 2);
    wl.classList.toggle("end", tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 2);
  }
}
