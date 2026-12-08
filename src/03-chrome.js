// ---------------------------------------------------------------------------
// The page around the cards.
//
// The top bar: a card with hide_header hides Home Assistant's bar on its dashboard (not in edit mode, not on a phone,
// where the bar holds the menu). Every card asking for it keeps it hidden; it comes back when the last one leaves the page.
// The version: when the dashboard resource points to a newer build than this page runs, a pill at the top says so.

const HSC_HEADER = new Set();
let hscHeaderRoot = null, hscHeaderT = 0;
const HSC_HEADER_CSS = `
  div:not(.edit-mode):not(.narrow) > .header { display:none !important; }
  div:not(.edit-mode):not(.narrow) > hui-view-container:not(.has-tab-bar) { padding-top: calc(var(--safe-area-inset-top, 0px) + var(--view-container-padding-top, 0px)) !important; }`;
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
  }, hide ? 0 : 400);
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
function hscSheetDrag(sheet, handles, close) {
  let y0 = null, dy = 0, t0 = 0;
  const phone = () => matchMedia("(max-width:600px)").matches;
  const down = (e) => {
    if (!phone() || (e.target.closest && e.target.closest("button, input, select, a"))) return;
    y0 = e.clientY; dy = 0; t0 = Date.now(); sheet.style.transition = "none";
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
  };
  const move = (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; };
  const up = () => {
    if (y0 === null) return;
    const speed = dy / Math.max(1, Date.now() - t0); y0 = null;
    sheet.style.transition = "transform .2s cubic-bezier(.2,.8,.2,1)";
    if (dy > 120 || (dy > 30 && speed > 0.6)) { sheet.style.transform = "translateY(100%)"; setTimeout(() => close(true), 180); }
    else sheet.style.transform = "";
  };
  for (const h of handles) {
    if (!h) continue;
    h.classList.add("hsc-dragzone");
    h.addEventListener("pointerdown", down); h.addEventListener("pointermove", move);
    h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up);
  }
}
