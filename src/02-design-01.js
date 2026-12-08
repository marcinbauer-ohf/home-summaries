// Design 01 (github.com/mbb365/design-01): when its plugin is on the page, these cards follow the rules switched on there.
// The plugin writes its active rules as variables into <style id="design-01">; each card gets d01="cards colours …" to match.
const D01_KEYS = { cards: "--ha-card-border-radius:", colours: "--ha-icon-rest-fill:", grid: "--ha-section-grid-column-gap:",
  tiles: "--ha-tile-border-radius:", icons: "--ha-tile-icon-border-radius:" };
const d01Hosts = new Set();
const d01Read = () => { const st = document.getElementById("design-01"); const t = (st && st.textContent) || "";
  return Object.keys(D01_KEYS).filter((k) => t.includes(D01_KEYS[k])).join(" "); };
let d01On = d01Read();
const d01Mark = (h) => { if ((h.getAttribute("d01") || "") !== d01On) { if (d01On) h.setAttribute("d01", d01On); else h.removeAttribute("d01"); } };
new MutationObserver(() => {
  const k = d01Read(); if (k === d01On) return;
  d01On = k;
  for (const h of d01Hosts) { if (h.isConnected) d01Mark(h); else d01Hosts.delete(h); }
}).observe(document.head, { childList: true, subtree: true, characterData: true });
function d01Patch(C) {
  const orig = C.prototype.connectedCallback;
  C.prototype.connectedCallback = function () {
    d01Hosts.add(this); d01Mark(this);
    // a card fades in when its page opens (going into a room or back home); one inside another card fades with it
    const outer = this.getRootNode() && this.getRootNode().host;
    if (!(outer && d01Hosts.has(outer)) && this.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      this.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
    // a new main entity for a device: draw again
    if (!this._hscPrefs) this._hscPrefs = () => { if (this._hass) { this._sig = null; this.hass = this._hass; } };
    window.addEventListener("hsc-prefs", this._hscPrefs);
    if (orig) return orig.call(this);
  };
  const origOff = C.prototype.disconnectedCallback;
  C.prototype.disconnectedCallback = function () {
    if (this._hscPrefs) window.removeEventListener("hsc-prefs", this._hscPrefs);
    if (origOff) return origOff.call(this);
  };
  return C;
}
const D01_CSS = `
  /* Cards: corner 36, hairline edge. Area cards pad 12 so the 24 well nests in the 36 corner. */
  :host([d01~="cards"]) ha-card { border-radius: var(--ha-card-border-radius, 36px); border-width: var(--ha-card-border-width, 0.4px); }
  :host([d01~="cards"]) ha-card:has(> .body) { padding:12px; }
  :host([d01~="cards"]) .fade { border-radius: 0 var(--ha-card-border-radius, 36px) var(--ha-card-border-radius, 36px) 0; }
  /* Colours: summaries get the grey chip with the icon in its colour, darkened toward the text so it reads */
  :host([d01~="colours"]) .sum .chip, :host([d01~="colours"]) .item .chip { width:32px; height:32px; border-radius:12px; background: var(--ha-icon-rest-fill); --mdc-icon-size:20px; }
  :host([d01~="colours"]) .chip ha-icon { color: color-mix(in srgb, currentColor 72%, var(--primary-text-color)); }
  :host([d01~="colours"]) .sum { padding:6px 12px 6px 6px; gap:8px; }
  /* Grid: 16 between cards */
  :host([d01~="grid"]) .grid, :host([d01~="grid"]) .dgrid { gap: var(--ha-section-grid-column-gap, 16px); }
  /* Icon buttons: icon boxes 40, corner 16 */
  :host([d01~="icons"]) .ic, :host([d01~="icons"]) .dic { width:40px; height:40px; border-radius: var(--ha-tile-icon-border-radius, 16px); }
  /* Tile layout: one-row tiles corner 24, padding 8; device tiles with controls corner 28, padding 16; no edge line */
  :host([d01~="tiles"]) .tile { border-radius: var(--ha-tile-border-radius, 24px); padding:8px; border-color: transparent; }
  :host([d01~="tiles"]) .dcard { border-radius: var(--ha-tile-border-radius-tall, 28px); padding:16px; border-color: transparent; }
`;
