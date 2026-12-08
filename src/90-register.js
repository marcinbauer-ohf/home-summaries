if (!customElements.get("kind-device-grid")) customElements.define("kind-device-grid", d01Patch(KindDeviceGrid));
if (!customElements.get("control-gallery")) customElements.define("control-gallery", ControlGallery);
if (!customElements.get("area-device-grid")) customElements.define("area-device-grid", d01Patch(AreaDeviceGrid));

if (!customElements.get("home-summary-card")) customElements.define("home-summary-card", d01Patch(HomeSummaryCard));
if (!customElements.get("area-summary-card")) customElements.define("area-summary-card", d01Patch(AreaSummaryCard));
if (!customElements.get("area-summary-grid")) customElements.define("area-summary-grid", d01Patch(AreaSummaryGrid));
window.customCards = window.customCards || [];
window.customCards.push(
  { type: "home-summary-card", name: "Home summary", description: "Summaries of the whole home: category over value." },
  { type: "area-summary-card", name: "Area summary", description: "An area with its share of the home summaries: state over count." }
);
