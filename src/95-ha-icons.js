// ---------------------------------------------------------------------------
// Redrawn icons (github.com/marcinbauer-ohf/ha-icons), loaded from its published build.
// Registers the icon sets "hai:" (filled) and "hais:" (stroked) for any card, and swaps
// mdi: icons for the redrawn ones inside these prototype cards only.
const HAI_BASE = "https://marcinbauer-ohf.github.io/ha-icons/";
const HAI = { filled: null, stroked: null, aliases: null, loading: null, pending: new Set() };
function haiLoad() {
  if (!HAI.loading) {
    const get = (f) => fetch(HAI_BASE + f, { cache: "force-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    HAI.loading = Promise.all([get("filled.json"), get("outline-aliases.json")]).then(([filled, aliases]) => {
      HAI.filled = filled; HAI.aliases = aliases;
      for (const el of HAI.pending) if (el.isConnected) { haiSwap(el); el.requestUpdate && el.requestUpdate(); }
      HAI.pending.clear();
    });
  }
  return HAI.loading;
}
async function haiStroked() {
  if (!HAI.stroked) HAI.stroked = await fetch(HAI_BASE + "stroked.json", { cache: "force-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return HAI.stroked;
}
window.customIcons = window.customIcons || {};
window.customIcons.hai = {
  getIcon: async (name) => { await haiLoad(); const d = HAI.filled[name]; return d ? { path: d } : undefined; },
  getIconList: async () => { await haiLoad(); return Object.keys(HAI.filled).map((name) => ({ name })); },
};
window.customIcons.hais = {
  getIcon: async (name) => { const s = await haiStroked(); const d = s[name]; return d ? { path: d } : undefined; },
  getIconList: async () => { const s = await haiStroked(); return Object.keys(s).map((name) => ({ name })); },
};
const HAI_SCOPE = new Set(["home-summary-card", "area-summary-card", "area-summary-grid", "area-device-grid",
  "favorite-devices-card", "discovered-devices-card", "hsc-dialog-root", "hsc-kind-root", "kind-device-grid", "hsc-tabbar", "control-gallery"]);
// Dashboards that hold these cards: there every icon on the page is swapped, the built-in
// heading and shortcut cards included (a floor heading sits next to the area cards)
const HAI_DASH = new Set();
const haiDash = () => location.pathname.split("/")[1] || "";
function haiDeep(root, out) {
  for (const n of root.querySelectorAll("*")) { if (n.localName === "ha-icon") out.push(n); if (n.shadowRoot) haiDeep(n.shadowRoot, out); }
  return out;
}
function haiSweep() {
  const run = () => { for (const el of haiDeep(document.body, [])) if (haiInScope(el)) { const was = el.icon; haiSwap(el); if (el.icon !== was && el.requestUpdate) el.requestUpdate(); } };
  haiLoad().then(() => { run(); setTimeout(run, 600); });
}
function haiInScope(el) {
  let n = el;
  for (let i = 0; i < 30 && n; i++) {
    const host = n.getRootNode && n.getRootNode().host;
    if (!host) return false;
    if (HAI_SCOPE.has(host.localName)) {
      const d = haiDash();
      if (d && !HAI_DASH.has(d) && location.pathname.split("/").length > 2) { HAI_DASH.add(d); haiSweep(); }
      return true;
    }
    if (host.localName === "ha-panel-lovelace") return HAI_DASH.has(haiDash());
    n = host;
  }
  return false;
}
// mdi:name -> hai:name (filled), or hais:base for an "-outline" icon that the set draws as its stroked variant
// An icon inside an element marked hai-stroked (a reading, or something off) takes the stroked drawing
function haiWantsStroked(el) {
  let n = el;
  for (let i = 0; i < 4 && n; i++) {
    if (n.closest && n.closest("[hai-stroked]")) return true;
    const h = n.getRootNode && n.getRootNode().host; if (!h) return false; n = h;
  }
  return false;
}
function haiSwap(el) {
  const icon = el.icon;
  if (typeof icon !== "string" || !icon.startsWith("mdi:")) return;
  const name = icon.slice(4);
  if (haiWantsStroked(el)) {
    const base = (HAI.aliases && HAI.aliases[name]) || name.replace(/-outline$/, "");
    if (!HAI.stroked) {
      HAI.pending.add(el);
      haiStroked().then(() => { for (const e of HAI.pending) if (e.isConnected) { haiSwap(e); e.requestUpdate && e.requestUpdate(); } HAI.pending.clear(); });
      return;
    }
    if (HAI.stroked[base]) { el.icon = "hais:" + base; return; }
  }
  if (HAI.filled && HAI.filled[name]) el.icon = "hai:" + name;
  else if (HAI.aliases && HAI.aliases[name]) el.icon = "hais:" + HAI.aliases[name];
  else if (name.endsWith("-outline")) {
    // an outline icon with no alias still has a stroked drawing under its base name
    const base = name.slice(0, -8);
    if (HAI.stroked) { if (HAI.stroked[base]) el.icon = "hais:" + base; }
    else haiStroked().then(() => { if (el.isConnected && el.icon === icon && HAI.stroked[base]) { el.icon = "hais:" + base; el.requestUpdate && el.requestUpdate(); } });
  }
}
customElements.whenDefined("ha-icon").then(() => {
  const proto = customElements.get("ha-icon").prototype;
  if (proto.__haiPatched) return;
  proto.__haiPatched = true;
  const orig = proto.willUpdate;
  proto.willUpdate = function (changed) {
    if (haiInScope(this)) {
      if (HAI.filled) haiSwap(this);
      else { HAI.pending.add(this); haiLoad(); }
    }
    return orig ? orig.call(this, changed) : undefined;
  };
});
haiLoad();
