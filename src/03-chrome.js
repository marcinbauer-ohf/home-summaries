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
  @media (max-width:870px) { div:not(.edit-mode) > hui-view-container { padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 96px) !important; } }`;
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
// The bottom bar on a phone, in place of Home Assistant's top bar: a floating glass capsule with the dashboard's places
// (its views, and All devices when there is one) and a round Add button beside it, as on iOS. The rest is tucked away:
// swiping the bar up, pressing a place a little longer, or tapping the small lip on its top edge grows the capsule upward
// into a sheet (search or ask, notifications, edit, the menu) with the places still along its foot.
// Scrolling down shrinks the bar to the place you are on; scrolling up brings it back. Search, Assist, Add and Edit
// press the hidden top bar's own buttons; notifications and the menu ask Home Assistant's shell.
let hscBar = null;
const HSC_BAR_CSS = `
  :host { position:fixed; left:0; right:0; bottom:0; z-index:8; display:none; pointer-events:none; padding:0 14px calc(env(safe-area-inset-bottom, 0px) + 10px);
          font-family: -apple-system, BlinkMacSystemFont, var(--ha-font-family-body, Roboto, sans-serif); -webkit-tap-highlight-color: transparent; }
  @media (max-width:870px) { :host(:not([editing])) { display:block; } }
  button { all:unset; box-sizing:border-box; cursor:pointer; }
  :focus-visible { outline:2px solid var(--primary-color, #007aff); outline-offset:2px; }
  .scrim { position:fixed; inset:0; background: rgba(0,0,0,.22); opacity:0; pointer-events:none; transition: opacity .3s; }
  .open .scrim, :host([open]) .scrim { opacity:1; pointer-events:auto; }
  .bar { position:relative; display:flex; align-items:flex-end; gap:10px; max-width:520px; margin:0 auto; }
  .glass { pointer-events:auto; box-sizing:border-box; color: var(--primary-text-color, #1c1c1e);
           background: color-mix(in srgb, var(--card-background-color, #fff) 58%, transparent);
           -webkit-backdrop-filter: blur(22px) saturate(190%); backdrop-filter: blur(22px) saturate(190%);
           border: .5px solid color-mix(in srgb, #fff 55%, transparent);
           box-shadow: 0 10px 34px rgba(0,0,0,.16), 0 1px 2px rgba(0,0,0,.06), inset 0 1px 0 color-mix(in srgb, #fff 50%, transparent); }
  /* the capsule; open, it grows upward into the sheet and its glass thickens */
  .dock { flex:1 1 auto; min-width:0; display:grid; grid-template-rows:0fr auto; border-radius:31px; overflow:hidden;
          transition: grid-template-rows .34s cubic-bezier(.2,.8,.2,1), border-radius .34s, background-color .34s; }
  :host([open]) .dock { grid-template-rows:1fr auto; border-radius:30px; background: color-mix(in srgb, var(--card-background-color, #fff) 80%, transparent); }
  /* you, in the top right corner, always there */
  .me { position:fixed; top: calc(env(safe-area-inset-top, 0px) + 12px); right:14px; width:40px; height:40px; border-radius:50%; overflow:hidden; display:grid; place-items:center;
        font-size:15px; font-weight:600; background-size:cover; background-position:center; }
  .me.pic { border-color: color-mix(in srgb, #fff 80%, transparent); }
  .me:active { transform: scale(.94); }
  .dock { position:relative; }
  .sheet { min-height:0; overflow:hidden; }
  /* the way to the rest: a faint lip on the capsule's top edge (and a swipe up, or a longer press) */
  .lip { position:absolute; left:50%; top:0; width:64px; height:16px; margin-left:-32px; display:grid; place-items:center; }
  .lip::before { content:""; width:28px; height:4px; border-radius:2px; background: color-mix(in srgb, var(--primary-text-color, #000) 18%, transparent); transition: width .2s, background-color .2s; }
  .lip:hover::before, .lip:focus-visible::before { width:36px; background: color-mix(in srgb, var(--primary-text-color, #000) 32%, transparent); }
  :host([open]) .lip, .compact .lip { display:none; }
  .tabs { touch-action:none; }
  .sheet .in { padding:8px 8px 4px; opacity:0; transform: translateY(12px); transition: opacity .2s, transform .34s cubic-bezier(.2,.8,.2,1); }
  :host([open]) .sheet .in { opacity:1; transform:none; transition-delay:.06s; }
  .grab { width:36px; height:5px; margin:2px auto 8px; border-radius:3px; background: color-mix(in srgb, var(--primary-text-color, #000) 22%, transparent); touch-action:none; }
  .row { display:flex; align-items:center; gap:12px; width:100%; min-height:56px; padding:6px 10px; border-radius:20px; font-size:16px; font-weight:500; --mdc-icon-size:22px; }
  .row:active, .row:hover { background: color-mix(in srgb, var(--primary-text-color, #000) 6%, transparent); }
  .row .ic { flex:none; display:grid; place-items:center; width:40px; height:40px; border-radius:50%; background: color-mix(in srgb, var(--primary-text-color, #000) 7%, transparent); }
  .row .lb { flex:1; min-width:0; } .row .lb small { display:block; font-size:13px; font-weight:400; color: var(--secondary-text-color, #8e8e93); }
  .row .end { flex:none; display:grid; place-items:center; width:40px; height:40px; border-radius:50%; color: var(--primary-color, #007aff); }
  .row .end:active { background: color-mix(in srgb, var(--primary-color, #007aff) 14%, transparent); }
  .badge { flex:none; min-width:22px; height:22px; padding:0 7px; box-sizing:border-box; border-radius:11px; display:grid; place-items:center; font-size:13px; font-weight:600;
           background: var(--primary-color, #007aff); color: var(--text-primary-color, #fff); }
  .sep { height:.5px; margin:4px 12px; background: color-mix(in srgb, var(--primary-text-color, #000) 12%, transparent); }
  .tabs { display:flex; height:62px; padding:4px; box-sizing:border-box; }
  .tab { flex:1 1 0; min-width:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1px; border-radius:27px;
         font-size:10px; font-weight:600; line-height:12px; letter-spacing:.01em; --mdc-icon-size:24px; transition: background-color .2s, color .2s; }
  .tab span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; padding:0 4px; }
  .tab[aria-current=page] { color: var(--primary-color, #007aff); background: color-mix(in srgb, var(--primary-text-color, #000) 8%, transparent); }
  .tab[aria-expanded=true] { color: var(--primary-color, #007aff); }
  .tab:active, .round:active { transform: scale(.94); }
  .round { flex:none; display:grid; place-items:center; width:62px; height:62px; border-radius:50%; --mdc-icon-size:26px; overflow:hidden;
           transition: width .3s cubic-bezier(.2,.8,.2,1), height .3s, opacity .2s, margin .3s; }
  :host([open]) .round { width:0; opacity:0; margin-left:-10px; border-width:0; pointer-events:none; }
  /* scrolled down: only the place you are on, smaller */
  .compact .dock { flex:0 0 auto; } .compact .tabs { height:50px; padding:3px; }
  .compact .tab:not([aria-current=page]), .compact .tab span { display:none; }
  .compact .tab { width:44px; flex:none; background:none; }
  .compact .round { width:50px; height:50px; }
  .compact { justify-content:space-between; }
  @media (prefers-reduced-motion: reduce) { .dock, .round, .sheet .in, .scrim { transition:none; } }`;
function hscTabbar(root) {
  if (!root) { if (hscBar) { hscBar.el.remove(); hscBar.off(); hscBar = null; } return; }
  if (hscBar && hscBar.root === root && hscBar.el.isConnected) return hscBar.draw();
  if (hscBar) { hscBar.el.remove(); hscBar.off(); }
  const el = document.createElement("hsc-tabbar"), sh = el.attachShadow({ mode: "open" });
  sh.innerHTML = `<style>${HSC_BAR_CSS}</style><div class="scrim" data-act="close"></div>
    <nav class="bar" aria-label="Dashboard"><div class="dock glass"><div class="sheet"><div class="in" role="menu"><div class="grab" aria-hidden="true"></div><div class="items"></div></div></div>
      <div class="tabs" role="tablist"></div><button class="lip" data-act="more" aria-label="More: search, notifications, menu" aria-haspopup="menu"></button></div>
    <button class="me glass" data-act="profile" aria-label="Your profile" title="Your profile"></button>
    <button class="round glass" data-act="add" aria-label="Add" title="Add device or service"><ha-icon icon="mdi:plus"></ha-icon></button></nav>`;
  document.body.appendChild(el);
  const $ = (q) => sh.querySelector(q);
  const base = () => (root.route && root.route.prefix) || "/" + location.pathname.split("/")[1];
  const views = () => ((root.lovelace && root.lovelace.config && root.lovelace.config.views) || []);
  const places = () => {
    const vs = views(), out = vs.filter((v) => !v.subview).map((v, i) => ({ path: v.path || String(i), title: v.title || "Home", icon: v.icon || (i === 0 ? "mdi:home" : "mdi:view-dashboard-outline") }));
    if (vs.some((v) => v.path === "all-devices")) out.push({ path: "all-devices", title: "Devices", icon: "mdi:devices" });
    return out;
  };
  // the place a page belongs to: itself, or for a subview (a room, a kind) the view it goes back to
  const here = (ps) => {
    const seg = location.pathname.split("/")[2] || (ps[0] && ps[0].path);
    if (ps.some((p) => p.path === seg)) return seg;
    const v = views().find((x) => x.path === seg), back = v && v.back_path && v.back_path.split("/").pop();
    return ps.some((p) => p.path === back) ? back : ps[0] && ps[0].path;
  };
  const headerBtn = (re) => [...(root.shadowRoot ? root.shadowRoot.querySelectorAll(".header ha-icon-button, .header ha-menu-button, .header ha-button") : [])].find((b) => re.test(b.label || b.getAttribute("label") || b.textContent || ""));
  // how many notifications Home Assistant's sidebar shows
  const unread = () => {
    try { const main = document.querySelector("home-assistant").shadowRoot.querySelector("home-assistant-main"), sb = main.shadowRoot.querySelector("ha-sidebar");
      const b = sb && sb.shadowRoot && sb.shadowRoot.querySelector(".notifications .badge, .notification-badge, ha-sidebar-notifications .badge");
      return b ? parseInt(b.textContent, 10) || 0 : 0; } catch (e) { return 0; }
  };
  let open = false;
  const fire = (name) => root.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  const draw = () => {
    el.toggleAttribute("editing", !!(root.lovelace && root.lovelace.editMode));
    el.toggleAttribute("open", open); $(".lip").setAttribute("aria-expanded", String(open));
    const ps = places(), cur = here(ps);
    const tabs = ps.map((p) => `<button class="tab" role="tab" data-go="${p.path}" aria-current="${p.path === cur && !open ? "page" : "false"}" aria-label="${p.title}"><ha-icon icon="${p.icon}"></ha-icon><span>${p.title}</span></button>`).join("")
;
    if ($(".tabs").innerHTML !== tabs) $(".tabs").innerHTML = tabs;
    { const h = root.hass, u = h && h.user, me = $(".me");
      if (u) { const p = Object.values(h.states).find((x) => x.entity_id.startsWith("person.") && x.attributes.user_id === u.id), pic = p && p.attributes.entity_picture;
        const ini = (u.name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase(), key = pic || ini;
        if (me.dataset.k !== key) { me.dataset.k = key; me.classList.toggle("pic", !!pic); me.style.backgroundImage = pic ? `url("${pic}")` : ""; me.textContent = pic ? "" : ini; }
        me.title = u.name || "Your profile"; } }
    const n = open ? unread() : 0, canEdit = !!headerBtn(/edit dashboard/i), canAssist = !!headerBtn(/assist/i);
    const items = `<button class="row" role="menuitem" data-act="search"><span class="ic"><ha-icon icon="mdi:magnify"></ha-icon></span><span class="lb">Search or ask<small>Entities, devices, settings</small></span>
        ${canAssist ? `<span class="end" data-act="assist" role="button" aria-label="Ask Assist" title="Ask Assist"><ha-icon icon="mdi:microphone-outline"></ha-icon></span>` : ""}</button>
      <button class="row" role="menuitem" data-act="notifications"><span class="ic"><ha-icon icon="mdi:bell-outline"></ha-icon></span><span class="lb">Notifications</span>${n ? `<span class="badge">${n}</span>` : ""}</button>
      <div class="sep"></div>
      ${canEdit ? `<button class="row" role="menuitem" data-act="edit"><span class="ic"><ha-icon icon="mdi:pencil-outline"></ha-icon></span><span class="lb">Edit dashboard</span></button>` : ""}
      <button class="row" role="menuitem" data-act="sidebar"><span class="ic"><ha-icon icon="mdi:menu"></ha-icon></span><span class="lb">Home Assistant menu<small>Settings, energy, other dashboards</small></span></button>`;
    if ($(".items").innerHTML !== items) $(".items").innerHTML = items;
  };
  const setOpen = (v) => { open = v; if (v) $(".bar").classList.remove("compact"); draw(); };
  sh.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act], [data-go]"); if (!t) return;
    const a = t.dataset.act;
    if (t.dataset.go) { setOpen(false); const path = `${base()}/${t.dataset.go}`; if (location.pathname !== path) { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); } else window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (a === "more") return setOpen(!open);
    e.stopPropagation(); setOpen(false);
    const press = (re) => { const b = headerBtn(re); if (b) b.click(); return !!b; };
    if (a === "add" && !press(/add to home assistant|^add/i)) { history.pushState(null, "", "/config/integrations/dashboard"); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
    if (a === "search") press(/search/i);
    if (a === "assist") press(/assist/i);
    if (a === "notifications") fire("hass-show-notifications");
    if (a === "edit") { press(/edit dashboard/i); setTimeout(draw, 300); }
    if (a === "sidebar") fire("hass-toggle-menu");
    if (a === "profile") { history.pushState(null, "", "/profile/general"); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
  });
  // swipe the bar up, or hold a place a little longer: the sheet
  let gy = null, gx = 0, held = null, swallow = false;
  const tabsEl = $(".tabs");
  tabsEl.addEventListener("pointerdown", (e) => { if (open) return; gy = e.clientY; gx = e.clientX; clearTimeout(held);
    held = setTimeout(() => { if (gy !== null) { swallow = true; gy = null; if (navigator.vibrate) navigator.vibrate(8); setOpen(true); } }, 480); });
  tabsEl.addEventListener("pointermove", (e) => { if (gy === null) return; const dy = e.clientY - gy, dx = e.clientX - gx;
    if (Math.abs(dx) > 12 || dy > 12) { clearTimeout(held); }
    if (dy < -22 && Math.abs(dy) > Math.abs(dx)) { clearTimeout(held); gy = null; swallow = true; setOpen(true); } });
  const endG = () => { clearTimeout(held); gy = null; };
  tabsEl.addEventListener("pointerup", endG); tabsEl.addEventListener("pointercancel", endG); tabsEl.addEventListener("pointerleave", endG);
  tabsEl.addEventListener("click", (e) => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  tabsEl.addEventListener("contextmenu", (e) => e.preventDefault());
  // the sheet closes by dragging its handle down, as the other sheets do
  if (typeof hscSheetDrag === "function") hscSheetDrag($(".dock"), [$(".grab")], () => { $(".dock").style.transform = ""; $(".dock").style.transition = ""; setOpen(false); });
  const onKey = (e) => { if (open && e.key === "Escape") setOpen(false); };
  let lastY = window.scrollY;
  const onScroll = () => { if (open) return; const y = window.scrollY, nav = $(".bar"); if (Math.abs(y - lastY) < 6) return; nav.classList.toggle("compact", y > lastY && y > 80); lastY = y; };
  const onLoc = () => { lastY = window.scrollY; $(".bar").classList.remove("compact"); open = false; setTimeout(draw, 0); };
  window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("location-changed", onLoc); window.addEventListener("popstate", onLoc); document.addEventListener("keydown", onKey);
  const tick = setInterval(draw, 1000);  // edit mode, the views and the count can change under us
  hscBar = { root, el, draw, off: () => { clearInterval(tick); window.removeEventListener("scroll", onScroll); window.removeEventListener("location-changed", onLoc); window.removeEventListener("popstate", onLoc); document.removeEventListener("keydown", onKey); } };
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
  let y0 = null, dy = 0, t0 = 0;
  const phone = () => matchMedia("(max-width:600px)").matches;
  const finish = () => {
    const speed = dy / Math.max(1, Date.now() - t0);
    sheet.style.transition = "transform .2s cubic-bezier(.2,.8,.2,1)";
    if (dy > 120 || (dy > 30 && speed > 0.6)) { sheet.style.transform = "translateY(100%)"; setTimeout(() => close(true), 180); }
    else sheet.style.transform = "";
  };
  const down = (e) => {
    if (!phone() || (e.target.closest && e.target.closest("button, input, select, a"))) return;
    y0 = e.clientY; dy = 0; t0 = Date.now(); sheet.style.transition = "none";
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
  };
  const move = (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; };
  const up = () => { if (y0 === null) return; y0 = null; finish(); };
  for (const h of handles) {
    if (!h) continue;
    h.classList.add("hsc-dragzone");
    h.addEventListener("pointerdown", down); h.addEventListener("pointermove", move);
    h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up);
  }
  // the content too: pulling down while it is scrolled to the top drags the sheet instead of scrolling
  for (const s of scrollers) {
    if (!s) continue;
    let sy = null, pulling = false;
    s.addEventListener("touchstart", (e) => {
      const t = e.target;
      sy = phone() && e.touches.length === 1 && !(t.closest && t.closest("input, select, textarea, .mi-graph, .mi-pop, .es-menu")) ? e.touches[0].clientY : null; pulling = false;
    }, { passive: true });
    s.addEventListener("touchmove", (e) => {
      if (sy === null) return;
      const y = e.touches[0].clientY;
      if (!pulling) {
        if (s.scrollTop > 0 || y - sy < 0) { if (y - sy < -4) sy = null; return; }
        if (y - sy < 8) return;
        pulling = true; sy = y; dy = 0; t0 = Date.now(); sheet.style.transition = "none";
      }
      e.preventDefault();
      dy = Math.max(0, y - sy); sheet.style.transform = `translateY(${dy}px)`;
    }, { passive: false });
    const end = () => { if (pulling) { pulling = false; finish(); } sy = null; };
    s.addEventListener("touchend", end); s.addEventListener("touchcancel", end);
  }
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
