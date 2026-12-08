// Devices Home Assistant found on the network but nobody has added yet (admins only)
// Example discoveries for trying the layout. They only exist in this card: nothing is added to Home Assistant.
const SIMULATED_FLOWS = [
  { handler: "hue", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Hue Bridge" } } },
  { handler: "shelly", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Shelly Plus 1PM" } } },
  { handler: "cast", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Kitchen speaker" } } },
  { handler: "esphome", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Air quality sensor" } } },
  { handler: "matter", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Eve Energy" } } },
  { handler: "sonos", simulated: true, context: { source: "ssdp", title_placeholders: { name: "Sonos Era 100" } } },
];
class DiscoveredDevicesCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._flows = null; }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  connectedCallback() { this._timer = setInterval(() => this._load(), 60000); }
  disconnectedCallback() { clearInterval(this._timer); }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._load();
  }
  async _load() {
    const hass = this._hass;
    if (!hass || !hass.user || !hass.user.is_admin) { this._flows = []; this._render(); return; }
    try {
      const flows = await hass.callWS({ type: "config_entries/flow/progress" });
      this._flows = flows.filter((f) => f.context && !["user", "reauth", "reconfigure", "import"].includes(f.context.source));
    } catch (e) { this._flows = []; }
    if (this._config.simulate) this._flows = this._flows.concat(SIMULATED_FLOWS);
    this._render();
  }
  _render() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const flows = this._flows || [];
    this.style.display = flows.length ? "" : "none";
    const hass = this._hass;
    const title = (d) => (hass.localize && hass.localize(`component.${d}.title`)) || d.replace(/_/g, " ");
    this.shadowRoot.innerHTML = `
      <style>${COLLAPSE_CSS}${D01_CSS}
        :host { display:block; container-type:inline-size; }
        .title { display:flex; align-items:baseline; gap:8px; margin:0 4px 10px; font-size:16px; color: var(--primary-text-color); }
        .title .c { font-size:14px; color: var(--secondary-text-color); }
        .hint { margin:-6px 4px 12px; font-size:14px; color: var(--secondary-text-color); }
        .grid { display:grid; gap:12px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
        @container (min-width: 600px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @container (min-width: 860px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
        @container (min-width: 1150px) { .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
        .tile { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; padding:10px; min-height:56px; min-width:0;
                border-radius: var(--ha-card-border-radius, 12px); background: var(--ha-card-background, var(--card-background-color, #fff));
                border: 1px dashed var(--primary-color, #009ac7); }
        .tile:hover, .tile:focus-visible { background: rgba(var(--rgb-primary-color, 0,154,199), .06); }
        .ic { width:36px; height:36px; border-radius:10px; flex:none; display:flex; align-items:center; justify-content:center; overflow:hidden;
              background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
        .ic img { width:24px; height:24px; object-fit:contain; }
        .t { flex:1; min-width:0; }
        .n { font-size:14px; font-weight:500; line-height:20px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .s { font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .add { font-size:13px; font-weight:500; color: var(--primary-color, #009ac7); padding:4px 10px; border-radius:999px;
               background: rgba(var(--rgb-primary-color, 0,154,199), .12); flex:none; }
      </style>
      <div class="grid"></div>`;
    const grid = this.shadowRoot.querySelector(".grid");
    this.shadowRoot.insertBefore(collapsibleHeader(this, this._config.title || "Discovered", flows.length,
      this._config.hint || "Found on your network. Add them to use them in Home Assistant.", "discovered"), grid);
    for (const f of flows) {
      const name = (f.context.title_placeholders && (f.context.title_placeholders.name || f.context.title_placeholders.model)) || title(f.handler);
      const b = document.createElement("button");
      b.className = "tile";
      b.innerHTML = `<div class="ic"><img alt="" referrerpolicy="no-referrer"></div><div class="t"><div class="n"></div><div class="s"></div></div><span class="add">Add</span>`;
      b.querySelector("img").src = `https://brands.home-assistant.io/_/${encodeURIComponent(f.handler)}/icon.png`;
      b.querySelector("img").addEventListener("error", (e) => { e.target.replaceWith(Object.assign(document.createElement("ha-icon"), { icon: "mdi:devices" })); });
      b.querySelector(".n").textContent = name;
      b.querySelector(".s").textContent = title(f.handler);
      if (f.simulated) b.title = "Example discovery for this prototype";
      b.addEventListener("click", () => {
        if (f.simulated) { openSummaryDialog(this, hass, name, "Example discovery: nothing to add", [], COLOR.security, "mdi:devices"); return; }
        history.pushState(null, "", "/config/integrations/dashboard");
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      });
      grid.appendChild(b);
    }
  }
}
if (!customElements.get("discovered-devices-card")) customElements.define("discovered-devices-card", d01Patch(DiscoveredDevicesCard));
