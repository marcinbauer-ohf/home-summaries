// ---------------------------------------------------------------------------
// The page around the cards.
//
// The top bar: a card with hide_header hides Home Assistant's bar on its dashboard (not in edit mode, not on a phone,
// where the bar holds the menu). Every card asking for it keeps it hidden; it comes back when the last one leaves the page.
// The version: when the dashboard resource points to a newer build than this page runs, a pill at the top says so.

const HSC_HEADER = new Set();
let hscHeaderRoot = null, hscHeaderT = 0;
const HSC_HEADER_CSS = `
  :host { --ha-section-grid-row-gap:12px; --ha-section-grid-column-gap:12px; }  /* 12 between the cards of a section, as in the cards' own grids */
  div:not(.edit-mode) > .header { display:none !important; }
  div:not(.edit-mode) > hui-view-container:not(.has-tab-bar) { padding-top: calc(var(--safe-area-inset-top, 0px) + var(--view-container-padding-top, 0px)) !important; }
  @media (max-width:870px) { div:not(.edit-mode) > hui-view-container { padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 80px) !important; } }`;
function hscHuiRoot(el) {
  let n = el;
  for (let i = 0; i < 40 && n; i++) {
    if (n.tagName === "HUI-ROOT") return n;
    n = n.parentNode || (n.getRootNode && n.getRootNode().host) || null;
    if (n && n.nodeType === 11) n = n.host;
  }
  return null;
}
function hscHeader(el, hide) {
  if (hide && HSC_HEADER.has(el) && hscHeaderRoot && hscHeaderRoot.isConnected) return;  // already hidden
  if (hide) HSC_HEADER.add(el); else HSC_HEADER.delete(el);
  clearTimeout(hscHeaderT);
  // a short wait: going to another view of the same dashboard swaps the cards, and the bar should not flash in between
  hscHeaderT = setTimeout(() => {
    const want = [...HSC_HEADER].find((c) => c.isConnected);
    const root = want && hscHuiRoot(want);
    if (hscHeaderRoot && hscHeaderRoot !== root) { const s = hscHeaderRoot.shadowRoot && hscHeaderRoot.shadowRoot.getElementById("hsc-hide-header"); if (s) s.remove(); hscHeaderRoot = null; }
    if (root && root.shadowRoot && !root.shadowRoot.getElementById("hsc-hide-header")) {
      const s = document.createElement("style"); s.id = "hsc-hide-header"; s.textContent = HSC_HEADER_CSS; root.shadowRoot.appendChild(s);
    }
    if (root) hscHeaderRoot = root;
    hscTabbar(root || null);
  }, hide ? 0 : 400);
}

// ---------------------------------------------------------------------------
// The bottom bar on a phone, in place of Home Assistant's top bar, after ha-next's mobile nav: one pill with a grab
// handle and four tabs, icons only: Home, Search, Notifications, and you (your picture: profile and settings). Each of the last three (and Home, when you
// are already home) pulls the pill up into a sheet with its surface, the tabs staying along its foot; tapping the same
// tab again, the scrim, or dragging the handle down closes it. Add rides above the bar in the right corner.
let hscBar = null;
const HSC_BAR_CSS = `
  :host { position:fixed; left:0; right:0; bottom:0; z-index:8; display:none; pointer-events:none; padding:0 12px calc(env(safe-area-inset-bottom, 0px) + 8px);
          font-family: -apple-system, BlinkMacSystemFont, var(--ha-font-family-body, Roboto, sans-serif); -webkit-tap-highlight-color: transparent;
          --t: var(--primary-text-color, #1c1c1e); --s: var(--secondary-text-color, #8e8e93); --acc: var(--primary-color, #007aff);
          --edge: color-mix(in srgb, var(--t) 10%, transparent); --well: color-mix(in srgb, var(--t) 6%, transparent); --sh: max(320px, calc(100svh - 17rem)); }
  @media (max-width:870px) { :host(:not([editing])) { display:block; } }
  button, input { all:unset; box-sizing:border-box; }
  button { cursor:pointer; }
  :focus-visible { outline:2px solid var(--acc); outline-offset:2px; }
  .scrim { position:fixed; inset:0; background: rgba(0,0,0,.5); opacity:0; pointer-events:none; transition: opacity .3s; }
  :host([open]) .scrim { opacity:1; pointer-events:auto; }
  .bar { position:relative; max-width:480px; margin:0 auto; }
  .glass { pointer-events:auto; box-sizing:border-box; color: var(--t);
           background: color-mix(in srgb, var(--card-background-color, #fff) 72%, transparent);
           -webkit-backdrop-filter: blur(24px) saturate(190%); backdrop-filter: blur(24px) saturate(190%);
           border: .5px solid color-mix(in srgb, #fff 55%, transparent);
           box-shadow: 0 10px 30px -10px rgba(0,0,0,.4), 0 1px 2px rgba(0,0,0,.06), inset 0 1px 0 color-mix(in srgb, #fff 45%, transparent); }
  /* the page's floating action, riding on the bar's top edge in the right corner */
  .fabs { position:absolute; right:0; bottom:100%; margin-bottom:10px; display:flex; gap:8px; transition: opacity .2s; }
  :host([open]) .fabs { opacity:0; pointer-events:none; }
  .fab { display:grid; place-items:center; width:48px; height:48px; border-radius:50%; --mdc-icon-size:24px; }
  .fab:active { transform: scale(.94); }
  /* the pill; open, it grows tall and its glass thickens */
  .pill { position:relative; display:flex; flex-direction:column; padding:0 6px 5px; border-radius:26px; overflow:hidden; transition: background-color .42s; }
  :host([open]) .pill { background: color-mix(in srgb, var(--card-background-color, #fff) 92%, transparent); }
  /* the handle: a thin band on the top edge, its hit area taller than it looks */
  .grab { position:relative; display:grid; place-items:center; width:128px; height:9px; margin:0 auto; touch-action:none; }
  .grab::after { content:""; position:absolute; left:0; right:0; top:-8px; bottom:-6px; }
  .grab::before { content:""; width:28px; height:3px; margin-top:2px; border-radius:2px; background: color-mix(in srgb, var(--t) 22%, transparent); }
  .sheet { height:0; overflow:hidden; opacity:0; transition: height .42s cubic-bezier(.22,1,.36,1), opacity .3s; }
  :host([open]) .sheet { height: var(--sh); opacity:1; }
  .surface { height: var(--sh); display:flex; flex-direction:column; min-height:0; }
  .head { flex:none; padding:6px 6px 10px; }
  .scroll { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:0 4px 12px; -webkit-mask-image: linear-gradient(transparent, #000 10px, #000 calc(100% - 16px), transparent); mask-image: linear-gradient(transparent, #000 10px, #000 calc(100% - 16px), transparent); }
  h3 { margin:14px 6px 8px; font-size:13px; font-weight:600; color: var(--s); text-transform:uppercase; letter-spacing:.04em; }
  h3:first-child { margin-top:4px; }
  .search { display:flex; align-items:center; gap:8px; height:44px; padding:0 14px; border-radius:22px; background: var(--well); color: var(--s); --mdc-icon-size:20px; }
  .search input { flex:1; min-width:0; font-size:16px; color: var(--t); }
  .search input::placeholder { color: var(--s); }
  .list { display:grid; gap:2px; }
  .row { display:flex; align-items:center; gap:12px; width:100%; min-height:52px; padding:6px 8px; border-radius:16px; font-size:15px; --mdc-icon-size:22px; }
  .row:hover, .row:active { background: var(--well); }
  .row .ic { flex:none; display:grid; place-items:center; width:38px; height:38px; border-radius:50%; background: var(--well); color: var(--s); }
  .row .ic.acc { background: color-mix(in srgb, var(--acc) 14%, transparent); color: var(--acc); }
  .row .lb { flex:1; min-width:0; } .row .lb b { display:block; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .row .lb small { display:block; font-size:13px; color: var(--s); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .row > ha-icon:last-child { flex:none; color: var(--s); --mdc-icon-size:18px; }
  .places { display:grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap:8px; }
  .place { display:flex; flex-direction:column; align-items:flex-start; justify-content:space-between; gap:10px; min-height:84px; padding:12px; border-radius:18px; background: var(--well); font-size:13px; font-weight:500; --mdc-icon-size:24px; min-width:0; }
  .place span { max-width:100%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .place ha-icon { color: var(--s); }
  .place[aria-current=page] { background: color-mix(in srgb, var(--acc) 14%, transparent); } .place[aria-current=page] ha-icon { color: var(--acc); }
  .note { position:relative; padding:12px 40px 12px 14px; border-radius:18px; background: var(--well); margin-bottom:8px; }
  .note b { display:block; font-size:15px; font-weight:600; } .note p { margin:4px 0 0; font-size:14px; line-height:19px; color: var(--t); display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden; }
  .note small { display:block; margin-top:6px; font-size:12px; color: var(--s); }
  .note .x { position:absolute; top:8px; right:8px; display:grid; place-items:center; width:28px; height:28px; border-radius:50%; color: var(--s); --mdc-icon-size:16px; }
  .note .x:active { background: var(--well); }
  .empty { padding:28px 12px; text-align:center; color: var(--s); font-size:15px; } .empty ha-icon { display:block; margin:0 auto 8px; --mdc-icon-size:36px; }
  .link { display:block; margin:6px auto 0; padding:8px 14px; border-radius:14px; font-size:14px; font-weight:600; color: var(--acc); }
  /* the tabs: icons only, evenly spread */
  .tabs { display:flex; height:40px; touch-action:none; }
  .tab { position:relative; flex:1; display:grid; place-items:center; border-radius:20px; color: var(--s); --mdc-icon-size:24px; transition: color .2s, background-color .2s; }
  .tab[aria-current=page], .tab[aria-expanded=true] { color: var(--acc); }
  .tab[aria-expanded=true] { background: color-mix(in srgb, var(--acc) 12%, transparent); }
  .tab:active { transform: scale(.94); }
  .tab .badge { position:absolute; top:1px; left:calc(50% + 6px); min-width:18px; height:18px; padding:0 5px; box-sizing:border-box; border-radius:9px; display:grid; place-items:center;
                font-size:11px; font-weight:700; background: var(--error-color, #ff3b30); color:#fff; }
  /* you, as the last tab */
  .me { width:28px; height:28px; border-radius:50%; display:grid; place-items:center; font-size:11px; font-weight:700; letter-spacing:.02em; background-size:cover; background-position:center;
        background-color: color-mix(in srgb, var(--t) 12%, transparent); color: var(--t); box-shadow: 0 0 0 2px transparent; transition: box-shadow .2s; }
  .tab[aria-expanded=true] .me { box-shadow: 0 0 0 2px var(--acc); }
  @media (prefers-reduced-motion: reduce) { .sheet, .scrim, .pill { transition:none; } }`;
function hscTabbar(root) {
  if (!root) { if (hscBar) { hscBar.el.remove(); hscBar.off(); hscBar = null; } return; }
  if (hscBar && hscBar.root === root && hscBar.el.isConnected) return hscBar.draw();
  if (hscBar) { hscBar.el.remove(); hscBar.off(); }
  const el = document.createElement("hsc-tabbar"), sh = el.attachShadow({ mode: "open" });
  sh.innerHTML = `<style>${HSC_BAR_CSS}</style><div class="scrim" data-act="close"></div>
    <nav class="bar" aria-label="Dashboard"><div class="fabs"><button class="fab glass" data-act="add" aria-label="Add device or service" title="Add device or service"><ha-icon icon="mdi:plus"></ha-icon></button></div>
      <div class="pill glass"><button class="grab" data-act="grab" aria-label="Open panel"></button><div class="sheet"><div class="surface"></div></div><div class="tabs" role="tablist"></div></div></nav>`;
  document.body.appendChild(el);
  const $ = (q) => sh.querySelector(q);
  const H = () => root.hass;
  const host = { get _hass() { return root.hass; }, dispatchEvent: (e) => root.dispatchEvent(e), isConnected: true };
  const go = (path) => { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); };
  const fire = (name) => root.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  const base = () => (root.route && root.route.prefix) || "/" + location.pathname.split("/")[1];
  const views = () => ((root.lovelace && root.lovelace.config && root.lovelace.config.views) || []);
  const homePath = () => { const v = views().find((x) => !x.subview); return v ? v.path || "0" : ""; };
  const seg = () => location.pathname.split("/")[2] || homePath();
  const headerBtn = (re) => [...(root.shadowRoot ? root.shadowRoot.querySelectorAll(".header ha-icon-button, .header ha-menu-button, .header ha-button") : [])].find((b) => re.test(b.label || b.getAttribute("label") || b.textContent || ""));
  const press = (re) => { const b = headerBtn(re); if (b) b.click(); return !!b; };
  // notifications, kept up to date from Home Assistant
  let notes = {}, unsub = null;
  try { const c = H() && H().connection; if (c && c.subscribeMessage) c.subscribeMessage((ev) => { if (ev.type === "current") notes = { ...ev.notifications }; else if (ev.type === "added" || ev.type === "updated") notes = { ...notes, ...ev.notifications }; else if (ev.type === "removed") { notes = { ...notes }; for (const k of Object.keys(ev.notifications || {})) delete notes[k]; } draw(); }, { type: "persistent_notification/subscribe" }).then((u) => { unsub = u; }).catch(() => {}); } catch (e) {}
  const updates = () => { const h = H(); return h ? Object.values(h.states).filter((s) => s.entity_id.startsWith("update.") && s.state === "on") : []; };
  let open = "", q = "";
  const plain = (m) => String(m || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`#>]/g, "").trim();
  // what each tab pulls up
  function surface(tab) {
    const h = H(); if (!h) return "";
    if (tab === "home") {
      const here = seg(), vs = views(), area = (v) => { const id = v.path && v.path.startsWith("area-") ? v.path.slice(5) : null; return id && h.areas && h.areas[id]; };
      const place = (path, title, icon) => `<button class="place" data-go="${esc(path)}"${path === here ? ' aria-current="page"' : ""}><ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(title)}</span></button>`;
      const top = vs.filter((v) => !v.subview).map((v, i) => place(v.path || String(i), v.title || "Home", v.icon || "mdi:home-outline")).join("");
      const rooms = vs.filter((v) => v.subview && area(v)).map((v) => place(v.path, v.title || area(v).name, area(v).icon || "mdi:texture-box")).join("");
      return `<div class="scroll"><h3>This dashboard</h3><div class="places">${top}</div>${rooms ? `<h3>Rooms</h3><div class="places">${rooms}</div>` : ""}
        <h3>More</h3><div class="list"><button class="row" data-act="sidebar"><span class="ic"><ha-icon icon="mdi:view-dashboard-outline"></ha-icon></span><span class="lb"><b>Other dashboards</b><small>Energy, map, logbook and the rest</small></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>
        ${headerBtn(/edit dashboard/i) ? `<button class="row" data-act="edit"><span class="ic"><ha-icon icon="mdi:pencil-outline"></ha-icon></span><span class="lb"><b>Edit dashboard</b></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>` : ""}</div></div>`;
    }
    if (tab === "search") return `<div class="head"><label class="search"><ha-icon icon="mdi:magnify"></ha-icon><input type="search" enterkeyhint="search" placeholder="Search or ask anything…" value="${esc(q)}" aria-label="Search or ask anything"></label></div><div class="scroll results"></div>`;
    if (tab === "notes") {
      const ns = Object.values(notes).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))), ups = updates();
      const nh = ns.map((n) => `<div class="note"><b>${esc(n.title || "Notification")}</b>${n.message ? `<p>${esc(plain(n.message))}</p>` : ""}<small>${typeof miAgo === "function" && n.created_at ? esc(miAgo(n.created_at)) : ""}</small>
        <button class="x" data-dismiss="${esc(n.notification_id)}" aria-label="Dismiss"><ha-icon icon="mdi:close"></ha-icon></button></div>`).join("");
      const uh = ups.map((u) => `<button class="row" data-more="${esc(u.entity_id)}"><span class="ic acc"><ha-icon icon="mdi:arrow-up-bold"></ha-icon></span><span class="lb"><b>${esc(u.attributes.friendly_name || u.entity_id)}</b><small>${esc([u.attributes.installed_version, u.attributes.latest_version].filter(Boolean).join(" → "))}</small></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`).join("");
      if (!ns.length && !ups.length) return `<div class="scroll"><div class="empty"><ha-icon icon="mdi:bell-check-outline"></ha-icon>You're all caught up</div></div>`;
      return `<div class="scroll">${ns.length ? `<h3>Notifications</h3>${nh}${ns.length > 1 ? `<button class="link" data-act="dismiss-all">Dismiss all</button>` : ""}` : ""}${ups.length ? `<h3>Updates</h3><div class="list">${uh}</div>` : ""}</div>`;
    }
    if (tab === "settings") {
      const row = (act, icon, title, sub) => `<button class="row" data-act="${act}"><span class="ic"><ha-icon icon="${icon}"></ha-icon></span><span class="lb"><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`;
      return `<div class="scroll"><div class="list">${h.user && h.user.is_admin ? row("config", "mdi:cog-outline", "Settings", "Devices, automations, areas, system") : ""}
        ${row("profile", "mdi:account-circle-outline", "Profile", esc((h.user && h.user.name) || ""))}
        ${headerBtn(/assist/i) ? row("assist", "mdi:microphone-outline", "Assist", "Talk to your home") : ""}
        ${row("sidebar", "mdi:menu", "Home Assistant menu", "Every dashboard and app")}</div></div>`;
    }
    return "";
  }
  // search: devices, rooms, and what stands on its own (scenes, scripts, automations…)
  function results() {
    const box = $(".results"); if (!box) return;
    const h = H(), t = q.trim().toLowerCase();
    if (!t) { box.innerHTML = `<div class="empty"><ha-icon icon="mdi:text-search"></ha-icon>Find a device, a room or anything else in your home${headerBtn(/assist/i) ? `<button class="link" data-act="assist">Or ask Assist</button>` : ""}</div>`; return; }
    const hit = (s) => s && s.toLowerCase().includes(t);
    const out = [];
    for (const d of Object.values(h.devices || {})) { const n = d.name_by_user || d.name; if (d.entry_type !== "service" && hit(n) && devEntities(h, d.id).length) out.push(["dev", d.id, n, (d.area_id && h.areas[d.area_id] && h.areas[d.area_id].name) || "Device", "mdi:devices"]); }
    for (const a of Object.values(h.areas || {})) if (hit(a.name)) out.push(["area", a.area_id, a.name, "Room", a.icon || "mdi:texture-box"]);
    for (const s of Object.values(h.states)) { const reg = h.entities[s.entity_id]; if (reg && reg.device_id) continue; const n = s.attributes.friendly_name || s.entity_id; if (hit(n)) out.push(["ent", s.entity_id, n, s.entity_id.split(".")[0].replace(/_/g, " "), s.attributes.icon || "mdi:shape-outline"]); }
    box.innerHTML = (headerBtn(/assist/i) ? `<div class="list"><button class="row" data-act="assist"><span class="ic acc"><ha-icon icon="mdi:creation"></ha-icon></span><span class="lb"><b>Ask “${esc(q.trim())}”</b><small>Assist</small></span></button></div>` : "")
      + (out.length ? `<h3>In your home</h3><div class="list">${out.slice(0, 40).map(([k, id, n, sub, ic]) => `<button class="row" data-hit="${k}:${esc(id)}"><span class="ic"><ha-icon icon="${esc(ic)}"></ha-icon></span><span class="lb"><b>${esc(n)}</b><small>${esc(sub)}</small></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`).join("")}</div>`
        : `<div class="empty">Nothing called “${esc(q.trim())}”</div>`);
  }
  // your picture from your person, or your initials
  const me = () => {
    const h = H(), u = h && h.user; if (!u) return `<span class="me">?</span>`;
    const p = Object.values(h.states).find((x) => x.entity_id.startsWith("person.") && x.attributes.user_id === u.id), pic = p && p.attributes.entity_picture;
    const ini = (u.name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
    return pic ? `<span class="me" style="background-image:url('${esc(pic)}')"></span>` : `<span class="me">${esc(ini)}</span>`;
  };
  let drawnOpen = null;
  function draw() {
    const h = H();
    el.toggleAttribute("editing", !!(root.lovelace && root.lovelace.editMode));
    el.toggleAttribute("open", !!open);
    const onHome = seg() === homePath(), n = Object.keys(notes).length + updates().length;
    const tab = (key, icon, label, extra = "") => `<button class="tab" data-tab="${key}" aria-label="${esc(label)}"${key === "home" && !open ? ` aria-current="page"` : ""} aria-expanded="${open === key}">${extra}${icon ? `<ha-icon icon="${icon}"></ha-icon>` : ""}</button>`;
    const tabs = tab("home", onHome ? "mdi:home" : "mdi:home-outline", onHome ? "Browse this dashboard" : "Home") + tab("search", "mdi:magnify", "Search or ask anything")
      + tab("notes", "mdi:bell-outline", `Notifications${n ? `, ${n}` : ""}`, n ? `<span class="badge">${n > 99 ? "99+" : n}</span>` : "") + tab("settings", "", `${(h && h.user && h.user.name) || "You"}: profile and settings`, me());
    if ($(".tabs").innerHTML !== tabs) $(".tabs").innerHTML = tabs;
    $(".grab").setAttribute("aria-label", open ? "Close panel" : "Open panel");
    // the open surface: redrawn when it changes, except search, whose field keeps its focus and only its results move
    if (open !== drawnOpen) { drawnOpen = open; $(".surface").innerHTML = open ? surface(open) : ""; if (open === "search") { results(); setTimeout(() => { const i = $(".search input"); if (i) i.focus(); }, 300); } }
    else if (open && open !== "search") { const html = surface(open); if ($(".surface").dataset.h !== html) { const sc = $(".scroll"), top = sc ? sc.scrollTop : 0; $(".surface").innerHTML = html; const s2 = $(".scroll"); if (s2) s2.scrollTop = top; } $(".surface").dataset.h = html; }
  }
  const setOpen = (v) => { open = v; if (!v) q = ""; draw(); };
  sh.addEventListener("input", (e) => { if (e.target.matches(".search input")) { q = e.target.value; results(); } });
  sh.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act], [data-go], [data-tab], [data-hit], [data-more], [data-dismiss]"); if (!t) return;
    const h = H(), a = t.dataset.act;
    if (t.dataset.tab) {
      const k = t.dataset.tab;
      if (open === k) return setOpen("");
      if (k === "home" && !open && seg() !== homePath()) return go(`${base()}/${homePath()}`);
      return setOpen(k);
    }
    if (a === "grab") return setOpen(open ? "" : "home");
    if (a === "close") return setOpen("");
    if (t.dataset.dismiss) return h.callService("persistent_notification", "dismiss", { notification_id: t.dataset.dismiss });
    if (a === "dismiss-all") return h.callService("persistent_notification", "dismiss_all", {});
    setOpen("");
    if (t.dataset.go) { const path = `${base()}/${t.dataset.go}`; if (location.pathname !== path) go(path); return; }
    if (t.dataset.more) return root.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: t.dataset.more }, bubbles: true, composed: true }));
    if (t.dataset.hit) {
      const [k, id] = [t.dataset.hit.slice(0, t.dataset.hit.indexOf(":")), t.dataset.hit.slice(t.dataset.hit.indexOf(":") + 1)];
      if (k === "dev") { const sts = devEntities(h, id).map((x) => h.states[x]).filter(Boolean).sort((x, y) => DOMAIN_RANK.indexOf(domainOf(x.entity_id)) - DOMAIN_RANK.indexOf(domainOf(y.entity_id))); hscPickFirst(h, id, sts); if (sts[0]) openDeviceDialog(host, id, sts[0].entity_id); return; }
      if (k === "area") { const v = views().find((x) => x.path === `area-${id}`); return go(v ? `${base()}/${v.path}` : `/config/areas/area/${id}`); }
      return root.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
    }
    if (a === "add" && !press(/add to home assistant|^add/i)) go("/config/integrations/dashboard");
    if (a === "assist") press(/assist/i);
    if (a === "edit") { press(/edit dashboard/i); setTimeout(draw, 300); }
    if (a === "sidebar") fire("hass-toggle-menu");
    if (a === "config") go("/config/dashboard");
    if (a === "profile") go("/profile/general");
  });
  sh.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches(".search input")) { const f = sh.querySelector(".results [data-hit]"); if (f) f.click(); } });
  // a swipe up on the tabs pulls up Home's surface, as the handle does
  let gy = null, gx = 0, swallow = false;
  const tabsEl = $(".tabs");
  tabsEl.addEventListener("pointerdown", (e) => { if (!open) { gy = e.clientY; gx = e.clientX; } });
  tabsEl.addEventListener("pointermove", (e) => { if (gy === null) return; const dy = e.clientY - gy, dx = e.clientX - gx; if (dy < -22 && Math.abs(dy) > Math.abs(dx)) { gy = null; swallow = true; setOpen("home"); } });
  const endG = () => { gy = null; };
  tabsEl.addEventListener("pointerup", endG); tabsEl.addEventListener("pointercancel", endG);
  tabsEl.addEventListener("click", (e) => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  if (typeof hscSheetDrag === "function") hscSheetDrag($(".pill"), [$(".grab")], (how, ms) => setTimeout(() => { $(".pill").style.transform = ""; $(".pill").style.transition = ""; $(".pill").style.willChange = ""; setOpen(""); }, ms || 0));
  const onKey = (e) => { if (open && e.key === "Escape") setOpen(""); };
  const onLoc = () => { open = ""; setTimeout(draw, 0); };
  window.addEventListener("location-changed", onLoc); window.addEventListener("popstate", onLoc); document.addEventListener("keydown", onKey);
  const tick = setInterval(draw, 1000);  // edit mode, the views and the counts can change under us
  hscBar = { root, el, draw, off: () => { clearInterval(tick); if (unsub) try { unsub(); } catch (e) {} window.removeEventListener("location-changed", onLoc); window.removeEventListener("popstate", onLoc); document.removeEventListener("keydown", onKey); } };
  draw();
}

const HSC_UPD = { started: false, url: "", latest: "", dismissed: "" };
const hscNewer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
async function hscUpdCheck(hass) {
  try {
    const res = await hass.callWS({ type: "lovelace/resources" });
    const r = (res || []).find((x) => /home-summaries(\.js)?(\?|$)/.test(x.url.split("#")[0]) || /home-summaries/.test(x.url));
    if (!r) return;
    if (r.url !== HSC_UPD.url) {
      HSC_UPD.url = r.url;
      const head = (await (await fetch(r.url, { cache: "no-store" })).text()).slice(0, 200);
      const m = head.match(/Home Summaries (\d+\.\d+\.\d+)/);
      HSC_UPD.latest = m ? m[1] : "";
    }
    hscUpdPill();
  } catch (e) { /* offline or not allowed: say nothing */ }
}
function hscUpdStart(hass) {
  if (HSC_UPD.started || !hass || !hass.callWS) return;
  HSC_UPD.started = true;
  const run = () => hscUpdCheck(window.__hscHass || hass);
  setTimeout(run, 4000);
  setInterval(run, 10 * 60 * 1000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") run(); });
}
function hscUpdPill() {
  const old = document.getElementById("hsc-update");
  const show = HSC_UPD.latest && hscNewer(HSC_UPD.latest, HSC_VERSION) && HSC_UPD.dismissed !== HSC_UPD.latest;
  if (!show) { if (old) old.remove(); return; }
  if (old) return;
  const el = document.createElement("div"); el.id = "hsc-update";
  const sh = el.attachShadow({ mode: "open" });
  sh.innerHTML = `<style>
      :host { position:fixed; top:calc(12px + env(safe-area-inset-top, 0px)); left:50%; transform:translateX(-50%); z-index:9; font-family: var(--ha-font-family-body, Roboto, sans-serif); }
      .p { display:flex; align-items:center; gap:4px; padding:6px 6px 6px 16px; border-radius:999px; background: var(--primary-text-color, #212121); color: var(--card-background-color, #fff);
           box-shadow:0 8px 24px rgba(0,0,0,.25); font-size:13px; line-height:18px; white-space:nowrap; animation: in .3s cubic-bezier(.2,.8,.2,1); }
      @keyframes in { from { transform: translateY(-16px); opacity:0 } }
      @media (prefers-reduced-motion: reduce) { .p { animation:none } }
      button { all:unset; cursor:pointer; padding:6px 12px; border-radius:999px; font-weight:600; }
      button.go { background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); margin-left:8px; }
      button.x { padding:6px 8px; opacity:.7; }
      button:focus-visible { outline:2px solid currentColor; outline-offset:2px; }
    </style>
    <div class="p" role="status"><span></span><button class="go">Reload</button><button class="x" aria-label="Not now" title="Not now">&#x2715;</button></div>`;
  sh.querySelector("span").textContent = `Home Summaries ${HSC_UPD.latest} is out (this page runs ${HSC_VERSION})`;
  sh.querySelector(".go").addEventListener("click", () => location.reload());
  sh.querySelector(".x").addEventListener("click", () => { HSC_UPD.dismissed = HSC_UPD.latest; el.remove(); });
  document.body.appendChild(el);
}

// Touch and scroll: while a finger is on the page or it scrolls, a grid of cards holds its redraws (replacing the card under
// a finger cancels the swipe on a phone) and catches up a moment after
let HSC_QUIET = 0;
for (const ev of ["touchstart", "touchmove", "scroll", "wheel"]) window.addEventListener(ev, () => { HSC_QUIET = Date.now() + 700; }, { passive: true, capture: true });
window.addEventListener("touchend", () => { HSC_QUIET = Date.now() + 400; }, { passive: true, capture: true });
// true when the card should wait; it is called again once the page is still
function hscHold(card) {
  if (Date.now() >= HSC_QUIET || !card.shadowRoot) return false;
  clearTimeout(card._hscLater);
  card._hscLater = setTimeout(() => { if (card._hass) card.hass = card._hass; }, HSC_QUIET - Date.now() + 50);
  return true;
}

// A bottom sheet on a phone: a handle at the top, and dragging it (or the header) down far or fast enough dismisses the
// sheet; a short drag springs back. Buttons in the header keep their taps.
const HSC_GRAB_CSS = `
  .hsc-grab { display:none; position:absolute; top:0; left:50%; transform:translateX(-50%); width:72px; height:22px; z-index:2; touch-action:none; cursor:grab; }
  .hsc-grab::before { content:""; position:absolute; top:8px; left:18px; width:36px; height:4px; border-radius:2px; background: var(--secondary-text-color, #727272); opacity:.45; }
  @media (max-width:600px) { .hsc-grab { display:block; } .hsc-dragzone { touch-action:none; } }`;
function hscSheetDrag(sheet, handles, close, scrollers = []) {
  // A bottom sheet on a phone follows the finger 1:1 (drawn once a frame), resists being pulled up, dims the page less as it
  // goes down, and on release either settles back or leaves at the speed it was thrown. While it moves, the sheet's content
  // holds still (sheet.dataset.drag: the sheet's own redraws wait for "hsc-drag-end").
  const phone = () => matchMedia("(max-width:600px)").matches;
  const ov = sheet.parentElement;
  let y0 = null, dy = 0, raf = 0, samples = [];
  const paint = () => { raf = 0;
    const y = dy < 0 ? -Math.min(24, Math.sqrt(-dy) * 2.4) : dy;  // upwards: a little give, then no more
    sheet.style.transform = `translate3d(0, ${y}px, 0)`;
    if (ov) ov.style.setProperty("--dim", String(Math.max(0, 1 - Math.max(0, y) / (sheet.offsetHeight || 600))));
  };
  const set = (v) => { dy = v; const t = performance.now(); samples.push([t, v]); while (samples.length > 2 && t - samples[0][0] > 90) samples.shift(); if (!raf) raf = requestAnimationFrame(paint); };
  const start = () => {
    samples = []; sheet.dataset.drag = "1"; sheet.style.transition = "none"; sheet.style.willChange = "transform";
    sheet.getAnimations && sheet.getAnimations().forEach((a) => a.finish());  // an opening still running hands over to the finger
  };
  const finish = () => {
    if (raf) { cancelAnimationFrame(raf); raf = 0; paint(); }
    const [a, z] = [samples[0], samples[samples.length - 1]];
    const v = a && z && z[0] > a[0] ? (z[1] - a[1]) / (z[0] - a[0]) : 0;  // px per ms, the last tenth of a second
    const h = sheet.offsetHeight || 600;
    delete sheet.dataset.drag; samples = [];
    if (dy > h * 0.33 || (dy > 24 && v > 0.45)) {
      const ms = Math.round(Math.max(140, Math.min(280, (h - dy) / Math.max(v, 1.4))));
      sheet.style.transition = `transform ${ms}ms cubic-bezier(.2,.8,.3,1)`;
      sheet.style.transform = "translate3d(0, 100%, 0)";
      close("drag", ms);
    } else {
      sheet.style.transition = "transform .42s cubic-bezier(.32,.72,0,1)";  // back into place, unhurried, no bounce
      sheet.style.transform = "";
      if (ov) ov.style.removeProperty("--dim");
      setTimeout(() => { if (!sheet.dataset.drag) { sheet.style.willChange = ""; sheet.style.transition = ""; } }, 440);
    }
    sheet.dispatchEvent(new Event("hsc-drag-end"));
  };
  let armed = false;
  const down = (e) => {
    if (!phone() || e.button > 0 || (e.target.closest && e.target.closest("button, input, select, a"))) return;
    y0 = e.clientY; armed = false;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
  };
  const move = (e) => {
    if (y0 === null) return;
    if (!armed) { if (Math.abs(e.clientY - y0) < 6) return; armed = true; y0 = e.clientY; start(); }  // a tap stays a tap
    set(e.clientY - y0);
  };
  const up = () => { if (y0 === null) return; y0 = null; if (armed) { armed = false; finish(); } };
  for (const hd of handles) {
    if (!hd) continue;
    hd.classList.add("hsc-dragzone");
    hd.addEventListener("pointerdown", down); hd.addEventListener("pointermove", move);
    hd.addEventListener("pointerup", up); hd.addEventListener("pointercancel", up);
  }
  // the content too: pulling down while it is scrolled to the top drags the sheet instead of scrolling. The very first
  // move down at the top is taken, before the browser starts its own scroll or bounce (it would not let go of it later).
  for (const sc of scrollers) {
    if (!sc) continue;
    let sy = null, sx = 0, pulling = false, riding = false;
    sc.addEventListener("touchstart", (e) => {
      const t = e.target;
      sy = phone() && e.touches.length === 1 && !(t.closest && t.closest("input, select, textarea, .mi-graph, .mi-pop, .es-menu, .cx-range")) ? e.touches[0].clientY : null;
      sx = e.touches[0].clientX; pulling = riding = false;
    }, { passive: true });
    sc.addEventListener("touchmove", (e) => {
      if (sy === null) return;
      const y = e.touches[0].clientY, x = e.touches[0].clientX;
      if (!pulling) {
        if (riding) {  // scrolling the content back up with this same finger: once it reaches its top, the sheet follows on
          if (sc.scrollTop <= 0 && y > sy) { pulling = true; sy = y; start(); } else { sy = Math.min(sy, y); return; }
        } else {
          const ddy = y - sy, ddx = x - sx;
          if (Math.hypot(ddx, ddy) < 8) return;  // not yet clear which way
          // sideways (a swipe between features) or upwards: this gesture is not ours
          if (ddy <= 0 || Math.abs(ddx) * 1.2 > ddy) { sy = null; return; }
          if (sc.scrollTop > 0) { riding = true; sy = y; return; }
          pulling = true; sy = y; start();
        }
      }
      if (e.cancelable) e.preventDefault();
      set(y - sy);
    }, { passive: false });
    const end = () => { if (pulling) { pulling = false; finish(); } sy = null; riding = false; };
    sc.addEventListener("touchend", end); sc.addEventListener("touchcancel", end);
  }
}
// A sheet's way out, shared: on a phone down off the screen (or, pulled down, just the dim fading), on a wide screen a short
// drop and fade toward where it came from. The dim fades with it. done() once it is gone.
function hscSheetOut(mi, sheet, how, done, ms) {
  if (!sheet.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
  const dragged = how === "drag", phone = matchMedia("(max-width:600px)").matches;
  mi.classList.remove("in"); mi.style.pointerEvents = "none"; sheet.style.animation = "none";
  const D = dragged ? (ms || 220) : phone ? 300 : 200;
  const from = getComputedStyle(mi).backgroundColor;
  mi.animate(phone ? [{ backgroundColor: from }, { backgroundColor: "rgba(0,0,0,0)" }]
    : [{ backgroundColor: from, backdropFilter: "blur(4px)" }, { backgroundColor: "rgba(0,0,0,0)", backdropFilter: "blur(0px)" }],
    { duration: D, easing: "ease-out", fill: "forwards" });
  if (!dragged) {
    const lift = parseFloat(getComputedStyle(sheet).getPropertyValue("--lift")) || 28;
    sheet.style.willChange = "transform";
    sheet.animate(phone ? [{ transform: getComputedStyle(sheet).transform === "none" ? "translate3d(0,0,0)" : getComputedStyle(sheet).transform }, { transform: "translate3d(0, 100%, 0)" }]
      : [{ transform: "none", opacity: 1 }, { transform: `translateY(${lift < 0 ? -16 : 16}px)`, opacity: 0 }],
      { duration: D, easing: phone ? "cubic-bezier(.32,.72,0,1)" : "cubic-bezier(.4,0,1,1)", fill: "forwards" });
  }
  setTimeout(done, D);
}
// Bring an element's children in line with another's without rebuilding what didn't change, so icons, drawings and
// graphs don't flash when one value updates
function hscMorph(from, to) {
  const a = [...from.childNodes], b = [...to.childNodes];
  b.forEach((nw, i) => {
    const old = a[i];
    if (!old) return from.appendChild(nw);
    if (old.nodeType !== nw.nodeType || old.nodeName !== nw.nodeName) return from.replaceChild(nw, old);
    if (old.nodeType !== 1) { if (old.nodeValue !== nw.nodeValue) old.nodeValue = nw.nodeValue; return; }
    for (const at of [...old.attributes]) if (!nw.hasAttribute(at.name)) old.removeAttribute(at.name);
    for (const at of [...nw.attributes]) if (old.getAttribute(at.name) !== at.value) old.setAttribute(at.name, at.value);
    if (!old.localName.includes("-")) hscMorph(old, nw);  // a custom element (ha-icon…) draws its own insides
    if ((old.nodeName === "INPUT" || old.nodeName === "SELECT") && old !== (old.getRootNode().activeElement) && old.value !== nw.value) old.value = nw.value;
  });
  for (let i = b.length; i < a.length; i++) a[i].remove();
}
