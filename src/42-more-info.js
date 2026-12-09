// ---------------------------------------------------------------------------
// The more-info sheet a device card opens (from ha-icons' dashboard prototype): Home Assistant's more-info dialog, for a device.
// Header: the area and the device. Body: the picked entity, in one of three views picked at the bottom: its control
// (or its reading, when it only reports), its history, its settings. Under the body, one chip per entity: the main one
// first, pinned and filled; the others scroll past it, stroked. The sheet keeps its size and only the body scrolls,
// so browsing entities and views never moves it.
const MI_GREY = "color-mix(in srgb, var(--primary-text-color, #212121) 40%, var(--card-background-color, #fff))";
const MI_OFF = new Set(["off", "closed", "idle", "standby", "unavailable", "unknown", "docked", "paused", "not_home", "none", "clear"]);
// a level the sheet can slide: lights that dim, fans with speeds, covers with a position, numbers
function miLevel(st) {
  const d = domainOf(st.entity_id), a = st.attributes;
  if (d === "light") return (a.supported_color_modes || []).some((m) => m !== "onoff") ? "light" : null;
  if (d === "fan") return typeof a.percentage === "number" || (a.supported_features & 1) ? "fan" : null;
  if (d === "cover") return typeof a.current_position === "number" ? "cover" : null;
  if (d === "number" || d === "input_number") return "number";
  return null;
}
function miKind(st) {
  const d = domainOf(st.entity_id);
  if (st.state === "unavailable") return "reading";
  if (miLevel(st)) return "level";
  if (["light", "switch", "fan", "input_boolean", "siren", "humidifier"].includes(d)) return "toggle";
  if (d === "climate") return "dial";
  if (d === "lock") return "lock";
  if (d === "media_player") return "media";
  if (d === "vacuum") return "actions";
  if (d === "cover") return "cover";
  if (d === "camera") return "camera";
  if (["button", "input_button", "scene", "script"].includes(d)) return "press";
  return "reading";
}
const MI_CONTROLS = new Set(["level", "toggle", "dial", "lock", "media", "actions", "cover", "press"]);
function miLevelValue(st) {
  const a = st.attributes, k = miLevel(st);
  if (k === "light") return st.state === "on" ? Math.round(((a.brightness ?? 255) / 255) * 100) : 0;
  if (k === "fan") return st.state === "on" ? (a.percentage ?? 100) : 0;
  if (k === "cover") return a.current_position ?? 0;
  if (k === "number") { const lo = a.min ?? 0, hi = a.max ?? 100; return Math.round(((parseFloat(st.state) - lo) / (hi - lo || 1)) * 100) || 0; }
  return 0;
}
function miAgo(iso) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (!(s >= 0)) return "";
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  const d = Math.round(s / 86400); return `${d} day${d > 1 ? "s" : ""} ago`;
}
const miIcon = (n) => `<ha-icon icon="mdi:${n}"></ha-icon>`;
const miCap = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

const MI_CSS = `
  .mi { --card: var(--card-background-color, #fff); --txt: var(--primary-text-color, #212121); --sub: var(--secondary-text-color, #727272);
        --edge: var(--divider-color, rgba(0,0,0,.12)); --well: rgba(var(--rgb-primary-text-color, 0,0,0), .05);
        position:fixed; inset:0; z-index:9999; display:grid; place-items:center; background: rgba(0,0,0,.44); overflow:hidden; font-family: ${HSC_FONT}; }
  :where(.mi button) { all:unset; box-sizing:border-box; cursor:pointer; }
  .mi-sheet { --panel: var(--card); --ink: var(--txt); display:grid; grid-template-rows:auto minmax(0,1fr) auto auto; width:min(680px, calc(100% - 32px));
              height:min(720px, calc(100% - 48px)); background: var(--card); color: var(--txt); border-radius:28px; box-shadow:0 24px 64px rgba(0,0,0,.4); outline:none; overflow:hidden; }
  @media (max-width:600px) { .mi { place-items:end stretch; } .mi-sheet { position:relative; width:100%; height:90%; border-radius:28px 28px 0 0; } .mi-head { padding-top:22px; } .mi-tabs { padding-bottom:max(24px, calc(env(safe-area-inset-bottom) + 12px)) !important; } }
  .mi-body { min-height:0; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; }
  .mi-head { display:grid; grid-template-columns:auto minmax(0,1fr) auto auto auto; align-items:center; gap:4px; padding:16px 12px 4px 24px; }
  .mi-head:has(.mi-hback:not([hidden])) { padding-left:12px; }
  .mi-hback[hidden] { display:none !important; }
  /* scrolled past the control: its value rides in the header; a tap goes back up */
  .mi-hpeek { display:inline-flex !important; align-items:center; gap:4px; height:36px; padding:0 8px 0 14px; border-radius:999px; background: color-mix(in srgb, var(--state) 16%, transparent); color: var(--txt);
              font-size:15px; font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; --mdc-icon-size:18px; animation: mi-fade .15s ease-out; }
  .mi-hv { all:unset; cursor:pointer; font-weight:400; color: var(--sub); white-space:nowrap; animation: mi-fade .2s ease-out; }
  .mi-hv::before { content:" · "; white-space:pre; }
  .mi-hv:hover { color: var(--txt); } .mi-hv:focus-visible { outline:2px solid var(--txt); border-radius:4px; }
  .mi-hpeek[hidden] { display:none !important; } .mi-hpeek ha-icon { color: var(--sub); }
  .mi-head > div { grid-column:2; }
  .mi-hback[hidden] + div { margin-left:-4px; }  /* the title keeps its column when there is no back arrow */
  .mi-head h2 { margin:0; font-size:18px; font-weight:600; line-height:24px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-head small { display:block; font-size:13px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-ib { width:40px; height:40px; border-radius:50%; display:grid !important; place-items:center; color: var(--sub); --mdc-icon-size:24px; }
  .mi-ib:hover { background: var(--well); }
  /* the entities: the main one pinned at the start, the rest scroll past it */
  .mi-chips { display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; padding:12px 16px 4px 0; }
  .mi-chips::-webkit-scrollbar { display:none; }
  .mi-chips .pin { position:sticky; left:0; z-index:1; display:flex; padding:0 8px 0 16px; background: var(--card); border-right:1px solid var(--edge); }
  .mi-chip { flex:none; display:flex !important; align-items:center; gap:8px; height:48px; padding:0 14px 0 10px; border-radius:16px; border:1px solid var(--edge); --mdc-icon-size:24px; }
  .mi-chip ha-state-icon { flex:none; color: var(--sub); }
  .mi-chip.main ha-state-icon { color: var(--state); }
  .mi-chip b { display:block; font-size:13px; font-weight:600; line-height:16px; white-space:nowrap; max-width:140px; overflow:hidden; text-overflow:ellipsis; }
  .mi-chip small { display:block; font-size:12px; line-height:16px; color: var(--sub); white-space:nowrap; max-width:140px; overflow:hidden; text-overflow:ellipsis; }
  .mi-chip[aria-selected=true] { border-color: var(--txt); background: color-mix(in srgb, var(--txt) 6%, transparent); }
  .mi-chip[aria-selected=true]:not(.main) ha-state-icon { color: var(--txt); }
  .mi-body { position:relative; overflow-x:hidden; overflow-y:auto; padding:16px 20px 20px; border-bottom:1px solid var(--edge);
             display:flex; flex-direction:column; align-items:center; gap:20px; scrollbar-width:thin; }
  .mi-state { margin:0; text-align:center; }
  .mi-state b { display:block; font-size:26px; font-weight:600; line-height:32px; }
  .mi-state small { font-size:13px; color: var(--sub); }
  .mi-state .mi-big { margin:0 0 6px; }
  .mi-state .mi-big b { display:inline; font-size:inherit; line-height:inherit; }
  .mi-big { margin:0; font-size:44px; font-weight:300; line-height:1; letter-spacing:-.02em; }
  .mi-big b { font-weight:500; }
  /* controls: a tall pill for a level, a tall switch, ± for a target, round buttons, now playing */
  .pill { appearance:none; -webkit-appearance:none; writing-mode:vertical-lr; direction:rtl; width:112px; height:280px; margin:0; border-radius:32px; cursor:pointer;
          --hd: max(var(--v), 30px);  /* the handle: a short bar inside the fill, a little under its edge, never against the pill's rim */
          background: linear-gradient(to top, transparent calc(var(--hd) - 18px), var(--card) 0, var(--card) calc(var(--hd) - 13px), transparent 0) center / 36px 100% no-repeat,
                      linear-gradient(to top, var(--state) var(--v), color-mix(in srgb, var(--state) 18%, var(--card)) 0); }
  .pill::-webkit-slider-thumb { opacity:0; } .pill::-moz-range-thumb { opacity:0; }
  .pill::-webkit-slider-thumb { -webkit-appearance:none; width:44px; height:6px; border-radius:3px; background: var(--card); }
  .pill::-moz-range-thumb { width:44px; height:6px; border:0; border-radius:3px; background: var(--card); }
  .pill.bar { writing-mode:horizontal-tb; direction:ltr; width:100%; height:48px; border-radius:16px;
              background: linear-gradient(to right, transparent calc(var(--hd) - 18px), var(--card) 0, var(--card) calc(var(--hd) - 13px), transparent 0) center / 100% 22px no-repeat,
                          linear-gradient(to right, var(--state) var(--v), color-mix(in srgb, var(--state) 18%, var(--card)) 0); }
  .pill.bar::-webkit-slider-thumb { width:6px; height:24px; } .pill.bar::-moz-range-thumb { width:6px; height:24px; }
  .mi :is(.pill, .mi-switch, .mi-btn, .mi-chip, .mi-ib, .mi-tabs button):focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .mi-switch { display:flex !important; flex-direction:column; justify-content:flex-end; width:112px; height:240px; padding:8px; border-radius:32px;
               background: color-mix(in srgb, var(--state) 18%, var(--card)); }
  .mi-switch span { display:block; height:50%; border-radius:24px; background: var(--card); box-shadow:0 2px 8px rgba(0,0,0,.13); }
  .mi-switch[aria-checked=true] { justify-content:flex-start; background: var(--state); }
  .mi-row { display:flex; flex-wrap:wrap; gap:12px; justify-content:center; }
  .mi-btn { min-width:56px; height:56px; border-radius:18px; display:grid !important; place-items:center; background: color-mix(in srgb, var(--txt) 7%, transparent);
            color: var(--txt); --mdc-icon-size:24px; }
  .mi-btn.t { padding:0 18px; font-size:14px; font-weight:600; }
  .mi-btn.wide { display:flex !important; align-items:center; justify-content:flex-start; gap:8px; padding:0 16px 0 14px; font-size:14px; font-weight:600; }
  .mi-btn[aria-pressed=true] { background: var(--state); color: var(--card); }
  /* the hero: the main entity's control in the middle, the device drawn large and faint behind it on the left, cut by the edge */
  .mi-hero { position:relative; display:flex; justify-content:center; align-items:center; width:100%; height:224px; flex:none; }
  .mi-side { position:relative; display:flex; flex-direction:column; justify-content:center; align-items:stretch; gap:10px; min-width:96px; max-width:156px; height:100%; }  /* wider would run into the drawing */
  .mi-side .pill, .mi-side .mi-switch { width:96px; height:100%; }
  .mi-side .mi-big { text-align:center; font-size:52px; text-wrap:balance; line-height:1.05; }
  .mi-side .mi-big .u { display:block; margin-top:4px; font-size:17px; font-weight:400; letter-spacing:0; color: var(--sub); }
  .mi-note { font-size:13px; color: var(--sub); text-align:center; }
  /* the device, large and faint, cut by the left edge: strongest at that edge, fading out toward the control so it never sits under it.
     Centred on the control block (the hero and its rows of buttons), not the hero alone: placeStage() sets top */
  .mi-stage { position:absolute; left:calc(50% - 390px); top:50%; width:340px; height:340px; margin-top:-170px; pointer-events:none; filter:grayscale(1) contrast(1.15); opacity:.3; line-height:0;
              -webkit-mask-image: linear-gradient(90deg, #000 32%, rgba(0,0,0,.45) 56%, transparent 86%);
                      mask-image: linear-gradient(90deg, #000 32%, rgba(0,0,0,.45) 56%, transparent 86%); }
  .mi-stage .art { width:100%; height:100%; }
  .mi-cam { width:100%; aspect-ratio:16/9; border-radius:16px; object-fit:cover; background:#1b1d21; display:block; }
  /* history: a graph of a reading or a timeline of a state, then the logbook */
  .mi-h { align-self:stretch; display:flex; justify-content:space-between; align-items:baseline; margin:0; font-size:15px; font-weight:600; }
  .mi-h small { font-size:13px; font-weight:400; color: var(--sub); }
  /* a graph: fills the space it is given; pointing at it shows the value at that moment, where the current value was */
  .mi-graph { position:relative; align-self:stretch; display:flex; flex-direction:column; gap:6px; touch-action:pan-y; cursor:crosshair; }
  .mi-graph.fill { flex:1 1 auto; min-height:160px; }
  /* control views: with a chart, the chart keeps a modest height at the bottom and the reading takes the space above it, so
     the faint drawing never runs into the chart; without one, the controls sit in the middle of the space */
  :is(.mi-body, .mi-fold, .mi-solo)[data-view=graph] > .mi-hero { flex:1 0 auto; min-height:224px; height:auto; }
  :is(.mi-body, .mi-fold, .mi-solo)[data-view=graph] > .mi-graph { flex:none; }
  :is(.mi-body, .mi-fold, .mi-solo)[data-view=center] > :first-child { margin-top:auto; }
  :is(.mi-body, .mi-fold, .mi-solo)[data-view=center] > :last-child { margin-bottom:auto; }
  .mi-plot { position:relative; flex:1 1 auto; height:var(--h, 120px); min-height:var(--h, 120px); }
  .mi-graph.fill .mi-plot { height:auto; }
  .mi-chart { position:absolute; inset:0; width:100%; height:100%; display:block; overflow:visible; }
  .mi-cur { position:absolute; top:0; bottom:0; width:0; border-left:1px dashed var(--sub); opacity:0; pointer-events:none; transition: opacity .15s; }
  .mi-dot { position:absolute; width:10px; height:10px; margin:-5px 0 0 -5px; border-radius:50%; background: var(--state); box-shadow:0 0 0 3px var(--card); opacity:0; pointer-events:none; transition: opacity .15s; }
  .mi-graph.hover .mi-cur, .mi-graph.hover .mi-dot { opacity:1; }
  .mi-graph .mi-axis { margin-top:0; padding:0 2px; }
  /* the graph sits in a soft rounded well; the filled area is clipped to its rounded corners */
  .mi-graph { padding:12px 12px 8px; border-radius:20px; background: color-mix(in srgb, var(--txt) 4%, transparent); }
  .mi-chart { clip-path: inset(-2px 0 0 0 round 0 0 12px 12px); }
  .mi-range { padding:0 4px; border-radius:6px; background: color-mix(in srgb, var(--card) 70%, transparent); }
  .mi-range { position:absolute; right:0; font-size:11px; color: var(--sub); pointer-events:none; }
  .mi-range.hi { top:0; } .mi-range.lo { bottom:0; }
  [data-big], [data-note] { font-variant-numeric:tabular-nums; }
  .mi-wait { width:100%; border-radius:12px; background: var(--well); }
  .mi-tl { display:flex; gap:2px; width:100%; height:32px; border-radius:10px; overflow:hidden; background: color-mix(in srgb, var(--txt) 10%, transparent); }
  .mi-tl i { background: var(--state); } .mi-tl i.off { background: color-mix(in srgb, var(--txt) 10%, transparent); }
  .mi-axis { align-self:stretch; display:flex; justify-content:space-between; margin-top:-12px; font-size:11px; color: var(--sub); }
  .mi-seg { align-self:center; display:flex; gap:2px; padding:3px; border-radius:14px; background: var(--well); }
  .mi-seg button { min-width:52px; height:32px; padding:0 12px; border-radius:11px; font-size:13px; font-weight:600; color: var(--sub); font-variant-numeric:tabular-nums; }
  .mi-seg button[aria-checked=true] { background: var(--card); color: var(--txt); box-shadow:0 1px 3px rgba(0,0,0,.12); }
  .mi-hval { display:flex; flex-direction:column; align-items:center; gap:6px; padding:8px 0 4px; }
  .mi-hval .mi-big .u { display:block; margin-top:4px; font-size:17px; font-weight:400; letter-spacing:0; color: var(--sub); }
  .mi-hval .mi-big { text-align:center; line-height:1.05; }
  .mi-hfoot { align-self:stretch; display:flex; justify-content:flex-end; margin-top:-10px; }
  .mi-link { display:inline-flex !important; align-items:center; gap:4px; height:32px; padding:0 4px 0 10px; border-radius:10px; font-size:13px; font-weight:600; color: var(--txt); --mdc-icon-size:16px; }
  .mi-link:hover { background: var(--well); } .mi-link ha-icon { color: var(--sub); }
  .mi-log { align-self:stretch; margin:0; padding:0; list-style:none; }
  .mi-log li { display:grid; grid-template-columns:minmax(64px, max-content) 1fr; gap:12px; padding:10px 0; border-top:1px solid var(--edge); font-size:14px; line-height:20px; }
  .mi-log time { white-space:nowrap; color: var(--sub); font-variant-numeric:tabular-nums; }
  .mi-empty { font-size:14px; color: var(--sub); text-align:center; }
  /* settings: the entity's, as Home Assistant's entity settings show them, with the way to change them */
  .mi-form { align-self:stretch; display:grid; gap:14px; }
  .mi-form label { display:grid; gap:4px; font-size:12px; color: var(--sub); }
  .mi-form output { display:flex; align-items:center; height:44px; padding:0 12px; border-radius:12px; border:1px solid var(--edge); color: var(--txt); font-size:15px;
                    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-form .row { display:flex !important; align-items:center; justify-content:space-between; gap:12px; padding-top:14px; border-top:1px solid var(--edge);
                  font-size:15px; color: var(--txt); --mdc-icon-size:24px; }
  .mi-form .row small { display:block; font-size:12px; color: var(--sub); }
  .mi-form .row > span:nth-child(2) { flex:1; min-width:0; }
  .mi-form .row .art { flex:none; }
  /* device settings: editable fields, entity list, device info */
  .mi-form input, .mi-form select { all:unset; box-sizing:border-box; height:44px; padding:0 12px; border-radius:12px; border:1px solid var(--edge); color: var(--txt); font-size:15px;
                                     background: var(--card); width:100%; }
  .mi-form select { appearance:none; cursor:pointer; padding-right:36px; line-height:42px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
                    background: var(--card) no-repeat right 10px center / 20px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23888' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E"); }
  .ds-labels select { line-height:30px; } .er select { line-height:34px; }
  .mi-form :is(input, select):focus-visible { outline:2px solid var(--txt); outline-offset:1px; }
  .mi-form :is(input, select):disabled { opacity:.6; cursor:default; }
  .ds-top { display:flex; align-items:center; gap:12px; }
  .ds-top .art { flex:none; }
  .ds-top b { display:block; font-size:16px; } .ds-top small { display:block; font-size:13px; color: var(--sub); }
  .ds-labels { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
  .ds-label { display:inline-flex !important; align-items:center; gap:6px; height:32px; padding:0 6px 0 12px; border-radius:999px; font-size:13px; color: var(--txt);
              background: color-mix(in srgb, var(--lc, var(--txt)) 14%, transparent); --mdc-icon-size:16px; }
  .ds-label i { width:8px; height:8px; border-radius:50%; background: var(--lc, var(--sub)); }
  .ds-label button { width:22px; height:22px; border-radius:50%; display:grid !important; place-items:center; color: var(--sub); }
  .ds-labels select { width:auto; height:32px; border-radius:999px; font-size:13px; padding:0 30px 0 12px; background-position: right 6px center; background-size:18px; }
  .ds-sec { margin:10px 0 -4px; font-size:13px; font-weight:600; color: var(--sub); text-transform:none; }
  /* the device's name, area and labels: one grouped list, each row says how it changes (pencil, a picker, a tag) */
  .ds-list.ds-fields { overflow:visible; }
  .mi-form .ds-size { cursor:default; flex-wrap:wrap; }
  .mi-form .ds-f > .ds-seg { flex:none; display:flex; gap:2px; padding:3px; border-radius:12px; background: var(--well); }
  .mi-form .ds-f.ds-size { flex-wrap:wrap; row-gap:10px; } .mi-form .ds-f.ds-size > span:first-child { flex:1 0 150px; min-width:0; }
  .ds-seg button { display:grid; place-items:center; min-width:44px; height:30px; padding:0 8px; border-radius:9px; font-size:13px; font-weight:600; color: var(--sub); }
  .ds-seg button[aria-checked=true] { background: var(--card); color: var(--txt); box-shadow:0 1px 3px rgba(0,0,0,.12); }
  .mi-form .ds-f { box-sizing:border-box; margin:0; position:relative; display:flex !important; align-items:center; gap:12px; width:100%; min-height:60px; padding:8px 10px 8px 14px; text-align:left; color: var(--sub); cursor:pointer; --mdc-icon-size:20px; }
  .ds-f > span { flex:1; min-width:0; display:grid; gap:2px; }
  .ds-f small { font-size:12px; color: var(--sub); }
  .ds-f b { font-size:15px; font-weight:500; color: var(--txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .ds-f b.none { color: var(--sub); font-weight:400; }
  .ds-f:hover:not([disabled]) { background: color-mix(in srgb, var(--txt) 4%, transparent); }
  .ds-f[disabled] { cursor:default; }
  .ds-fields > :first-child, .ds-fields > :first-child .ds-f { border-radius:16px 16px 0 0; } .ds-fields > :last-child, .ds-fields > :last-child > .ds-f { border-radius:0 0 16px 16px; }
  .mi-form .ds-f select { position:absolute; inset:0; width:100%; height:100%; padding:0; opacity:0 !important; cursor:pointer; border:0; }
  .ds-f select:disabled { cursor:default; }
  .ds-f:has(select:focus-visible) { outline:2px solid var(--txt); outline-offset:-2px; }
  .ds-f.edit { cursor:text; } .ds-f.edit input { all:unset; font-size:15px; font-weight:500; color: var(--txt); width:100%; }
  .ds-f.edit:focus-within { box-shadow: inset 0 0 0 2px var(--txt); border-radius:inherit; }
  /* labels: the row shows them, a plain plus at its end adds or removes (the whole row answers too) */
  .mi-form .ds-f > .ds-plus { flex:none; display:grid; place-items:center; width:32px; height:32px; border-radius:50%; color: var(--txt); background: var(--well); --mdc-icon-size:20px; }
  .ds-f:hover .ds-plus, .ds-f[aria-expanded=true] .ds-plus { background: color-mix(in srgb, var(--txt) 12%, transparent); }
  .ds-lv { display:flex; flex-wrap:wrap; gap:6px; padding-top:2px; }
  .ds-lv .ds-label { height:26px; padding:0 10px; }
  .ds-lwrap { position:relative; }
  .ds-ldrop { right:8px; top:calc(100% - 4px); min-width:220px; max-height:300px; overflow-y:auto; z-index:4; }
  .ds-ldrop button { display:flex; align-items:center; gap:10px; --mdc-icon-size:18px; } .ds-ldrop button span { flex:1; }
  .ds-ldrop button i { width:8px; height:8px; border-radius:50%; background: var(--lc, var(--sub)); }
  .ds-list { display:grid; border:1px solid var(--edge); border-radius:16px; overflow:hidden; }
  .ds-list > * + * { border-top:1px solid var(--edge); }
  .er { display:grid; grid-template-columns:minmax(0,1fr) auto auto; align-items:center; gap:6px; min-height:52px; padding:0 4px 0 0; --mdc-icon-size:22px; }
  .er > button.epick { display:grid !important; grid-template-columns:auto minmax(0,1fr); align-items:center; gap:10px; align-self:stretch; padding:4px 0 4px 12px; text-align:left; }
  .er > button.epick:focus-visible { outline:2px solid var(--txt); outline-offset:-2px; }
  .er .en { min-width:0; } .er .en b { display:block; font-size:14px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .er .en small { display:block; font-size:12px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .er .ei { color: var(--sub); } .er.on .ei { color: var(--state); }
  .er select { height:36px; width:auto; max-width:150px; font-size:13px; padding:0 30px 0 10px; background-position: right 6px center; background-size:18px; }
  /* Settings > Entities */
  .ds-back { display:flex !important; align-items:center; gap:8px; justify-self:start; margin:-4px 0 0 -8px; padding:6px 12px 6px 8px; border-radius:999px; font-size:16px; font-weight:600; color: var(--txt); }
  .ds-back:hover { background: var(--well); }
  .ds-sec span { margin-left:6px; font-weight:400; }
  .ds-n { font-weight:400; color: var(--sub); font-size:14px; }
  .es-sec { display:grid; gap:6px; border-radius:18px; transition: background .12s; }
  .es-sec.es-over { background: color-mix(in srgb, var(--primary-color, #009ac7) 10%, transparent); outline:2px dashed color-mix(in srgb, var(--primary-color, #009ac7) 50%, transparent); outline-offset:2px; }
  .es-hint { font-size:12px; color: var(--sub); margin-top:-2px; }
  .es-hd { position:relative; display:flex; align-items:center; gap:2px; margin-top:6px; }
  .es-hd .ds-sec { margin:0; }
  .es-i { display:grid !important; place-items:center; width:28px; height:28px; border-radius:50%; color: var(--sub); --mdc-icon-size:16px; }
  .es-i:hover, .es-i[aria-expanded=true] { background: var(--well); color: var(--txt); }
  .es-more { margin-left:auto; width:32px; height:32px; --mdc-icon-size:20px; }
  .es-menu { position:absolute; right:0; top:34px; z-index:3; display:grid; min-width:200px; padding:6px; border-radius:16px; background: var(--card); border:1px solid var(--edge);
             box-shadow:0 12px 32px rgba(0,0,0,.18); }
  .es-menu button { padding:10px 12px; border-radius:10px; font-size:14px; color: var(--txt); text-align:left; }
  .es-menu button:hover, .es-menu button:focus-visible { background: var(--well); }
  .es-menu button.arm { color: var(--error-color, #db4437); font-weight:600; }
  .mi-chips[hidden] { display:none !important; }
  .mi-tabs[hidden] { display:none !important; }
  .mi-head { position:relative; }
  .mi-hmenu { top:52px; right:12px; min-width:260px; z-index:5; }
  .mi-hmenu[hidden] { display:none; }
  .mi-hm-c { flex:none; width:18px; }
  .mi-hm-t { display:block; padding:6px 12px 4px; font-size:12px; color: var(--sub); }
  .mi-hmenu button { display:flex; align-items:flex-start; gap:10px; --mdc-icon-size:18px; }
  .mi-hmenu button b { display:block; font-weight:600; } .mi-hmenu button small { display:block; font-size:12px; color: var(--sub); }
  .mi-tag { margin-left:6px; padding:1px 6px; border-radius:6px; font-style:normal; font-size:11px; font-weight:600; vertical-align:1px; color: var(--state); background: color-mix(in srgb, var(--state) 14%, transparent); }
  /* grid: tiles that wrap, two across on a phone; "more" opens the rest in place */
  .mi-chips[data-layout=grid] { display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); overflow:visible; padding:12px 16px 4px; }
  .mi-chips[data-layout=grid].open { max-height:42vh; overflow-y:auto; overscroll-behavior:contain; }
  .mi-chips[data-layout=grid] .mi-chip { min-width:0; } .mi-chips[data-layout=grid] .mi-chip b, .mi-chips[data-layout=grid] .mi-chip small { max-width:none; }
  .mi-chips[data-layout=grid] .mi-chip > span { min-width:0; }
  .mi-more { border-style:dashed; color: var(--sub); --mdc-icon-size:22px; } .mi-more b { color: var(--txt); }
  /* switcher: one wide bar with ‹ ›; the full list pops up over the body */
  .mi-chips[data-layout=switch] { position:relative; overflow:visible; padding:12px 12px 4px; align-items:center; gap:4px; }
  .mi-swbar { flex:1 1 auto; min-width:0; } .mi-swbar > span:nth-of-type(1) { flex:1; min-width:0; text-align:left; } .mi-swbar b, .mi-swbar small { max-width:none !important; }
  .mi-swbar b { display:inline !important; }
  .mi-chev { color: var(--sub); --mdc-icon-size:20px; } .mi-count { font-size:12px; color: var(--sub); font-variant-numeric:tabular-nums; }
  .mi-step { flex:none; }
  .mi-home { flex:none; padding:0 12px; } .mi-home > span { display:none; }
  .mi-pop { position:absolute; left:12px; right:12px; bottom:calc(100% - 4px); z-index:4; display:grid; gap:2px; max-height:min(60vh, 440px); overflow-y:auto; overscroll-behavior:contain; padding:6px;
            border-radius:20px; background: var(--card); border:1px solid var(--edge); box-shadow:0 -12px 36px rgba(0,0,0,.18); }
  .mi-pop .mi-prow { border-color:transparent; width:100%; } .mi-pop .mi-prow b, .mi-pop .mi-prow small { max-width:none; }
  .mi-pop .mi-prow b { display:inline; } .mi-pop .mi-prow > span { text-align:left; }
  .mi-pop .mi-prow:hover { background: var(--well); }
  /* main + list: the main one, the picked one, and the way into every feature */
  .mi-chips[data-layout=list] { position:relative; overflow:visible; align-items:center; padding:12px 16px 4px; }
  .mi-pill { height:40px; padding:0 14px 0 10px; border-radius:999px; gap:6px; --mdc-icon-size:20px; min-width:0; flex:0 1 auto; }
  .mi-pill > span { display:flex; align-items:baseline; gap:6px; min-width:0; }
  .mi-pill b { max-width:120px; } .mi-pill small { max-width:90px; }
  .mi-pill.main:not([aria-selected=true]) { background: color-mix(in srgb, var(--state) 10%, transparent); border-color:transparent; }
  .mi-one { max-width:100%; } .mi-one .mi-chev { margin-left:2px; color: var(--sub); --mdc-icon-size:20px; }
  .mi-chips[data-layout=list] .mi-drop { left:12px; right:auto; }
  .mi-dedit { display:flex !important; align-items:center; gap:10px; margin-top:4px; padding:12px 10px; border-top:1px solid var(--edge); border-radius:0 0 12px 12px; font-size:14px; font-weight:600;
              color: var(--txt); --mdc-icon-size:18px; }
  .mi-dedit:hover { background: var(--well); }
  .mi-chips:is([data-layout=bar], [data-layout=peek], [data-layout=summary], [data-layout=dock]) { position:relative; overflow:visible; align-items:center; flex-wrap:wrap; padding:12px 16px 4px; box-sizing:border-box; width:100%; max-width:100%; min-width:0; contain:inline-size; }
  .mi-drop.wide { left:12px; right:12px; width:auto; }
  .mi-bar { flex:1 1 0; min-width:0; display:flex !important; align-items:center; gap:10px; height:48px; padding:0 12px 0 14px; border-radius:16px; background: var(--well); color: var(--sub); --mdc-icon-size:20px; }
  .mi-bar b { flex:1; min-width:0; text-align:left; font-size:14px; font-weight:600; color: var(--txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-bar:hover, .mi-bar[aria-expanded=true] { background: color-mix(in srgb, var(--txt) 9%, transparent); }
  .mi-backp { flex:none; } .mi-backp > ha-icon { --mdc-icon-size:18px; color: var(--sub); } .mi-backp ha-state-icon { display:none; }
  .mi-peek { flex:1 1 0; min-width:0; display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; -webkit-mask-image:linear-gradient(90deg, #000 calc(100% - 24px), transparent); mask-image:linear-gradient(90deg, #000 calc(100% - 24px), transparent); padding-right:16px; }
  .mi-peek::-webkit-scrollbar { display:none; } .mi-peek .mi-pill { flex:none; }
  .mi-sline { flex:1; min-width:0; text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:14px; color: var(--txt); font-variant-numeric:tabular-nums; }
  .mi-sline span + span::before { content:"·"; margin:0 8px; color: var(--sub); } .mi-sline i { font-style:normal; color: var(--sub); }
  .mi-sgrid { flex:1 0 100%; display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:8px; max-height:42vh; overflow-y:auto; overscroll-behavior:contain; }
  .mi-sgrid .mi-chip { min-width:0; } .mi-sgrid .mi-chip > span { min-width:0; } .mi-sgrid .mi-chip b, .mi-sgrid .mi-chip small { max-width:none; }
  .mi-chips[data-layout=summary] .mi-dedit { flex:1 0 100%; margin:0; border-top:0; border-radius:12px; }
  .mi-dock { gap:6px; } .mi-dk { flex:none; width:44px; height:44px; padding:0; justify-content:center; border-radius:50%; } .mi-dk > span { display:none; }
  .mi-dk[aria-selected=true] { width:auto; padding:0 14px 0 10px; border-radius:999px; } .mi-dk[aria-selected=true] > span { display:block; }
  @media (prefers-reduced-motion: no-preference) { .mi-fold { transition: min-height .26s cubic-bezier(.2,.8,.2,1); } .mi-ftile { transition: background-color .2s; } .mi-mainb { animation: mi-fade .2s ease-out; } }
  .mi-fold { align-self:stretch; flex:none; display:flex; flex-direction:column; align-items:center; gap:20px; position:relative; }
  /* the features run on under the edge: the body fades out at the bottom */
  .mi-body[data-fold] { padding-bottom:56px; -webkit-mask-image:linear-gradient(#000 calc(100% - 64px), transparent); mask-image:linear-gradient(#000 calc(100% - 64px), transparent); }
  .mi-frow[aria-pressed=true] { background: color-mix(in srgb, var(--state) 14%, transparent); } .mi-frow[aria-pressed=true] > ha-icon { color: var(--txt); }
  /* away from the main feature: the way back, in the accent colour, right above the other features */
  /* back to the main feature: the sheet's handle, bent down, over a quiet word */
  .mi-mainb { flex:none; align-self:center; display:flex !important; flex-direction:column; align-items:center; gap:2px; padding:6px 18px 4px; border-radius:14px;
              font-size:13px; font-weight:600; color: var(--primary-color, #03a9f4); }
  .mi-mainb svg { color: color-mix(in srgb, var(--primary-color, #03a9f4) 70%, transparent); transition: transform .2s; }
  .mi-mainb:hover { background: color-mix(in srgb, var(--primary-color, #03a9f4) 8%, transparent); } .mi-mainb:hover svg { transform: translateY(1px); }
  /* one height for the heading and the handle that takes its place */
  .mi-slot { flex:none; align-self:stretch; height:40px; display:flex; align-items:center; margin:-6px 0 -8px; }
  .mi-slot .mi-fh { margin:0; align-self:flex-end; flex:1; line-height:20px; }  /* the title sits on the tiles, 12px above them */
  /* back to the main one: a light that fades up from the tiles, the sheet's handle bent down at its top, the words at its foot */
  .mi-mainb.wide { position:relative; align-self:stretch; width:100%; height:40px; display:flex !important; align-items:center; justify-content:center;
                   padding:0; border-radius:0 0 14px 14px; overflow:hidden; color: var(--txt); background:none; }
  .mi-mainb.wide::before { content:""; position:absolute; inset:0; z-index:-1; transition: opacity .25s;
     background: radial-gradient(120% 140% at 50% 100%, color-mix(in srgb, var(--txt) 9%, transparent) 0%, color-mix(in srgb, var(--txt) 4%, transparent) 45%, transparent 75%);
     -webkit-mask-image: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent); mask-image: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent); opacity:.85; }
  /* the handle alone says it: dark enough to read as a control (3:1 against the sheet), named for screen readers and on hover */
  .mi-mainb.wide .bend { color: color-mix(in srgb, var(--txt) 55%, transparent); transition: transform .25s cubic-bezier(.2,.8,.2,1), color .25s; }
  .mi-mainb.wide:hover::before, .mi-mainb.wide:focus-visible::before { opacity:1; }
  .mi-mainb.wide:hover .bend { transform: translateY(2px) scaleX(1.08); color: var(--txt); }
  .mi-mainb.wide:focus-visible { outline:2px solid var(--primary-text-color, #212121); outline-offset:-2px; }
  .mi-mainb[hidden], .mi-backbar[hidden], .mi-backchip[hidden] { display:none !important; }
  .mi-ghost { position:absolute; left:16px; z-index:2; pointer-events:none; background: var(--card); }
  .mi-body { position:relative; overflow-anchor:none; }  /* patching the content must not move the scroll (the browser's anchoring did) */
  .mi-hm-hr { border:0; height:1px; margin:4px 8px; background: var(--edge); }
  /* back, across the sheet: the bent handle, the words, the main one's value */
  .mi-backbar { flex:none; align-self:stretch; display:flex !important; align-items:center; gap:12px; min-height:48px; padding:0 16px 0 14px; border-radius:16px; font-size:14px;
                color: var(--primary-color, #03a9f4); background: color-mix(in srgb, var(--primary-color, #03a9f4) 10%, transparent); }
  .mi-backbar svg { flex:none; } .mi-backbar span { flex:1; min-width:0; text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color: var(--txt); }
  .mi-backbar b { font-weight:600; } .mi-backbar small { flex:none; font-size:13px; color: var(--sub); font-variant-numeric:tabular-nums; }
  .mi-backbar:hover { background: color-mix(in srgb, var(--primary-color, #03a9f4) 15%, transparent); }
  /* back, as a chip that stays at the top of the sheet while you scroll */
  .mi-backchip { position:sticky; top:0; z-index:3; flex:none; align-self:center; display:inline-flex !important; align-items:center; gap:8px; height:36px; margin-bottom:-36px; padding:0 14px 0 10px;
                 border-radius:18px; font-size:13px; color: var(--txt); background: color-mix(in srgb, var(--card) 80%, transparent); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
                 box-shadow: 0 4px 16px rgba(0,0,0,.12), 0 0 0 .5px var(--edge); --mdc-icon-size:16px; }
  .mi-backchip ha-icon { color: var(--primary-color, #03a9f4); } .mi-backchip b { font-weight:600; font-variant-numeric:tabular-nums; }
  .mi-mainb:hover { filter:brightness(1.06); }
  .mi-backp { background: var(--primary-color, #03a9f4) !important; border-color:transparent !important; } .mi-backp b, .mi-backp > ha-icon { color: var(--text-primary-color, #fff) !important; }
  .mi-upd { flex:none; align-self:stretch; display:flex; align-items:center; gap:10px; min-height:56px; padding:6px 8px 6px 14px; border-radius:16px; background: color-mix(in srgb, var(--primary-color, #03a9f4) 12%, transparent); --mdc-icon-size:20px; }
  .mi-upd > ha-icon { color: var(--primary-color, #03a9f4); } .mi-upd > span { flex:1; min-width:0; } .mi-upd b { display:block; font-size:14px; font-weight:600; }
  .mi-upd small { display:block; font-size:12px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-upd .mi-btn { min-width:0; height:40px; border-radius:12px; background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); } .mi-upd .mi-btn[disabled] { opacity:.5; cursor:default; }
  .mi-fh { margin-top:0; } .mi-fh, .mi-body > .mi-flist, .mi-body > .mi-fgrid, .mi-dedit.solo { flex:none; }
  .mi-fgrid { align-self:stretch; display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:8px; }
  .mi-frow.mi-ftile { box-sizing:border-box; grid-template-columns:none; display:flex !important; align-items:center; gap:10px; min-height:56px; padding:8px 10px; border-radius:16px; border:1px solid var(--edge); background: var(--card); text-align:left; min-width:0; }
  .mi-ftile .fi { flex:none; display:grid; place-items:center; width:36px; height:36px; border-radius:50%; background: color-mix(in srgb, var(--fc) 18%, transparent); color: var(--fc); --mdc-icon-size:20px; }
  .mi-ftile.ro .fi { background:none; }
  .mi-ftile .fn { flex:1; min-width:0; } .mi-ftile .fn b { font-size:14px; font-weight:500; line-height:20px; }
  .mi-ftile .fn small { display:block; font-size:12px; line-height:16px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-variant-numeric:tabular-nums; }
  .mi-ftile > ha-icon { flex:none; color: var(--sub); --mdc-icon-size:18px; }
  /* the ring: the selected feature, the keyboard's focus, and (later) what an assistant is working on all look the same */
  .hsc-ringable { outline: 2px solid transparent; outline-offset:-1px; }
  .hsc-ringable:focus-visible, .hsc-ringable[data-ai] { outline-color: var(--primary-text-color, #212121); }
  /* the feature on show: tinted in the accent, its own border in the accent too (the border is always there, so nothing moves) */
  .mi-frow.mi-ftile[aria-pressed=true] { border-color: color-mix(in srgb, var(--primary-color, #03a9f4) 55%, transparent); background: color-mix(in srgb, var(--primary-color, #03a9f4) 8%, var(--card)); }
  .mi-ftile { cursor:pointer; }
  .mi-ftile .fi.tg { all:unset; box-sizing:border-box; cursor:pointer; flex:none; display:grid; place-items:center; width:36px; height:36px; border-radius:50%;
                     background: color-mix(in srgb, var(--fc) 18%, transparent); color: var(--fc); --mdc-icon-size:20px; transition: background-color .2s, transform .1s; }
  .mi-ftile .fi.tg:hover { background: color-mix(in srgb, var(--fc) 28%, transparent); } .mi-ftile .fi.tg:active { transform: scale(.92); }
  .mi-ftile .fi.tg:focus-visible { outline:2px solid var(--primary-text-color, #212121); outline-offset:2px; } .mi-dedit.solo { align-self:center; margin:4px 0 0; padding:8px 14px; border:0; border-radius:999px; justify-content:center; gap:6px; font-size:13px; font-weight:500; color:var(--secondary-text-color); }
  .mi-dedit.solo ha-icon { --mdc-icon-size:18px; }
  .mi-solo { flex:1 1 auto; display:flex; flex-direction:column; min-height:0; }
  .mi-allb { flex:none; margin-left:auto; display:inline-flex !important; align-items:center; gap:2px; height:40px; padding:0 8px 0 12px; border-radius:999px;
             font-size:13px; font-weight:600; color: var(--sub); font-variant-numeric:tabular-nums; --mdc-icon-size:20px; }
  .mi-allb:hover, .mi-allb[aria-expanded=true] { background: var(--well); color: var(--txt); }
  .mi-drop { left:auto; right:12px; width:min(340px, calc(100% - 24px)); gap:0; padding:6px; border-radius:18px; }
  .mi-drow { display:grid !important; grid-template-columns:24px minmax(0,1fr) auto 18px; align-items:center; gap:10px; min-height:44px; padding:0 10px; border-radius:12px;
             text-align:left; color: var(--sub); --mdc-icon-size:18px; }
  .mi-drow ha-state-icon { --mdc-icon-size:22px; }
  .mi-drow:hover, .mi-drow:focus-visible { background: var(--well); }
  .mi-drow[aria-selected=true] { background: color-mix(in srgb, var(--txt) 6%, transparent); }
  .mi-drow b { font-size:14px; font-weight:600; color: var(--txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-drow small { font-size:13px; white-space:nowrap; font-variant-numeric:tabular-nums; }
  .mi-drow > ha-icon { color: var(--txt); }
  .mi-all { margin-left:auto; --mdc-icon-size:22px; } .mi-all[aria-pressed=true] { border-color: var(--txt); background: color-mix(in srgb, var(--txt) 6%, transparent); }
  .mi-flist { align-self:stretch; display:grid; border:1px solid var(--edge); border-radius:16px; overflow:hidden; }
  .mi-flist > * + * { border-top:1px solid var(--edge); }
  .mi-frow { display:grid !important; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:12px; min-height:60px; padding:0 12px 0 14px; text-align:left; color: var(--sub); --mdc-icon-size:22px; }
  .mi-frow:hover { background: var(--well); } .mi-frow.on { background: color-mix(in srgb, var(--txt) 6%, transparent); }
  .mi-frow b { display:block; font-size:14px; font-weight:600; color: var(--txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-frow small { display:block; font-size:13px; color: var(--sub); }
  .es-list { display:grid; border:1px solid var(--edge); border-radius:16px; overflow:hidden; }
  .es-list > * + * { border-top:1px solid var(--edge); }
  .es-row { display:grid; grid-template-columns:16px auto minmax(0,1fr) auto auto; align-items:center; gap:8px; min-height:52px; padding:0 4px 0 6px; background: var(--card); --mdc-icon-size:22px; }
  .es-row[draggable=true] { cursor:grab; }
  .es-row.dragging { opacity:.4; }
  .es-row .es-h { color: var(--sub); --mdc-icon-size:16px; opacity:.6; }
  .es-row .ei { color: var(--sub); }
  .es-row.main .ei { color: var(--state); }
  .es-row .en { min-width:0; } .es-row .en b { display:block; font-size:14px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .es-row .en small { display:block; font-size:12px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .es-row .en em { font-style:normal; padding:0 6px; border-radius:6px; background: color-mix(in srgb, var(--txt) 7%, transparent); }
  .es-row select { height:34px; width:auto; font-size:13px; padding:0 28px 0 10px; line-height:32px; background-position: right 6px center; background-size:18px; }
  .es-row select:disabled { opacity:1; background-image:none; padding-right:10px; border-color:transparent; color: var(--sub); }
  .es-drop { display:grid; place-items:center; min-height:52px; font-size:13px; color: var(--sub); }
  /* a small switch for the settings rows */
  .ds-sw { position:relative; flex:none; width:44px; height:26px; margin:0 6px; border-radius:999px; background: color-mix(in srgb, var(--txt) 22%, transparent); transition: background .15s; }
  .ds-sw::after { content:""; position:absolute; top:3px; left:3px; width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.3); transition: transform .15s; }
  .ds-sw[aria-checked=true] { background: var(--primary-color, #009ac7); }
  .ds-sw[aria-checked=true]::after { transform: translateX(18px); }
  .ds-sw:focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .ds-sw:disabled { opacity:.5; }
  .er .ec { min-width:0; }
  .ds-kv { display:flex; justify-content:space-between; gap:16px; padding:12px 14px; font-size:14px; }
  .ds-kv > span:first-child { color: var(--sub); flex:none; }
  .ds-kv > span:last-child, .ds-kv > button:last-child { text-align:right; min-width:0; overflow-wrap:anywhere; }
  .ds-kv button { color: var(--txt); text-decoration:underline; text-underline-offset:3px; }
  .ds-kv img { width:18px; height:18px; vertical-align:-4px; margin-right:6px; }
  .ds-go { display:flex !important; align-items:center; gap:12px; padding:12px 14px; font-size:14px; color: var(--txt); --mdc-icon-size:22px; }
  .ds-go > span { flex:1; min-width:0; } .ds-go small { display:block; font-size:12px; color: var(--sub); }
  .ds-go > ha-icon:first-child { color: var(--sub); }
  button.ds-go:hover, .er:hover { background: color-mix(in srgb, var(--txt) 4%, transparent); }
  .ds-confirm { display:grid; gap:10px; padding:14px; border-radius:16px; background: color-mix(in srgb, #db4437 10%, transparent); font-size:14px; }
  .ds-confirm div { display:flex; gap:8px; justify-content:flex-end; }
  .ds-confirm .mi-btn { height:40px; border-radius:12px; }
  .ds-confirm .mi-btn.warn { background: var(--error-color, #db4437); color:#fff; }
  /* the one thing in Settings that takes a device away: red, last, and asks first */
  .ds-danger { display:flex !important; align-items:center; justify-content:center; gap:8px; height:48px; margin-top:4px; border-radius:16px; font-size:14px; font-weight:600;
               color: var(--error-color, #db4437); background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent); --mdc-icon-size:20px; }
  .ds-danger:hover { background: color-mix(in srgb, var(--error-color, #db4437) 16%, transparent); }
  .ds-danger:focus-visible { outline:2px solid var(--error-color, #db4437); outline-offset:2px; }
  /* the views of the picked entity: control or reading, history, settings */
  .mi-tabs { display:flex; gap:4px; padding:8px 12px 12px; }
  .mi-tabs button { flex:1; display:flex !important; flex-direction:column; align-items:center; gap:2px; padding:6px 0; border-radius:14px; font-size:12px; font-weight:600;
                    color: var(--sub); --mdc-icon-size:22px; }
  .mi-tabs button[aria-selected=true] { background: color-mix(in srgb, var(--txt) 8%, transparent); color: var(--txt); }
  /* motion: the sheet rises and fades in and out, its content fades when the entity or view changes, a pressed control settles */
  @keyframes mi-fade { from { opacity:0 } }
  @keyframes mi-rise { from { opacity:0; transform: translateY(16px) scale(.98) } }
  @keyframes mi-settle { from { opacity:.55; transform: scale(.94) } }
  @media (prefers-reduced-motion: no-preference) {
    .mi.in { animation: mi-fade .2s ease-out; }
    .mi.in .mi-sheet { animation: mi-rise .32s cubic-bezier(.2,.8,.2,1); }
    .mi.out { pointer-events:none; animation: mi-fade .18s ease-in reverse forwards; }
    .mi.out .mi-sheet { animation: mi-rise .18s ease-in reverse forwards; }
    .mi-body.swap > * { animation: mi-fade .24s ease-out; }
    .mi .settle { animation: mi-settle .28s cubic-bezier(.2,.8,.2,1); }
  }
`;

// how a feature's icon works it, where it can: toggle, press, or turn on
const HSC_TOGGLE = { light: "toggle", switch: "toggle", fan: "toggle", input_boolean: "toggle", siren: "toggle", humidifier: "toggle", automation: "toggle", remote: "toggle",
  cover: "toggle", valve: "toggle", button: "press", input_button: "press", scene: "on", script: "on" };
const HSC_CONTROLLABLE = new Set(["light", "switch", "fan", "cover", "lock", "media_player", "climate", "button", "input_boolean", "input_button", "input_number", "input_select", "input_text",
  "input_datetime", "number", "select", "text", "date", "time", "datetime", "siren", "vacuum", "lawn_mower", "valve", "humidifier", "water_heater", "alarm_control_panel", "scene", "script", "automation", "remote", "update", "camera", "assist_satellite"]);
// the card sizes, drawn small: a cell of the grid, one card in it
const SIZE_ICON = {
  auto: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><path d="M4 12 8 4l4 8M5.5 9h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="15" y="4" width="10" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2"/></svg>`,
  narrow: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="10" y="2" width="8" height="12" rx="2.5" fill="currentColor"/></svg>`,
  normal: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="6" y="2" width="16" height="12" rx="3" fill="currentColor"/></svg>`,
  wide: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="1" y="2" width="26" height="12" rx="3" fill="currentColor"/></svg>`,
  tall: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="8" y="0" width="12" height="16" rx="3" fill="currentColor"/></svg>`,
  big: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="1" y="0" width="26" height="16" rx="3.5" fill="currentColor"/></svg>`,
};
function openDeviceDialog(host, key, primaryId, pickId, origin) {
  const prev = document.querySelector("hsc-dialog-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-dialog-root");
  const sh = root.attachShadow({ mode: "open" });
  sh.innerHTML = `<style>${MI_CSS}${HSC_GRAB_CSS}</style>
    <div class="mi in"><div class="mi-sheet" role="dialog" aria-modal="true" aria-labelledby="mi-t" tabindex="-1"><div class="hsc-grab" aria-hidden="true"></div>
      <header class="mi-head"><button class="mi-ib mi-hback" data-act="sub:" aria-label="Back" title="Back" hidden>${miIcon("arrow-left")}</button><div style="min-width:0"><small></small><h2 id="mi-t"></h2></div>
        <button class="mi-hpeek" data-act="to-top" title="Back to the top" hidden></button>
        <button class="mi-ib" data-act="hdr-menu" aria-label="Prototype options" title="Prototype options" aria-haspopup="menu">${miIcon("dots-vertical")}</button>
        <button class="mi-ib" data-act="close" aria-label="Close" title="Close">${miIcon("close")}</button><div class="mi-hmenu es-menu" role="menu" hidden></div></header>
      <div class="mi-body" role="tabpanel"></div>
      <div class="mi-chips" role="tablist"></div>
      <nav class="mi-tabs" role="tablist" aria-label="View"></nav>
    </div></div>`;
  artCss(sh);
  const $ = (s) => sh.querySelector(s);
  // prototype: five ways to reach the device's other features, switched from the header's ⋮ (kept per browser)
  const PICKERS = [["bar", "Features button", "One full-width button; it opens the list of every feature"],
    ["peek", "Peek row", "The other features as chips, one tap each; the arrow opens them all"],
    ["inbody", "Below the fold", "No bar: the features peek in under the control; scroll to see them all"]];
  let pickLayout = "inbody", pickOpen = false, browse = false, hdrMenu = false;  // the other layouts were tried and set aside
  // prototype: ways back to the main feature, and how the switch is shown (header ⋮, kept per browser)
  const BACKS = [["handle", "Handle", "The bent handle over Back, across the sheet, in the heading's place"], ["bar", "Full-width bar", "The handle, Back to the main one and its value, across the sheet"],
    ["sticky", "Sticky chip", "The main one's value stays at the top while you scroll"], ["tile", "First tile", "The main one leads the tiles; no separate control"]];
  const MOTIONS = [["slide", "Slide", "Content slides in from the side it comes from"], ["flip", "Flip", "The control turns over like a card"], ["fade", "Fade", "A quiet fade and rise"]];
  const pref = (k, list, d) => { try { const v = localStorage.getItem(k); return list.some(([x]) => x === v) ? v : d; } catch (e) { return d; } };
  let backStyle = pref("hsc-back", BACKS, "handle"), motion = pref("hsc-motion", MOTIONS, "slide"), prevSel = null, swipeDir = 0;
  let sel = pickId || primaryId, tab = "control", lastSig = "", dragging = false;  // the main entity stays pinned; a picked one opens selected
  const hist = new Map();  // "<span ms>|<entity id>" -> [[ms, state], …] over that span, null while loading
  // the spans the history view can show; the reading view keeps the last day
  const SPANS = [[36e5, "1 h", ["1 h ago", "30 min", "Now"], "hour"], [864e5, "24 h", ["24 h ago", "12 h", "Now"], "24 hours"],
    [6048e5, "7 d", ["7 days ago", "3 days", "Now"], "7 days"], [2592e6, "30 d", ["30 days ago", "15 days", "Now"], "30 days"]];
  const spanOf = (ms) => SPANS.find((x) => x[0] === ms) || SPANS[1];
  let span = 864e5;
  const hk = (id, ms) => ms + "|" + id;
  const hass = () => host._hass;

  function loadHist(id, ms = 864e5) {
    const k = hk(id, ms);
    if (hist.has(k)) return;
    hist.set(k, null);
    const end = new Date(), start = new Date(end.getTime() - ms);
    Promise.resolve(hass().callWS({ type: "history/history_during_period", start_time: start.toISOString(), end_time: end.toISOString(),
      entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: ms > 864e5 }))
      .then((r) => (r && r[id]) || [])
      .catch(() => [])
      .then((rows) => {
        hist.set(k, rows.map((x) => [typeof x.lu === "number" ? x.lu * 1000 : Date.parse(x.last_changed || x.last_updated), x.s ?? x.state])
          .filter((p) => p[0] && p[1] !== undefined));
        lastSig = ""; render();
      });
  }
  // the device drawn large and grey behind the main entity's control; it follows the level (a blind's slats) and the target (a dial)
  function stage(extra = {}) {
    const k = devArtKey(hass(), key, primaryId), p = hass().states[primaryId];
    if (!k) return "";
    return `<div class="mi-stage" aria-hidden="true">${window.HAI_ART.art(k, 340, { ...devArtState(p), ...extra })}</div>`;
  }
  const hero = (left, right, fill) => `<div class="mi-hero" style="--v:${fill}%">${left}<div class="mi-side">${right}</div></div>`;
  const head = (big, note) => `<p class="mi-state"><b>${esc(big)}</b><small>${esc(note)}</small></p>`;
  const side = (icon, label, act, pressed) => `<button class="mi-btn wide" data-act="${act}"${pressed != null ? ` aria-pressed="${pressed}"` : ""} aria-label="${esc(label)}">${miIcon(icon)}<span>${esc(label)}</span></button>`;
  const btn = (icon, label, act, pressed) => `<button class="mi-btn" data-act="${act}"${pressed != null ? ` aria-pressed="${pressed}"` : ""} aria-label="${esc(label)}" title="${esc(label)}">${miIcon(icon)}</button>`;

  // series drawn in the open view, by entity id, for pointing at them
  const graphs = new Map();
  // a reading over the last day as a stepped line: the value holds until it changes. fill: take the space left in the view
  function chart(id, st, h, fill, ms = 864e5) {
    const k = hk(id, ms), pts = hist.get(k), sp = spanOf(ms);
    if (!hist.has(k)) loadHist(id, ms);
    if (!pts) return `<div class="mi-wait${fill ? " fill" : ""}" style="height:${h}px;${fill ? "flex:1 1 auto;min-height:160px" : ""}" aria-label="Loading history"></div>`;
    const now = Date.now(), t0 = now - ms, w = 360, H = 100;
    const nums = pts.map(([t, s]) => [Math.max(t, t0), parseFloat(s)]).filter((p) => !isNaN(p[1]));
    const cur = parseFloat(st.state); if (!isNaN(cur)) nums.push([now, cur]);
    if (nums.length < 2) return `<p class="mi-empty">No readings in the last ${sp[3]}</p>`;
    const lo = Math.min(...nums.map((p) => p[1])), hi = Math.max(...nums.map((p) => p[1]));
    const x = (t) => ((t - t0) / ms) * w, y = (v) => H - 4 - (hi === lo ? 0.5 : (v - lo) / (hi - lo)) * (H - 8);
    const line = nums.map(([t, v], i) => i ? `H${x(t).toFixed(1)}V${y(v).toFixed(1)}` : `M${x(t).toFixed(1)} ${y(v).toFixed(1)}`).join("") + `H${w}`;
    const dec = hscPrecision(hass(), st) ?? Math.min(2, (String(st.state).split(".")[1] || "").length), unit = st.attributes.unit_of_measurement || "";
    const f = (v) => v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec });
    graphs.set(id, { nums, t0, ms, lo, hi, H, y, f, unit });
    return `<div class="mi-graph${fill ? " fill" : ""}" data-graph="${esc(id)}" style="--h:${h}px">
      <div class="mi-plot"><svg class="mi-chart" viewBox="0 0 ${w} ${H}" preserveAspectRatio="none" role="img" aria-label="Over the last ${sp[3]}, from ${esc(f(lo))} to ${esc(f(hi))} ${esc(unit)}">
        <path d="${line}V${H}H${x(nums[0][0]).toFixed(1)}Z" fill="color-mix(in srgb, var(--state) 14%, transparent)"/>
        <path d="${line}" fill="none" stroke="var(--state)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
        <span class="mi-range hi">${esc(f(hi))}</span><span class="mi-range lo">${esc(f(lo))}</span>
        <span class="mi-cur"></span><span class="mi-dot"></span></div>
      <div class="mi-axis">${sp[2].map((l) => `<span>${l}</span>`).join("")}</div></div>`;
  }
  // pointing at a graph: the value at that moment takes the current value's place, with when it was
  function point(g, e) {
    const s = graphs.get(g.dataset.graph); if (!s) return;
    const r = g.querySelector(".mi-plot").getBoundingClientRect(), fr = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const t = s.t0 + fr * s.ms;
    let v = s.nums[0][1]; for (const [pt, pv] of s.nums) { if (pt <= t) v = pv; else break; }
    g.classList.add("hover");
    g.querySelector(".mi-cur").style.left = fr * 100 + "%";
    const dot = g.querySelector(".mi-dot"); dot.style.left = fr * 100 + "%"; dot.style.top = (s.y(v) / s.H) * 100 + "%";
    const when = new Date(t), mins = Math.round((Date.now() - t) / 60000);
    const ago = mins < 2 ? "now" : mins < 60 ? `${mins} min ago` : mins < 2880 ? `${Math.round(mins / 60)} h ago` : `${Math.round(mins / 1440)} days ago`;
    const time = `${mins < 1440 ? "at " + when.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : when.toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${ago}`;
    const big = sh.querySelector(`[data-big="${CSS.escape(g.dataset.graph)}"]`), note = sh.querySelector(`[data-note="${CSS.escape(g.dataset.graph)}"]`);
    if (big) { big.dataset.orig ??= big.textContent; big.textContent = s.f(v); }
    if (note) { note.dataset.orig ??= note.textContent; note.textContent = big ? time : `${s.f(v)} ${s.unit} ${time}`; }
  }
  function unpoint(g) {
    g.classList.remove("hover");
    for (const el of sh.querySelectorAll(`[data-big="${CSS.escape(g.dataset.graph)}"], [data-note="${CSS.escape(g.dataset.graph)}"]`))
      if (el.dataset.orig != null) { el.textContent = el.dataset.orig; delete el.dataset.orig; }
  }
  function timeline(id, st, ms = 864e5) {
    const k = hk(id, ms), pts = hist.get(k);
    if (!hist.has(k)) loadHist(id, ms);
    if (!pts) return `<div class="mi-wait" style="height:32px"></div>`;
    const now = Date.now(), t0 = now - ms;
    const seg = pts.length ? pts.map(([t, s], i) => [Math.max(t, t0), (pts[i + 1] ? pts[i + 1][0] : now), s]) : [[t0, now, st.state]];
    return `<div class="mi-tl" role="img" aria-label="On and off over the last ${spanOf(ms)[3]}">${seg.filter((s) => s[1] > s[0])
      .map(([a, b, s]) => `<i class="${MI_OFF.has(s) || s === "locked" ? "off" : ""}" style="flex:${((b - a) / ms).toFixed(4)}"></i>`).join("")}</div>`;
  }
  // History: pick the span; the reading (or state) as in the reading view, its graph over the span, then what changed in it.
  // Each part has the way to Home Assistant's own history or logbook, for the same entity and span.
  function historyView(id, st) {
    const h = hass(), numeric = !isNaN(parseFloat(st.state)) && miKind(st) === "reading";
    const sp = spanOf(span), k = hk(id, span), pts = hist.get(k), start = new Date(Date.now() - span).toISOString();
    if (!hist.has(k)) loadHist(id, span);
    const label = shortName(h, id, devName(h, key, primaryId)), ago = miAgo(st.last_changed);
    const seg = `<div class="mi-seg" role="radiogroup" aria-label="Span">${SPANS.map(([ms, l]) => `<button role="radio" aria-checked="${ms === span}" data-act="span:${ms}">${l}</button>`).join("")}</div>`;
    const link = (path, text) => `<button class="mi-link" data-act="go:${esc(path)}">${text}${miIcon("arrow-top-right")}</button>`;
    const q = `?entity_id=${encodeURIComponent(id)}&start_date=${encodeURIComponent(start)}`;
    let top;
    if (numeric) {
      const unit = st.attributes.unit_of_measurement || "";
      const txt = fstate(h, st).replace(new RegExp(`\\s*${unit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), "");
      const fs = txt.length > 7 ? 32 : txt.length > 5 ? 40 : 52;
      top = `<div class="mi-hval"><p class="mi-big" style="font-size:${fs}px"><b data-big="${esc(id)}">${esc(txt)}</b>${unit ? `<span class="u">${esc(unit)}</span>` : ""}</p>
        <small class="mi-note">${esc(label)}<br><span data-note="${esc(id)}">updated ${ago}</span></small></div>${chart(id, st, 180, false, span)}`;
    } else top = `<div class="mi-hval"><p class="mi-state"><b>${esc(fstate(h, st))}</b><small>${esc(label)} · changed ${ago}</small></p></div>
        ${timeline(id, st, span)}<div class="mi-axis">${sp[2].map((l) => `<span>${l}</span>`).join("")}</div>`;
    const t0 = Date.now() - span, day = new Date(); day.setHours(0, 0, 0, 0);
    const changes = (pts || []).filter(([t]) => t > t0 + 1000);
    const log = changes.slice(-8).reverse().map(([t, s2]) => {
      const d = new Date(t), when = t >= day.getTime() ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleString([], span > 6048e5 ? { day: "numeric", month: "short" } : { weekday: "short", hour: "2-digit", minute: "2-digit" });
      return `<li><time>${esc(when)}</time><span>Changed to ${esc(fstate(h, { ...st, state: s2 }))}</span></li>`;
    }).join("");
    const more = changes.length > 8 ? `<small>${changes.length} changes</small>` : "";
    return `${seg}${top}<div class="mi-hfoot">${link("/history" + q, "Full history")}</div>
      <p class="mi-h">Logbook ${more}</p>${pts ? (log ? `<ul class="mi-log">${log}</ul>` : `<p class="mi-empty">No changes in the last ${sp[3]}</p>`) : `<div class="mi-wait" style="height:120px"></div>`}
      <div class="mi-hfoot">${link("/logbook" + q, "Full logbook")}</div>`;
  }
  // What the device page has, in the sheet: the device's own settings (name, area, labels, enabled), its entities by what they
  // are with each one's settings behind a cog, where it is used, what it is, and the way to the full device page.
  // A lone entity (no device) keeps its entity settings.
  const dinfo = { loaded: false, labels: null, entry: null, related: null, diag: null };
  // Settings > Entities: one flat list in four sections. Main: the device card's button and drawing follow it (kept in the
  // person's user data). Shown: chips in this sheet. Hidden and Disabled: Home Assistant's own entity settings.
  let sub = "", regs = null, regsLoading = false, regVer = 0;
  function loadRegs(force) {
    if ((regs && !force) || regsLoading) return; regsLoading = true;
    hass().callWS({ type: "config/entity_registry/list" })
      .then((list) => { regs = list.filter((e) => e.device_id === key); })
      .catch(() => { regs = Object.values(hass().entities).filter((e) => e.device_id === key).map((e) => ({ ...e, hidden_by: e.hidden ? "user" : null, disabled_by: null })); })
      .finally(() => { regsLoading = false; regVer++; lastSig = ""; render(); });
  }
  const ES = [["main", "Main feature", "The device card's button and drawing follow it. Drop another feature here to change it."],
    ["shown", "Shown", "Chips in this sheet, under the device."], ["hidden", "Hidden", "Out of sight, still working."],
    ["disabled", "Disabled", "Turned off in Home Assistant: no state, no history."]];
  const esOf = (r) => (r.entity_id === primaryId ? "main" : r.disabled_by ? "disabled" : r.hidden_by ? "hidden" : "shown");
  const esType = (r) => (r.entity_category === "config" ? "Setting" : r.entity_category === "diagnostic" ? "Diagnostic" : ER_CTRL.has(domainOf(r.entity_id)) ? "Control" : "Sensor");
  const esName = (h, r) => r.name || r.original_name || (h.states[r.entity_id] && shortName(h, r.entity_id, devName(h, key, primaryId))) || devName(h, key, primaryId);
  function entitiesView(h, admin) {
    if (!regs) return `<div class="mi-wait" style="height:240px"></div>`;
    const dis = admin ? "" : " disabled";
    const rows = (k) => regs.filter((r) => esOf(r) === k).sort((a, b) => esName(h, a).localeCompare(esName(h, b))).map((r) => {
      const st = h.states[r.entity_id], id = r.entity_id;
      const opts = ES.filter(([v]) => k === "main" ? v === "main" : !(v === "main" && (r.disabled_by || !st))).map(([v, l]) => `<option value="${v}"${v === k ? " selected" : ""}>${l}</option>`).join("");
      return `<div class="es-row${k === "main" ? " main" : ""}" draggable="${admin && k !== "main"}" data-eid="${esc(id)}">
        <span class="es-h" aria-hidden="true">${admin && k !== "main" ? miIcon("drag-vertical") : ""}</span>
        <span class="ei">${st ? `<ha-state-icon data-sid="${esc(id)}"></ha-state-icon>` : miIcon((r.icon || r.original_icon || "mdi:shape-outline").replace(/^mdi:/, ""))}</span>
        <span class="en"><b>${esc(esName(h, r))}</b><small><em>${esType(r)}</em>${st ? ` · ${esc(fstate(h, st))}` : ""}</small></span>
        <select data-emove="${esc(id)}" aria-label="Move ${esc(esName(h, r))}"${dis}${k === "main" ? " disabled" : ""}>${opts}</select>
        ${st ? `<button class="mi-ib" data-act="eset:${esc(id)}" aria-label="Settings of ${esc(esName(h, r))}" title="Entity settings">${miIcon("cog-outline")}</button>` : `<span style="width:40px"></span>`}</div>`;
    }).join("");
    // each section: its name, an info button that says what it does, and a menu for all of its entities at once
    return `<div class="mi-form">
      ${ES.map(([k, l, hint]) => {
        const acts = admin ? esBatch(k) : [];
        return `<section class="es-sec" data-sec="${k}"><div class="es-hd"><p class="ds-sec">${l}</p>
            <button class="es-i" data-act="es-info:${k}" aria-label="What ${l} means" aria-expanded="${esInfo === k}" title="${esc(hint)}">${miIcon("information-outline")}</button>
            ${acts.length ? `<button class="mi-ib es-more" data-act="es-menu:${k}" aria-label="All ${l.toLowerCase()}" aria-haspopup="menu" aria-expanded="${esMenu === k}">${miIcon("dots-horizontal")}</button>` : ""}
            ${esMenu === k ? `<div class="es-menu" role="menu">${acts.map(([a2, label]) => `<button role="menuitem" data-act="es-batch:${k}:${a2}"${esArm === k + ":" + a2 ? ' class="arm"' : ""}>${esc(esArm === k + ":" + a2 ? label.confirm : label.text)}</button>`).join("")}</div>` : ""}</div>
          ${esInfo === k ? `<small class="es-hint">${hint}</small>` : ""}
          <div class="es-list">${rows(k) || `<div class="es-drop">${admin ? "Drag entities here" : "None"}</div>`}</div></section>`; }).join("")}
      ${regs.some((r) => r.disabled_by) ? `<small class="es-hint">Enabling an entity reloads its integration, about 30 seconds.</small>` : ""}</div>`;
  }
  let esInfo = "", esMenu = "", esArm = "";
  // what a section's menu does to all of its entities; a disable asks a second tap
  function esBatch(k) {
    const n = regs.filter((r) => esOf(r) === k).length;
    if (k === "main") return HSC_PREFS.main[key] ? [["default", { text: "Use the usual main entity" }]] : [];
    if (!n) return [];
    const of = (w) => ({ text: w, confirm: `${w} (${n})? Tap again` });
    if (k === "shown") return [["hidden", { text: "Hide all" }], ["disabled", of("Disable all")]];
    if (k === "hidden") return [["shown", { text: "Show all" }], ["disabled", of("Disable all")]];
    if (k === "disabled") return [["enable", { text: "Enable all" }], ["shown", { text: "Enable and show all" }]];
    return [];
  }
  function esDoBatch(k, a2) {
    const h = hass();
    if (k === "main" && a2 === "default") { delete HSC_PREFS.main[key]; hscPrefsSave(h); primaryId = esDefaultMain(h); regVer++; lastSig = ""; return render(); }
    const ids = regs.filter((r) => esOf(r) === k).map((r) => r.entity_id);
    if (a2 === "enable") { for (const id of ids) { const r = regs.find((x) => x.entity_id === id); Object.assign(r, { disabled_by: null }); h.callWS({ type: "config/entity_registry/update", entity_id: id, disabled_by: null }).catch(() => loadRegs(true)); } regVer++; lastSig = ""; return render(); }
    for (const id of ids) esMove(id, a2);
  }
  // the main entity when none is picked: the first by kind, as the cards choose it
  function esDefaultMain(h) {
    const vis = devEntities(h, key).filter((e) => !(h.entities[e] && h.entities[e].entity_category) && DOMAIN_RANK.includes(domainOf(e)));
    vis.sort((a2, b2) => DOMAIN_RANK.indexOf(domainOf(a2)) - DOMAIN_RANK.indexOf(domainOf(b2)));
    return vis[0] || primaryId;
  }
  // move an entity to a section
  function esMove(id, to) {
    const h = hass(), r = regs.find((x) => x.entity_id === id); if (!r) return;
    const from = esOf(r); if (from === to || from === "main") return;
    const upd = (data) => { Object.assign(r, data); return h.callWS({ type: "config/entity_registry/update", entity_id: id, ...data }).catch((err) => { console.warn("home-summaries: entity update failed", err); loadRegs(true); }); };
    if (to === "main") {
      if (r.disabled_by || !h.states[id]) return;
      if (r.hidden_by) upd({ hidden_by: null });
      HSC_PREFS.main[key] = id; primaryId = id; hscPrefsSave(h);
    } else if (to === "shown") upd({ hidden_by: null, disabled_by: null });
    else if (to === "hidden") upd(r.disabled_by ? { hidden_by: "user", disabled_by: null } : { hidden_by: "user" });
    else if (to === "disabled") upd({ disabled_by: "user" });
    regVer++; lastSig = ""; render();
  }
  let confirmOff = false, confirmDel = false, delErr = "", editName = false, labOpen = false;
  async function loadDinfo() {
    if (dinfo.loaded) return; dinfo.loaded = true;
    const h = hass(), dev = h.devices[key], ws = (m) => h.callWS(m).catch(() => null);
    const entryId = dev.primary_config_entry || (dev.config_entries || [])[0];
    const [labels, entry, related] = await Promise.all([ws({ type: "config/label_registry/list" }), entryId ? ws({ type: "config_entries/get_single", entry_id: entryId }) : null,
      ws({ type: "search/related", item_type: "device", item_id: key })]);
    dinfo.labels = labels || []; dinfo.entry = entry && (entry.config_entry || entry); dinfo.related = related || {};
    // the integrations that let this device go (Home Assistant shows Delete only for those)
    const all = await Promise.all((dev.config_entries || []).map((id) => (id === entryId && entry ? Promise.resolve(entry) : ws({ type: "config_entries/get_single", entry_id: id }))));
    dinfo.removable = all.map((e) => e && (e.config_entry || e)).filter((e) => e && e.supports_remove_device);
    if (dinfo.entry && dinfo.entry.domain) { const d = await ws({ type: "diagnostics/get", domain: dinfo.entry.domain }); dinfo.diag = d && d.handlers && d.handlers.device ? entryId : null; }
    lastSig = ""; render();
  }
  function entitySettings(id, st) {
    const h = hass(), reg = h.entities[id] || {}, aId = entityArea(h, id), area = aId && h.areas[aId];
    return `<div class="mi-form">
      <label>Name<output>${esc(reg.name || st.attributes.friendly_name || id)}</output></label>
      <label>Entity ID<output>${esc(id)}</output></label>
      <div class="row"><span style="flex:none">${miIcon((area && area.icon) || "texture-box")}</span><span>Area<small>${esc((area && area.name) || "No area")}</small></span></div>
      <button class="row" data-act="eset:${esc(id)}"><span style="flex:none">${miIcon("cog")}</span><span>Entity settings<small>Name, icon, area, visible and enabled</small></span>${miIcon("chevron-right")}</button>
    </div>`;
  }
  // the device page's groups: what you control, what it measures, its settings, its diagnostics
  const ER_CTRL = new Set(["light", "switch", "fan", "cover", "lock", "climate", "media_player", "vacuum", "humidifier", "water_heater", "valve", "siren", "button", "scene", "script", "select", "number", "input_boolean", "camera", "lawn_mower", "alarm_control_panel", "remote", "text"]);
  function entityRows(h, ids) {
    return ids.map((id) => {
      const s = h.states[id], d = domainOf(id), reg = h.entities[id] || {}, on = !!activeColor(s);
      let ctl = "";
      if (s.state !== "unavailable") {
        if (["switch", "input_boolean"].includes(d)) ctl = `<button class="ds-sw" role="switch" aria-checked="${s.state === "on"}" aria-label="${esc(shortName(h, id, ""))}" data-act="etoggle:${esc(id)}"></button>`;
        else if (["select", "input_select"].includes(d)) ctl = `<select data-esel="${esc(id)}" aria-label="${esc(shortName(h, id, ""))}">${(s.attributes.options || []).map((o) => `<option${o === s.state ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
        else if (["button", "input_button"].includes(d)) ctl = `<button class="mi-btn t" style="height:36px;border-radius:12px" data-act="epress:${esc(id)}">Press</button>`;
      }
      return `<div class="er${on ? " on" : ""}"><button class="epick" data-ent="${esc(id)}" title="Open in the sheet"><span class="ei"><ha-state-icon data-sid="${esc(id)}"></ha-state-icon></span>
          <span class="en"><b>${esc(shortName(h, id, devName(h, key, primaryId)))}</b><small>${esc(fstate(h, s))}${reg.hidden ? " · hidden" : ""}</small></span></button>
        <span class="ec">${ctl}</span>
        <button class="mi-ib" data-act="eset:${esc(id)}" aria-label="Settings of ${esc(shortName(h, id, ""))}" title="Entity settings">${miIcon("cog-outline")}</button></div>`;
    }).join("");
  }
  // [kind, icon, label, [[icon, name, small, action]]]: what uses the device, and the devices that connect through it
  function relLists(h) {
    const rel = dinfo.related || {}, list = (k, path) => (rel[k] || []).map((e) => h.states[e]).filter(Boolean)
      .map((s2) => [null, s2.attributes.friendly_name || s2.entity_id, "", path(s2)]).sort((a2, b2) => a2[1].localeCompare(b2[1]));
    const kids = Object.values(h.devices).filter((d) => d.via_device_id === key)
      .map((d) => [null, d.name_by_user || d.name, [d.manufacturer, d.model].filter(Boolean).join(" "), "dev:" + d.id]).sort((a2, b2) => a2[1].localeCompare(b2[1]));
    return [["automation", "robot", "Automations", list("automation", (s2) => s2.attributes.id ? `go:/config/automation/edit/${s2.attributes.id}` : `eset:${s2.entity_id}`)],
      ["script", "script-text", "Scripts", list("script", (s2) => `go:/config/script/edit/${s2.entity_id.split(".")[1]}`)],
      ["scene", "palette", "Scenes", list("scene", (s2) => s2.attributes.id ? `go:/config/scene/edit/${s2.attributes.id}` : `eset:${s2.entity_id}`)],
      ["group", "google-circles-communities", "Groups", list("group", (s2) => `eset:${s2.entity_id}`)],
      ["devices", "lan", "Connected devices", kids]];
  }
  const back = (label) => `<button class="ds-back" data-act="sub:">${miIcon("arrow-left")}${esc(label)}</button>`;
  function infoView(h, dev) {
    const via = dev.via_device_id && h.devices[dev.via_device_id], conn = (dev.connections || [])[0], e = dinfo.entry;
    const kv = [["Manufacturer", dev.manufacturer], ["Model", [dev.model, dev.model_id && dev.model_id !== dev.model ? `(${dev.model_id})` : ""].filter(Boolean).join(" ")],
      ["Firmware", dev.sw_version], ["Hardware", dev.hw_version], ["Serial number", dev.serial_number], [conn ? conn[0].toUpperCase().replace("ZIGBEE", "Zigbee").replace("BLUETOOTH", "Bluetooth") : "", conn && conn[1]]]
      .filter(([k, v]) => k && v).map(([k, v]) => `<div class="ds-kv"><span>${esc(k)}</span><span>${esc(v)}</span></div>`);
    if (via) kv.push(`<div class="ds-kv"><span>Connected via</span><button data-act="via">${esc(via.name_by_user || via.name)}</button></div>`);
    if (e) kv.push(`<div class="ds-kv"><span>Integration</span><button data-act="go:/config/integrations/integration/${esc(e.domain)}"><img src="https://brands.home-assistant.io/_/${esc(e.domain)}/icon.png" alt="" onerror="this.remove()">${esc(e.title || e.domain)}</button></div>`);
    // diagnostics are for an issue report: here with the device's details, not on the settings themselves
    const diag = dinfo.diag ? `<div class="ds-list"><button class="ds-go" data-act="diag"><span>Download diagnostics<small>For an issue report</small></span>${miIcon("download")}</button></div>` : "";
    return `<div class="mi-form">${kv.length ? `<div class="ds-list">${kv.join("")}</div>` : `<p class="mi-empty">The integration tells nothing more about this device.</p>`}${diag}</div>`;
  }
  function relView(h, k) {
    const r = relLists(h).find(([x]) => x === k); if (!r) return "";
    const [, icon, label, items] = r;
    return `<div class="mi-form"><div class="ds-list">${items.length ? items.map(([, n, small, act]) =>
      `<button class="ds-go" data-act="${esc(act)}">${miIcon(icon)}<span>${esc(n)}${small ? `<small>${esc(small)}</small>` : ""}</span>${miIcon("chevron-right")}</button>`).join("") : `<div class="es-drop">None</div>`}</div></div>`;
  }
  function settings(id, st) {
    const h = hass(), dev = h.devices && h.devices[key];
    if (!dev) return entitySettings(id, st);
    loadDinfo(); loadRegs();
    const admin = !!(h.user && h.user.is_admin), dis = admin ? "" : " disabled";
    // name, area, labels, enabled
    const areas = Object.values(h.areas).sort((a, b) => a.name.localeCompare(b.name));
    const labels = dinfo.labels || [], mine = dev.labels || [];
    const lab = (lid) => labels.find((l) => l.label_id === lid) || { label_id: lid, name: lid };
    const lc = (c) => (c ? (/^#|rgb/.test(c) ? c : `var(--${c}-color, ${c})`) : "");
    if (sub === "entities") return entitiesView(h, admin);
    if (sub === "info") return infoView(h, dev);
    if (sub.startsWith("rel:")) return relView(h, sub.slice(4));
    let out = `<div class="mi-form">
      <div class="ds-list ds-fields">
        ${editName ? `<label class="ds-f edit"><span><small>Name</small><input data-dname value="${esc(dev.name_by_user || dev.name || "")}" placeholder="${esc(dev.name || "")}" autocomplete="off" enterkeyhint="done"></span>
          <button class="mi-ib" data-act="dname-done" aria-label="Done" title="Done">${miIcon("check")}</button></label>`
        : `<button class="ds-f" data-act="dname-edit"${dis}><span><small>Name</small><b>${esc(dev.name_by_user || dev.name || "")}</b></span>${admin ? miIcon("pencil-outline") : ""}</button>`}
        <label class="ds-f"><span><small>Area</small><b>${esc((dev.area_id && h.areas[dev.area_id] && h.areas[dev.area_id].name) || "No area")}</b></span>${admin ? miIcon("unfold-more-horizontal") : ""}
          <select data-darea aria-label="Area"${dis}><option value="">No area</option>${areas.map((a) => `<option value="${esc(a.area_id)}"${a.area_id === dev.area_id ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
        <div class="ds-lwrap"><button class="ds-f" data-act="dlabels" aria-label="Labels: add or remove" aria-haspopup="menu" aria-expanded="${labOpen}"${dis}><span><small>Labels</small>
          ${mine.length ? `<span class="ds-lv">${mine.map((lid) => { const l = lab(lid); return `<span class="ds-label" style="--lc:${esc(lc(l.color))}"><i></i>${esc(l.name)}</span>`; }).join("")}</span>` : `<b class="none">None</b>`}</span>${admin ? `<span class="ds-plus" aria-hidden="true">${miIcon("plus")}</span>` : ""}</button>
          ${labOpen ? `<div class="es-menu ds-ldrop" role="menu" aria-label="Labels">${labels.length ? labels.slice().sort((a, b) => a.name.localeCompare(b.name)).map((l) => `<button role="menuitemcheckbox" aria-checked="${mine.includes(l.label_id)}" data-act="dlabel-tog:${esc(l.label_id)}" style="--lc:${esc(lc(l.color))}"><i></i><span>${esc(l.name)}</span>${mine.includes(l.label_id) ? miIcon("check") : ""}</button>`).join("") : `<small class="mi-hm-t">No labels yet. Make them in Settings › Areas, labels & zones.</small>`}</div>` : ""}</div>
        <div class="ds-f ds-size"><span><small>Card size</small><b>${{ auto: `Automatic (${hscAutoSize(h, key)})`, narrow: "Narrow", normal: "Normal", wide: "Wide", tall: "Tall", big: "Wide and tall" }[HSC_PREFS.size[key] || "auto"]}</b></span>
          <span class="ds-seg" role="radiogroup" aria-label="Card size">${[["auto", "Automatic"], ["narrow", "Narrow"], ["normal", "Normal"], ["wide", "Wide"], ["tall", "Tall"], ["big", "Wide and tall"]].map(([v, l]) => `<button role="radio" aria-checked="${(HSC_PREFS.size[key] || "auto") === v}" data-act="dsize:${v}" aria-label="${l}" title="${l}">${SIZE_ICON[v]}</button>`).join("")}</span></div>
      </div>
`;
    // what can grow gets its own view: device info, entities, and each kind of relationship, as one row each with a count
    const vis = devEntities(h, key);
    const parts = regs ? [[1, "main"], [vis.length - 1, "shown"], [regs.filter((r) => !r.disabled_by && r.hidden_by).length, "hidden"], [regs.filter((r) => r.disabled_by).length, "disabled"]]
      .filter(([n]) => n > 0).map(([n, w]) => `${n} ${w}`).join(" · ") : `${vis.length} shown`;
    const go = (sv, icon, label, small, n) => `<button class="ds-go" data-act="sub:${sv}"><span>${esc(label)}${small ? `<small>${esc(small)}</small>` : ""}</span>${n != null ? `<b class="ds-n">${n}</b>` : ""}${miIcon("chevron-right")}</button>`;
    const rels = relLists(h).filter(([, , , items]) => items.length);
    out += `<div class="ds-list" style="margin-top:6px">
      ${go("info", "information-outline", "Device info", [dev.manufacturer, dev.model].filter(Boolean).join(" ") || "Model, firmware, integration")}
      ${go("entities", "format-list-bulleted", "Device features", parts, regs ? regs.length : vis.length)}</div>`;
    if (rels.length) out += `<p class="ds-sec">Used in and connected to</p><div class="ds-list">${rels.map(([k, icon, label, items]) => go("rel:" + k, icon, label, "", items.length)).join("")}</div>`;
    // the way to the rest
    const url = dev.configuration_url;
    if (url) out += `<div class="ds-list" style="margin-top:6px">
      ${url ? `<button class="ds-go" data-act="visit"><span>Visit device<small>${esc(url.replace(/^homeassistant:\/\//, "").replace(/^https?:\/\//, ""))}</small></span>${miIcon("open-in-new")}</button>` : ""}
</div>`;
    out += `${!admin ? "" : confirmOff ? `<div class="ds-confirm" role="alertdialog" aria-label="Disable this device?"><span><b>Disable this device?</b> Its entities stop working and leave your dashboards until you enable it again on the device page.</span>
        <div><button class="mi-btn t" data-act="ddisable-no">Cancel</button><button class="mi-btn t warn" data-act="ddisable-yes">Disable</button></div></div>`
      : `<button class="ds-danger" data-act="ddisable">${miIcon("power")}Disable device</button>`}
    ${!admin || !(dinfo.removable && dinfo.removable.length) ? "" : confirmDel ? `<div class="ds-confirm" role="alertdialog" aria-label="Delete this device?"><span><b>Delete this device?</b> ${esc(dinfo.removable.map((e) => e.title || e.domain).join(" and "))} forgets it, with its entities, their history settings and its place in your rooms. If it is still around, it may come back as a new device.</span>
        <div><button class="mi-btn t" data-act="ddel-no">Cancel</button><button class="mi-btn t warn" data-act="ddel-yes">Delete</button></div></div>`
      : `<button class="ds-danger" data-act="ddel">${miIcon("delete-outline")}Delete device</button>`}
    ${delErr ? `<small class="es-hint" role="alert">${esc(delErr)}</small>` : ""}
    </div>`;
    return out;
  }
  // the control of the picked entity, by what it is
  function control(id, st) {
    const h = hass(), a = st.attributes, main = id === primaryId, kind = miKind(st), d = domainOf(id);
    const label = shortName(h, id, devName(h, key, primaryId)), ago = miAgo(st.last_changed), on = !MI_OFF.has(st.state);
    if (kind === "level") {
      const lk = miLevel(st), v = miLevelValue(st), off = lk !== "cover" && lk !== "number" && st.state === "off";
      const big = lk === "number" ? `<b data-lvnum>${esc(st.state)}</b> ${esc(a.unit_of_measurement || "")}` : off ? `<b data-lvnum>Off</b>` : `<b data-lvnum>${v}</b> %`;
      const what = lk === "cover" ? "Position" : lk === "fan" ? "Speed" : lk === "light" ? "Brightness" : "Value";
      const input = `<input class="pill" type="range" min="0" max="100" value="${v}" data-lv aria-label="${what}" style="--v:${v}%">`;
      const rows = { light: [btn("power", "Power", "toggle", st.state === "on"), btn("palette", "Colour", "more")],
        fan: [btn("power", "Power", "toggle", st.state === "on"), ...(a.oscillating != null ? [btn("arrow-oscillating", "Oscillate", "osc", !!a.oscillating)] : [])],
        cover: [btn("arrow-up", "Open", "c-open"), btn("stop", "Stop", "c-stop"), btn("arrow-down", "Close", "c-close")] }[lk] || [];
      return `<div class="mi-state"><p class="mi-big">${big}</p><small>${esc(what)} · changed ${ago}</small></div>
        ${main ? hero(stage(lk === "cover" || lk === "light" ? { pos: v } : {}), input, off ? 0 : v) : input}${rows.length ? `<div class="mi-row">${rows.join("")}</div>` : ""}`;
    }
    if (kind === "toggle") {
      const sw = `<button class="mi-switch" role="switch" aria-checked="${st.state === "on"}" data-act="toggle" aria-label="${esc(label)}"><span></span></button>`;
      return `${head(st.state === "on" ? "On" : "Off", `${label} · changed ${ago}`)}${main ? hero(stage(), sw, st.state === "on" ? 100 : 0) : sw}`;
    }
    if (kind === "dial") {
      const t = a.temperature ?? a.target_temp_low, cur = a.current_temperature, unit = h.config && h.config.unit_system ? h.config.unit_system.temperature : "°C";
      const lo = a.min_temp ?? 7, hi = a.max_temp ?? 35, f = typeof t === "number" ? Math.round(Math.max(0, Math.min(1, (t - lo) / (hi - lo))) * 100) : 0;
      const action = a.hvac_action ? miCap(a.hvac_action) : fstate(h, st);
      const note = [typeof cur === "number" ? `Room ${fmt(cur)} ${unit}` : "", typeof t === "number" ? `target ${fmt(t)} ${unit}` : ""].filter(Boolean).join(" · ");
      const modes = (a.hvac_modes || []).slice(0, 4).map((m) => `<button class="mi-btn t" data-act="hvac:${m}" aria-pressed="${st.state === m}">${esc(fstate(h, { ...st, state: m }))}</button>`).join("");
      const set = typeof t === "number" ? `${btn("plus", "Raise target", "t+")}<p class="mi-big"><b>${fmt(t)}</b></p>${btn("minus", "Lower target", "t-")}` : `<p class="mi-big"><b>${esc(fstate(h, st))}</b></p>`;
      return `${head(action, note || label)}${main ? hero(stage(typeof t === "number" ? { t: Math.round(t), f } : {}), set, on ? 100 : 0) : `<div class="mi-row">${set}</div>`}${modes ? `<div class="mi-row">${modes}</div>` : ""}`;
    }
    if (kind === "lock") {
      const locked = st.state === "locked";
      const right = side(locked ? "lock-open-variant" : "lock", locked ? "Unlock" : "Lock", locked ? "unlock" : "lock") + (a.supported_features & 1 ? side("door-open", "Open", "open") : "");
      return `${head(fstate(h, st), `${label} · changed ${ago}`)}${main ? hero(stage(), right, locked ? 100 : 0) : `<div class="mi-row">${right}</div>`}`;
    }
    if (kind === "media") {
      const playing = st.state === "playing";
      const title = a.media_title || fstate(h, st), note = [a.media_artist, a.app_name || a.source].filter(Boolean).join(" · ") || label;
      const right = side("skip-previous", "Previous", "prev") + side(playing ? "pause" : "play", playing ? "Pause" : "Play", "play", playing) + side("skip-next", "Next", "next");
      const vol = typeof a.volume_level === "number" ? `<input class="pill bar" type="range" min="0" max="100" value="${Math.round(a.volume_level * 100)}" data-vol aria-label="Volume" style="--v:${Math.round(a.volume_level * 100)}%">` : "";
      return `${head(title, note)}${main ? hero(stage(), right, playing ? 100 : 0) : `<div class="mi-row">${right}</div>`}${vol}`;
    }
    if (kind === "actions") {
      const cleaning = st.state === "cleaning";
      const right = side(cleaning ? "pause" : "play", cleaning ? "Pause" : "Start", cleaning ? "v-pause" : "v-start", cleaning) + side("home", "Dock", "v-dock") + side("map-marker", "Locate", "v-locate");
      return `${head(fstate(h, st), typeof a.battery_level === "number" ? `Battery ${a.battery_level} %` : `${label} · changed ${ago}`)}${main ? hero(stage(), right, cleaning ? 100 : 0) : `<div class="mi-row">${right}</div>`}`;
    }
    if (kind === "cover") {
      const right = side("arrow-up", "Open", "c-open") + side("stop", "Stop", "c-stop") + side("arrow-down", "Close", "c-close");
      return `${head(fstate(h, st), `${label} · changed ${ago}`)}${main ? hero(stage(), right, on ? 100 : 0) : `<div class="mi-row">${right}</div>`}`;
    }
    if (kind === "press") return `${head(label, `Last pressed ${miAgo(st.state) || "never"}`)}<div class="mi-row">${side(d === "scene" ? "palette" : "gesture-tap", d === "script" ? "Run" : d === "scene" ? "Activate" : "Press", "press")}</div>`;
    if (kind === "camera") {
      const src = a.entity_picture ? `${a.entity_picture}${a.entity_picture.includes("?") ? "&" : "?"}t=${Math.floor(Date.now() / 10000)}` : "";
      return `${src ? `<img class="mi-cam" src="${esc(src)}" alt="${esc(label)}">` : ""}${head(fstate(h, st), label)}`;
    }
    // a reading: the number big beside the drawing, the last day under it
    const n = parseFloat(st.state);
    if (!isNaN(n) && st.state.trim() !== "") {
      const unit = a.unit_of_measurement || "";
      const txt = fstate(h, st).replace(new RegExp(`\\s*${unit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), "");
      const fs = txt.length > 7 ? 32 : txt.length > 5 ? 40 : 52;  // a long number stays inside the column beside the drawing
      const big = `<p class="mi-big" style="font-size:${fs}px"><b data-big="${esc(id)}">${esc(txt)}</b>${unit ? `<span class="u">${esc(unit)}</span>` : ""}</p>`;
      // the main reading and any other reading look the same; only the main one has the device drawn behind it
      return `${hero(main ? stage() : "", `${big}<small class="mi-note">${esc(label)}<br><span data-note="${esc(id)}">updated ${ago}</span></small>`, 0)}${chart(id, st, 112)}`;
    }
    return head(fstate(h, st), `${label} · changed ${ago}`);
  }

  function ents() {
    const h = hass(), cat = (id) => h.entities[id] && h.entities[id].entity_category;
    const ids = devEntities(h, key).filter((id) => h.states[id] && (!h.entities[id] || !h.entities[id].hidden));
    if (!ids.includes(primaryId) && h.states[primaryId]) ids.unshift(primaryId);
    return ids.sort((a, b) => Number(b === primaryId) - Number(a === primaryId) || Number(!!cat(a)) - Number(!!cat(b)));
  }
  // the device art sits in the middle of the control block: the hero plus the rows of buttons right under it
  function placeStage() {
    const s = sh.querySelector(".mi-stage"); if (!s) return;
    const hero = s.parentElement, top = hero.getBoundingClientRect().top;
    let bottom = hero.getBoundingClientRect().bottom;
    for (let n = hero.nextElementSibling; n && n.classList.contains("mi-row"); n = n.nextElementSibling) bottom = n.getBoundingClientRect().bottom;
    s.style.top = (bottom - top) / 2 + "px";
  }
  // "Main + list": every feature as a row with its value; a row opens it
  const editBtn = (h) => (h.user && h.user.is_admin ? `<button class="mi-dedit solo" data-act="pick-edit">${miIcon("pencil-outline")}<span>Edit what shows here</span></button>` : "");
  // rows of features with their values. toggle: the picked one is pressed, and pressing it again goes back to the main feature
  // the control's share of the view: all but a strip, where the way back to the main feature and the first other feature show
  const foldH = (b) => Math.max(240, b.clientHeight - 16 - (b.querySelector(".mi-slot") ? 198 : b.querySelector(".mi-mainb:not([hidden])") ? 238 : b.querySelector(".mi-backbar:not([hidden])") ? 254 : 190)) + "px";
  // a feature you can work (a switch, a light, a number) has its icon on a tinted disc; a reading has the bare icon
  function featureList(list, dname, toggle) {
    const h = hass();
    // under the control: the features as tiles in the tile card's manner, which people know for entities: a round tinted
    // icon, the name over the state. (The device card's layout stays the device's alone.)
    if (toggle) return `<div class="mi-fgrid">${list.map((id) => {
      const st = h.states[id], col = activeColor(st), ro = !HSC_CONTROLLABLE.has(domainOf(id)), tg = HSC_TOGGLE[domainOf(id)] && !["unavailable", "unknown"].includes(st.state), nm = shortName(h, id, dname);
      // the icon of a feature you can switch switches it, as in the tile card; the rest of the tile opens it
      const ic = tg ? `<button class="fi tg" data-tog="${esc(id)}" aria-label="${esc(`${HSC_TOGGLE[domainOf(id)] === "press" ? "Press" : col ? "Turn off" : "Turn on"} ${nm}`)}" title="${esc(HSC_TOGGLE[domainOf(id)] === "press" ? "Press" : col ? "Turn off" : "Turn on")}"><ha-state-icon data-sid="${esc(id)}"></ha-state-icon></button>`
        : `<span class="fi"><ha-state-icon data-sid="${esc(id)}"></ha-state-icon></span>`;
      return `<div class="mi-frow mi-ftile hsc-ringable${id === sel ? " on" : ""}${ro ? " ro" : ""}" role="button" tabindex="0" data-ent="${esc(id)}" aria-pressed="${id === sel}"${col ? "" : " hai-stroked"} style="--fc:${esc(col || "var(--sub)")}">
        ${ic}<span class="fn"><b>${esc(nm)}</b><small>${esc(fstate(h, st))}</small></span></div>`; }).join("")}</div>`;
    return `<div class="mi-flist">${list.map((id) => `<button class="mi-frow${id === sel ? " on" : ""}" data-ent="${esc(id)}"${toggle ? ` aria-pressed="${id === sel}"` : ""}><span class="ei"><ha-state-icon data-sid="${esc(id)}"></ha-state-icon></span>
      <span><b>${esc(shortName(h, id, dname))}${id === primaryId ? `<i class="mi-tag">Main</i>` : ""}</b><small>${esc(fstate(h, h.states[id]))}</small></span>${miIcon(toggle && id === sel ? "close" : "chevron-right")}</button>`).join("")}</div>`;
  }
  // the header's value shows once the control has scrolled out of sight
  // scrolled past the control, its value joins the device's name in the header, after the dot the tile card uses: "Desk · 962 ppm"
  let peekTxt = "";
  function peek() {
    const b = $(".mi-body"), big = b.querySelector(".mi-fold, .mi-hero, .mi-state"), h2 = $(".mi-head h2");
    const show = tab === "control" && !sub && b.scrollTop > Math.min(160, (big ? big.offsetHeight : 160) * 0.5) && peekTxt;
    let v = h2.querySelector(".mi-hv");
    if (!show) { if (v) v.remove(); return; }
    if (!v) { v = document.createElement("button"); v.className = "mi-hv"; v.dataset.act = "to-top"; v.title = "Back to the top"; h2.appendChild(v); }
    if (v.dataset.t !== peekTxt) { v.dataset.t = peekTxt; v.textContent = peekTxt; v.setAttribute("aria-label", `${peekTxt}. Back to the top`); }
  }
  // swap: true rebuilds the view (another tab, another view); "soft" is another feature of the same device, where the tiles
  // stay put, the control fades over and the view glides back up
  function render(swap) {
    if (dragging) return;
    if (swap === "soft" && (!$(".mi-body .mi-fold") || tab !== "control" || pickLayout !== "inbody")) swap = true;
    // back to the main feature: the feature you were on slides down and away, from where it stands
    let ghost = null;
    if (swap === "soft" && !swipeDir && sel === primaryId && prevSel && prevSel !== primaryId && !still()) {
      const b0 = $(".mi-body"), f0 = b0.querySelector(".mi-fold");
      if (f0) { ghost = f0.cloneNode(true); ghost.classList.add("mi-ghost"); Object.assign(ghost.style, { top: (f0.offsetTop - b0.scrollTop) + "px", width: f0.offsetWidth + "px", height: f0.offsetHeight + "px" }); }
    }
    const f = sh.activeElement;
    if (!swap && f && f.matches && f.matches(".mi-form input, .mi-form select")) return;  // a field being edited stays as typed
    const h = hass(), list = ents(), p = h.states[primaryId];
    if (!list.includes(sel)) sel = primaryId;
    const st = h.states[sel];
    if (!st || !p) return close();
    const dv = h.devices && h.devices[key];
    const sig = JSON.stringify([sel, tab, sub, HSC_PREFS.size[key] || "", hscSize(h, key), confirmDel, delErr, !!(dinfo.removable && dinfo.removable.length), hscUpdates(h, key).map((u) => [u.attributes.latest_version, !!u.attributes.in_progress]), editName, labOpen, pickLayout, pickOpen, browse, hdrMenu, regVer, primaryId, esInfo, esMenu, esArm, span, !!hist.get(hk(sel, tab === "history" ? span : 864e5)), tab === "settings" && dv ? [dv.name_by_user, dv.area_id, dv.labels, dinfo.loaded && !!dinfo.labels, confirmOff,
      devEntities(h, key).map((e) => h.states[e] && h.states[e].state)] : 0, ...list.map((id) => { const s = h.states[id]; return [s.state, s.last_changed, s.attributes.brightness, s.attributes.percentage,
      s.attributes.current_position, s.attributes.temperature, s.attributes.hvac_action, s.attributes.media_title, s.attributes.volume_level]; })]);
    if (sig === lastSig) return;
    lastSig = sig;
    const dname = devName(h, key, primaryId);
    // in a view of the settings, the header is the way back: the device and Settings over the view's name
    const SUBS = { entities: "Device features", info: "Device info", "rel:automation": "Automations", "rel:script": "Scripts", "rel:scene": "Scenes", "rel:group": "Groups", "rel:devices": "Connected devices" };
    const inSub = tab === "settings" && sub && SUBS[sub], inBrowse = false;
    $(".mi-hback").hidden = !inSub;
    $(".mi-head small").textContent = inSub ? `${dname} › Settings` : areaNameOf(h, primaryId) || "No area";
    $(".mi-head h2").textContent = inSub ? SUBS[sub] : dname;
    { const hp = $(".mi-hpeek"), txt = fstate(h, st); peekTxt = txt; hp.hidden = true;
      hp.setAttribute("aria-label", `${shortName(h, sel, dname)}: ${txt}. Back to the top`); peek(); }
    const hm = $(".mi-hmenu"); hm.hidden = !hdrMenu; $("[data-act=hdr-menu]").setAttribute("aria-expanded", String(hdrMenu));
    hm.innerHTML = `<small class="mi-hm-t">Back to the main one · prototype</small>` + BACKS.map(([k, l, d]) =>
        `<button role="menuitemradio" aria-checked="${k === backStyle}" data-act="hdr-back:${k}"><span class="mi-hm-c">${k === backStyle ? miIcon("check") : ""}</span><span><b>${l}</b><small>${d}</small></span></button>`).join("");
    $(".mi").style.setProperty("--state", activeColor(st) || activeColor(p) || MI_GREY);
    // body
    const body = $(".mi-body"), top = body.scrollTop;
    let html = inBrowse ? featureList(list, dname) : tab === "history" ? historyView(sel, st) : tab === "settings" ? settings(sel, st) : control(sel, st);
    // an update for the device: said once at the top of the control view, with the button to install it
    const ups = tab === "control" ? hscUpdates(h, key) : [];
    if (ups.length) { const u = ups[0], ua = u.attributes, busy = !!ua.in_progress, admin = !!(h.user && h.user.is_admin);
      html = `<div class="mi-upd">${miIcon("arrow-up-bold")}<span><b>${busy ? "Installing update" : "Update available"}</b><small>${esc([ua.title, ua.latest_version ? `${ua.installed_version || "?"} → ${ua.latest_version}` : ""].filter(Boolean).join(" · "))}${ups.length > 1 ? ` · and ${ups.length - 1} more` : ""}</small></span>
        ${ua.release_url ? `<a class="mi-ib" href="${esc(ua.release_url)}" target="_blank" rel="noreferrer" aria-label="Release notes" title="Release notes">${miIcon("open-in-new")}</a>` : ""}
        ${admin ? `<button class="mi-btn t" data-act="upd-install:${esc(u.entity_id)}"${busy ? " disabled" : ""}>${busy ? "Installing…" : "Install"}</button>` : ""}</div>${html}`; }
    // what the device is, in a word, from its main feature: "Other switch features"
    const kindWord = { light: "light", switch: "switch", media_player: "media player", climate: "thermostat", cover: "cover", fan: "fan", lock: "lock", vacuum: "vacuum", camera: "camera",
      humidifier: "humidifier", water_heater: "water heater", valve: "valve", siren: "siren", lawn_mower: "mower", sensor: "sensor", binary_sensor: "sensor", assist_satellite: "voice assistant" }[domainOf(primaryId)] || "device";
    const away = sel !== primaryId, mainName = shortName(h, primaryId, dname), mainVal = fstate(h, h.states[primaryId]);
    const bend = `<svg viewBox="0 0 40 10" width="40" height="10" aria-hidden="true"><path d="M3 2.5 20 7.5 37 2.5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const backEl = backStyle === "handle" ? "" 
      : backStyle === "bar" ? `<button class="mi-backbar" data-act="pick-main"${away ? "" : " hidden"} aria-label="Back to ${esc(mainName)}"><svg viewBox="0 0 12 22" width="12" height="22" aria-hidden="true"><path d="M9 3 3 11l6 8" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Back to <b>${esc(mainName)}</b></span><small>${esc(mainVal)}</small></button>` : "";
    const sticky = backStyle === "sticky" ? `<button class="mi-backchip" data-act="pick-main"${away ? "" : " hidden"} aria-label="Back to ${esc(mainName)}">${miIcon("arrow-up")}<span>${esc(mainName)}</span><b>${esc(mainVal)}</b></button>` : "";
    const tiles0 = list.filter((id) => backStyle === "tile" ? (away ? id !== sel : id !== primaryId) : id !== primaryId);
    const tiles = backStyle === "tile" && away ? [primaryId, ...tiles0.filter((x) => x !== primaryId)] : tiles0;
    // the handle takes the heading's place, in a slot of one height, so going there and back moves nothing below it
    const heading = `<p class="mi-h mi-fh">${backStyle === "tile" && away ? `${kindWord[0].toUpperCase()}${kindWord.slice(1)} features` : `Other ${kindWord} features`}</p>`;
    const slot = backStyle === "handle" ? `<div class="mi-slot">${away ? `<button class="mi-mainb wide" data-act="pick-main" aria-label="Back to ${esc(mainName)}" title="Back to ${esc(mainName)}"><svg class="bend" viewBox="0 0 44 10" width="44" height="10" aria-hidden="true"><path d="M4 3 22 7.5 40 3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : heading}</div>` : "";
    const feats = tab === "control" && pickLayout === "inbody" && list.length > 1 ? (slot ? `${slot}${featureList(tiles, dname, true)}${editBtn(h)}` : `${backEl}<p class="mi-h mi-fh">${backStyle === "tile" && away ? `${kindWord[0].toUpperCase()}${kindWord.slice(1)} features` : `Other ${kindWord} features`}</p>${featureList(tiles, dname, true)}${editBtn(h)}`) : "";
    const solo = !feats && tab === "control" && !inBrowse ? editBtn(h) : "";
    const all = feats ? `${sticky}<div class="mi-fold">${html}</div>${feats}` : solo ? `<div class="mi-solo">${html}</div>${solo}` : html;
    if (swap === true) body.innerHTML = all;
    else { const tpl = document.createElement("div"); tpl.innerHTML = all; hscMorph(body, tpl); }  // a value changed: patch, don't rebuild
    const view = inBrowse || tab !== "control" ? "" : body.querySelector(".mi-graph, .mi-wait.fill") ? "graph" : "center", fold = body.querySelector(".mi-fold");
    const soloEl = body.querySelector(":scope > .mi-solo");
    body.dataset.view = fold || soloEl ? "" : view; body.toggleAttribute("data-fold", !!fold);
    if (soloEl) soloEl.dataset.view = view;
    // below the fold: the control takes the view but for a sliver, where the features' heading and first row peek in
    if (fold) { fold.dataset.view = view; fold.style.minHeight = foldH(body); }
    body.setAttribute("aria-label", shortName(h, sel, dname));
    body.querySelectorAll("ha-state-icon").forEach((si) => { si.hass = h; si.stateObj = si.dataset.sid ? h.states[si.dataset.sid] : st; });
    placeStage();
    if (swap === "soft") {
      body.scrollTop = top;
      const calm = still(), fd = body.querySelector(".mi-fold");
      setTimeout(() => { swipeDir = 0; }, 0);
      if (ghost) { body.appendChild(ghost); ghost.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(72px)" }], { duration: 280, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }); setTimeout(() => ghost.remove(), 320); }
      if (body.scrollTo) body.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); else body.scrollTop = 0;
      if (fd && fd.animate && !calm) {
        // a feature tapped below rises from below into the view; the main one, coming back, settles in from just above
        const up = sel !== primaryId, across = up && prevSel && prevSel !== primaryId, kids = [...fd.children].filter((el) => !el.classList.contains("mi-upd"));
        if (across && !swipeDir) kids.forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" }));  // from one other feature to the next: a fade
        else if (swipeDir) { const d = swipeDir; kids.forEach((el) => el.animate([{ opacity: 0, transform: `translateX(${d * 64}px)` }, { opacity: 1, transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" })); }
        else kids.forEach((el, n) => el.animate(up ? [{ opacity: 0, transform: "translateY(56px)" }, { opacity: 1, transform: "none" }] : [{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, transform: "none" }],
          { duration: up ? 360 : 300, delay: (up ? n * 35 : 120 + n * 20), easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
        // and the tile you came from, or went to, answers


        const bb = body.querySelector(".mi-backbar:not([hidden]), .mi-backchip:not([hidden]), .mi-mainb:not([hidden])");
        if (bb && sel !== primaryId) bb.animate([{ opacity: 0, transform: "translateY(-6px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
    } else if (swap) { body.scrollTop = 0; body.classList.remove("swap"); void body.offsetWidth; body.classList.add("swap"); } else body.scrollTop = top;
    // chips: the main entity pinned and filled, the others stroked
    let chips = $(".mi-chips"); const left = chips.scrollLeft;
    chips.hidden = list.length < 2 || pickLayout === "inbody";  // one entity: the device is the entity, nothing to pick
    chips.setAttribute("aria-label", `Entities of ${dname}`);
    const chipsEl = chips; chips = document.createElement("div"); chipsEl.dataset.layout = pickLayout;
    const chip = (id, extra = "") => {
      const s2 = h.states[id], b = document.createElement("button");
      b.className = "mi-chip" + (id === primaryId ? " main" : "") + extra; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(id === sel && !inBrowse)); b.dataset.ent = id;
      if (id !== primaryId) b.setAttribute("hai-stroked", "");
      const si = document.createElement("ha-state-icon"); si.dataset.sid = id; si.hass = h; si.stateObj = s2; b.appendChild(si);
      const t = document.createElement("span"); t.innerHTML = `<b></b><small></small>`;
      t.querySelector("b").textContent = shortName(h, id, dname); t.querySelector("small").textContent = fstate(h, s2); b.appendChild(t);
      return b;
    };
    const btnEl = (html) => { const w = document.createElement("div"); w.innerHTML = html.trim(); return w.firstChild; };
    const name = (id) => shortName(h, id, dname), others = list.filter((id) => id !== sel);
    const chev = `<span class="mi-chev">${miIcon(pickOpen ? "chevron-down" : "chevron-up")}</span>`;
    // the full list, popping up over the body from the bar: every feature with its value, and the way to edit them
    const popList = () => {
      const pop = btnEl(`<div class="mi-pop mi-drop wide" role="listbox" aria-label="Features of ${esc(dname)}"></div>`);
      list.forEach((id) => {
        const r = btnEl(`<button class="mi-drow" role="option" aria-selected="${id === sel}" data-ent="${esc(id)}"><ha-state-icon></ha-state-icon><b></b><small></small>${id === sel ? miIcon("check") : "<i></i>"}</button>`);
        const si = r.querySelector("ha-state-icon"); si.dataset.sid = id; si.hass = h; si.stateObj = h.states[id];
        r.querySelector("b").textContent = name(id);
        if (id === primaryId) r.querySelector("b").insertAdjacentHTML("beforeend", `<i class="mi-tag">Main</i>`);
        r.querySelector("small").textContent = fstate(h, h.states[id]);
        pop.appendChild(r);
      });

      return pop;
    };
    // away from the main feature, the way back to it comes first
    const back = () => { if (sel === primaryId) return; const b = chip(primaryId, " mi-pill mi-backp"); b.querySelector("small").remove(); b.insertAdjacentHTML("afterbegin", miIcon("arrow-left")); b.title = "Back to the main feature"; chips.appendChild(b); };
    if (pickLayout === "bar") {
      back();
      chips.appendChild(btnEl(`<button class="mi-bar" data-act="pick-open" aria-haspopup="listbox" aria-expanded="${pickOpen}">${miIcon("shape-outline")}<b>Other device features</b><span class="mi-count">${others.length}</span>${chev}</button>`));
      if (pickOpen) chips.appendChild(popList());
    } else if (pickLayout === "peek") {
      const row = btnEl(`<div class="mi-peek"></div>`);
      (sel === primaryId ? others : [primaryId, ...others.filter((id) => id !== primaryId)]).forEach((id) => row.appendChild(chip(id, " mi-pill")));
      chips.appendChild(row);
      chips.appendChild(btnEl(`<button class="mi-allb" data-act="pick-open" aria-haspopup="listbox" aria-expanded="${pickOpen}" aria-label="All ${list.length} features" title="All features"><span>All</span>${chev}</button>`));
      if (pickOpen) chips.appendChild(popList());
    }
    hscMorph(chipsEl, chips); chips = chipsEl;
    chips.querySelectorAll("ha-state-icon[data-sid]").forEach((si) => { si.hass = h; si.stateObj = h.states[si.dataset.sid]; });
    if (pickLayout === "strip") chips.scrollLeft = left;
    // views
    const kind = miKind(st), read = !MI_CONTROLS.has(kind);
    const TABS = [["control", read ? (kind === "camera" ? "Live" : "Reading") : "Control", read ? "eye-outline" : "tune-variant"], ["history", "History", "chart-line"], ["settings", "Settings", "cog-outline"]];
    $(".mi-tabs").hidden = inBrowse;
    { const tb = document.createElement("div"); tb.innerHTML = TABS.map(([t, l, n]) => `<button role="tab" aria-selected="${t === tab}" data-tab="${t}">${miIcon(n)}${l}</button>`).join(""); hscMorph($(".mi-tabs"), tb); }
    { const fd = body.querySelector(".mi-fold"); if (fd) fd.style.minHeight = foldH(body); }  // again, now that the bar under the body is gone
  }

  // what the buttons do
  function act(name, el) {
    const h = hass(), st = h.states[sel], a = st && st.attributes, d = domainOf(sel), call = (dom, svc, data = {}) => h.callService(dom, svc, { entity_id: sel, ...data });
    const step = (a && a.target_temp_step) || (h.config && h.config.unit_system && h.config.unit_system.temperature === "°F" ? 1 : 0.5);
    if (name === "close") return close();
    if (name === "more") { close(); return openMoreInfo(host, sel); }
    if (name === "esettings") name = "eset:" + sel;
    // an entity's own settings: Home Assistant's entity settings dialog
    if (name.startsWith("eset:")) { close(); return host.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: name.slice(5), view: "settings" }, bubbles: true, composed: true })); }
    if (name.startsWith("etoggle:")) return h.callService("homeassistant", "toggle", { entity_id: name.slice(8) });
    if (name.startsWith("epress:")) { const e = name.slice(7); return h.callService(domainOf(e), "press", { entity_id: e }); }
    if (name.startsWith("go:")) { close(); return history_push(name.slice(3)); }
    if (name === "hdr-menu") { hdrMenu = !hdrMenu; lastSig = ""; return render(); }
    if (name.startsWith("hdr-back:")) { backStyle = name.slice(9); try { localStorage.setItem("hsc-back", backStyle); } catch (e) {} hdrMenu = false; lastSig = ""; return render(true); }
    if (name.startsWith("hdr-motion:")) { motion = name.slice(11); try { localStorage.setItem("hsc-motion", motion); } catch (e) {} hdrMenu = false; lastSig = ""; return render(); }
    if (name.startsWith("hdr-layout:")) { pickLayout = name.slice(11); try { localStorage.setItem("hsc-picker", pickLayout); } catch (e) {} pickOpen = browse = hdrMenu = false; lastSig = ""; return render(); }
    if (name.startsWith("span:")) { span = Number(name.slice(5)); lastSig = ""; return render(); }
    if (name === "pick-edit") { pickOpen = false; tab = "settings"; sub = "entities"; esInfo = esMenu = esArm = ""; loadRegs(true); lastSig = ""; return render(true); }
    if (name.startsWith("upd-install:")) return h.callService("update", "install", { entity_id: name.slice(12) });
    if (name === "to-top") { const b = $(".mi-body"); return b.scrollTo ? b.scrollTo({ top: 0, behavior: still() ? "auto" : "smooth" }) : (b.scrollTop = 0); }
    if (name === "pick-main") { prevSel = sel; sel = primaryId; pickOpen = false; lastSig = ""; return render("soft"); }
    if (name === "pick-open") { pickOpen = !pickOpen; lastSig = ""; return render(); }
    if (name === "pick-browse") { browse = !browse; lastSig = ""; return render(true); }
    if (name.startsWith("pick-step:")) { const l = ents(), i = l.indexOf(sel); sel = l[(i + Number(name.slice(10)) + l.length) % l.length]; lastSig = ""; return render(true); }
    if (name.startsWith("sub:")) { browse = false; sub = name.slice(4); esInfo = esMenu = esArm = ""; if (sub) loadRegs(true); lastSig = ""; return render(true); }
    if (name.startsWith("es-info:")) { const k = name.slice(8); esInfo = esInfo === k ? "" : k; lastSig = ""; return render(); }
    if (name.startsWith("es-menu:")) { const k = name.slice(8); esMenu = esMenu === k ? "" : k; esArm = ""; lastSig = ""; return render(); }
    if (name.startsWith("es-batch:")) {
      const [, k, a2] = name.split(":"), item = esBatch(k).find(([x]) => x === a2);
      if (item && item[1].confirm && esArm !== k + ":" + a2) { esArm = k + ":" + a2; lastSig = ""; return render(); }
      esMenu = esArm = ""; esDoBatch(k, a2); lastSig = ""; return render();
    }
    const upd = (data) => h.callWS({ type: "config/device_registry/update", device_id: key, ...data }).catch((err) => console.warn("home-summaries: device update failed", err));
    if (name === "dname-edit") { editName = true; lastSig = ""; render(); const i = sh.querySelector("[data-dname]"); if (i) { i.focus(); i.select(); } return; }
    if (name === "dname-done") { const i = sh.querySelector("[data-dname]"); if (i) i.blur(); return; }
    if (name === "dlabels") { labOpen = !labOpen; lastSig = ""; return render(); }
    if (name.startsWith("dlabel-tog:")) { const dev = h.devices[key], id = name.slice(11), cur = dev.labels || []; return upd({ labels: cur.includes(id) ? cur.filter((l) => l !== id) : [...cur, id] }); }
    if (name.startsWith("dlabel-rm:")) { const dev = h.devices[key]; return upd({ labels: (dev.labels || []).filter((l) => l !== name.slice(10)) }); }
    if (name === "ddisable") { confirmOff = true; lastSig = ""; render(); const c = sh.querySelector(".ds-confirm"); if (c) { c.scrollIntoView({ block: "nearest" }); c.querySelector("button").focus(); } return; }
    if (name.startsWith("dsize:")) { const v = name.slice(6); if (v === "auto") delete HSC_PREFS.size[key]; else HSC_PREFS.size[key] = v; hscPrefsSave(h); lastSig = ""; return render(); }
    if (name === "ddel") { confirmDel = true; delErr = ""; lastSig = ""; render(); const c = [...sh.querySelectorAll(".ds-confirm")].pop(); if (c) { c.scrollIntoView({ block: "nearest" }); c.querySelector("button").focus(); } return; }
    if (name === "ddel-no") { confirmDel = false; lastSig = ""; return render(); }
    if (name === "ddel-yes") {
      confirmDel = false;
      (async () => { try { for (const e of dinfo.removable) await h.callWS({ type: "config/device_registry/remove_config_entry", device_id: key, config_entry_id: e.entry_id }); close(); }
        catch (err) { delErr = `Couldn't delete: ${(err && err.message) || "the integration refused"}`; lastSig = ""; render(); } })();
      return;
    }
    if (name === "ddisable-no") { confirmOff = false; lastSig = ""; return render(); }
    if (name === "ddisable-yes") { confirmOff = false; return upd({ disabled_by: "user" }); }
    if (name.startsWith("dev:")) {
      const v = name.slice(4), p = typeof hscDevices === "function" && hscDevices(h).find((x) => x.key === v);
      if (p) return openDeviceDialog(host, v, p.id);
      close(); return history_push(`/config/devices/device/${v}`);
    }
    if (name === "via") {
      const v = h.devices[key].via_device_id, p = typeof hscDevices === "function" && hscDevices(h).find((x) => x.key === v);
      if (p) return openDeviceDialog(host, v, p.id);
      close(); return history_push(`/config/devices/device/${v}`);
    }
    if (name === "visit") { const u = h.devices[key].configuration_url; if (u.startsWith("homeassistant://")) { close(); return history_push(u.slice(15)); } return window.open(u, "_blank", "noopener"); }
    if (name === "diag") {
      return h.callWS({ type: "auth/sign_path", path: `/api/diagnostics/config_entry/${dinfo.diag}/device/${key}` }).then((r) => {
        const a2 = document.createElement("a"); a2.href = r.path; a2.download = ""; document.body.appendChild(a2); a2.click(); a2.remove();
      }).catch((err) => console.warn("home-summaries: diagnostics failed", err));
    }
    if (name === "dsettings") { close(); history_push(`/config/devices/device/${key}`); return; }
    if (el) { el.classList.remove("settle"); void el.offsetWidth; el.classList.add("settle"); }
    if (name === "toggle") return call(["light", "switch", "fan", "input_boolean", "siren", "humidifier"].includes(d) ? d : "homeassistant", "toggle");
    if (name === "osc") return call("fan", "oscillate", { oscillating: !a.oscillating });
    if (name.startsWith("hvac:")) return call("climate", "set_hvac_mode", { hvac_mode: name.slice(5) });
    if (name === "t+" || name === "t-") { const t = a.temperature ?? a.target_temp_low; return call("climate", "set_temperature", { temperature: Math.round((t + (name === "t+" ? step : -step)) * 10) / 10 }); }
    if (name === "lock" || name === "unlock" || name === "open") return call("lock", name);
    if (name === "prev") return call("media_player", "media_previous_track");
    if (name === "next") return call("media_player", "media_next_track");
    if (name === "play") return call("media_player", "media_play_pause");
    if (name === "v-start") return call("vacuum", "start");
    if (name === "v-pause") return call("vacuum", "pause");
    if (name === "v-dock") return call("vacuum", "return_to_base");
    if (name === "v-locate") return call("vacuum", "locate");
    if (name === "c-open") return call("cover", "open_cover");
    if (name === "c-stop") return call("cover", "stop_cover");
    if (name === "c-close") return call("cover", "close_cover");
    if (name === "press") return call(d, d === "scene" || d === "script" ? "turn_on" : "press");
  }
  function history_push(path) { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
  function setLevel(v) {
    const h = hass(), st = h.states[sel], a = st.attributes, d = domainOf(sel), lk = miLevel(st), call = (dom, svc, data = {}) => h.callService(dom, svc, { entity_id: sel, ...data });
    if (lk === "light") return v === 0 ? call("light", "turn_off") : call("light", "turn_on", { brightness_pct: v });
    if (lk === "fan") return v === 0 ? call("fan", "turn_off") : call("fan", "set_percentage", { percentage: v });
    if (lk === "cover") return call("cover", "set_cover_position", { position: v });
    if (lk === "number") { const lo = a.min ?? 0, hi = a.max ?? 100, s = a.step || 1; return call(d, "set_value", { value: Math.round((lo + (v / 100) * (hi - lo)) / s) * s }); }
  }

  const sheet = $(".mi-sheet");
  sheet.addEventListener("click", (e) => {
    const tog = e.target.closest("[data-tog]");
    if (tog) { e.stopPropagation(); const id = tog.dataset.tog, d = domainOf(id), how = HSC_TOGGLE[d], hh = hass();
      if (how === "press") hh.callService(d, "press", { entity_id: id }); else if (how === "on") hh.callService(d, "turn_on", { entity_id: id }); else hh.callService(d, "toggle", { entity_id: id });
      return; }
    const t = e.target.closest("[data-ent],[data-tab],[data-act]");
    if (esMenu && !(t && t.dataset.act && /^es-(menu|batch):/.test(t.dataset.act))) { esMenu = esArm = ""; lastSig = ""; render(); }
    if (labOpen && !(t && t.dataset.act && /^dlabel/.test(t.dataset.act))) { labOpen = false; lastSig = ""; render(); }
    if (hdrMenu && !(t && t.dataset.act && /^hdr-/.test(t.dataset.act))) { hdrMenu = false; lastSig = ""; render(); }
    if (pickOpen && !(t && (t.dataset.act === "pick-open" || t.closest(".mi-pop, .mi-sgrid")))) { pickOpen = false; lastSig = ""; render(); }
    if (!t) return;
    // an entity row in the settings opens that entity's control; a chip keeps the view
    if (t.dataset.ent) { const row = t.closest(".er, .mi-frow"), was = pickOpen; browse = false; pickOpen = false;
      if (t.dataset.ent !== sel || row || was) { const soft = t.matches(".mi-ftile"); prevSel = sel; sel = t.matches(".mi-frow[aria-pressed=true]") ? primaryId : t.dataset.ent; if (row) tab = "control"; lastSig = ""; render(soft ? "soft" : true); } return; }
    if (t.dataset.tab) { if (t.dataset.tab !== tab || sub) { tab = t.dataset.tab; sub = ""; lastSig = ""; render(true); } return; }
    act(t.dataset.act, t);
  });
  let dragId = null;
  sheet.addEventListener("dragstart", (e) => { const r = e.target.closest && e.target.closest(".es-row[draggable=true]"); if (!r) return; dragId = r.dataset.eid; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", dragId); r.classList.add("dragging"); });
  sheet.addEventListener("dragend", () => { dragId = null; sh.querySelectorAll(".dragging, .es-over").forEach((x) => x.classList.remove("dragging", "es-over")); });
  sheet.addEventListener("dragover", (e) => { const s2 = dragId && e.target.closest && e.target.closest(".es-sec"); if (!s2) return; e.preventDefault(); sh.querySelectorAll(".es-over").forEach((x) => x !== s2 && x.classList.remove("es-over")); s2.classList.add("es-over"); });
  sheet.addEventListener("drop", (e) => { const s2 = dragId && e.target.closest && e.target.closest(".es-sec"); if (!s2) return; e.preventDefault(); const id = dragId; dragId = null; esMove(id, s2.dataset.sec); });
  sheet.addEventListener("pointermove", (e) => { const g = e.target.closest && e.target.closest(".mi-graph"); if (g) point(g, e); });
  sheet.addEventListener("pointerdown", (e) => { const g = e.target.closest && e.target.closest(".mi-graph"); if (g) point(g, e); });
  sheet.addEventListener("pointerout", (e) => { const g = e.target.closest && e.target.closest(".mi-graph"); if (g && !g.contains(e.relatedTarget)) unpoint(g); });
  sheet.addEventListener("input", (e) => {
    const t = e.target;
    if (t.matches("[data-lv]")) {
      dragging = true;
      const v = +t.value, st = hass().states[sel], lk = miLevel(st);
      t.style.setProperty("--v", v + "%");
      const num = sh.querySelector("[data-lvnum]");
      if (num && lk !== "number") { num.textContent = v === 0 && lk !== "cover" ? "Off" : String(v); num.nextSibling && (num.nextSibling.textContent = v === 0 && lk !== "cover" ? "" : " %"); }
      if (sel === primaryId && (lk === "cover" || lk === "light") && (window.HAI_ART.devices[devArtKey(hass(), key, primaryId)] || {}).pos) { const s = sh.querySelector(".mi-stage"); if (s) { s.outerHTML = stage({ pos: v }); placeStage(); } }
    }
    if (t.matches("[data-vol]")) { dragging = true; t.style.setProperty("--v", t.value + "%"); }
  });
  sheet.addEventListener("focusout", (e) => { if (e.target.matches && e.target.matches("[data-dname]")) setTimeout(() => { editName = false; lastSig = ""; render(); }, 0); });
  sheet.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".mi-ftile")) { e.preventDefault(); e.target.click(); } });
  sheet.addEventListener("keydown", (e) => { if (e.target.matches && e.target.matches("[data-dname]") && e.key === "Escape") { e.stopPropagation(); const dev = hass().devices[key]; e.target.value = dev.name_by_user || dev.name || ""; e.target.blur(); } });
  sheet.addEventListener("change", (e) => {
    const t = e.target, h = hass(), upd = (data) => h.callWS({ type: "config/device_registry/update", device_id: key, ...data }).catch((err) => console.warn("home-summaries: device update failed", err));
    if (t.matches("[data-dname]")) { const dev = h.devices[key], v = t.value.trim(); t.blur(); if (v !== (dev.name_by_user || dev.name || "")) upd({ name_by_user: v && v !== dev.name ? v : null }); }
    if (t.matches("[data-darea]")) { t.blur(); upd({ area_id: t.value || null }); }
    if (t.matches("[data-dlabel]") && t.value) { const v = t.value; t.blur(); upd({ labels: [...(h.devices[key].labels || []), v] }); }
    if (t.matches("[data-emove]")) { t.blur(); return esMove(t.dataset.emove, t.value); }
    if (t.matches("[data-esel]")) { t.blur(); const id = t.dataset.esel; h.callService(domainOf(id), "select_option", { entity_id: id, option: t.value }); }
    if (t.matches("[data-lv]")) { dragging = false; lastSig = ""; setLevel(+t.value); }
    if (t.matches("[data-vol]")) { dragging = false; lastSig = ""; hass().callService("media_player", "volume_set", { entity_id: sel, volume_level: +t.value / 100 }); }
  });

  const timer = setInterval(() => render(), 1000);
  let closing = false;
  // The sheet comes out of the card that opened it and goes back into it. On a wide screen it also opens near that card:
  // centred on it as far as the window allows.
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fromCard = () => {
    if (!origin || !origin.isConnected || matchMedia("(max-width:600px)").matches) return null;  // a phone keeps the plain bottom sheet
    const c = origin.getBoundingClientRect(), r = sheet.getBoundingClientRect();
    if (!c.width || !r.width) return null;
    return { transformOrigin: "0 0", transform: `translate(${c.left - r.left}px, ${c.top - r.top}px) scale(${c.width / r.width}, ${c.height / r.height})`, opacity: 0 };
  };
  function place() {
    if (!origin || !origin.isConnected || matchMedia("(max-width:600px)").matches) return;
    const c = origin.getBoundingClientRect(), W = sheet.offsetWidth, H = sheet.offsetHeight, m = 16;
    const left = Math.max(m, Math.min(innerWidth - W - m, c.left + c.width / 2 - W / 2)), top = Math.max(m, Math.min(innerHeight - H - m, c.top + c.height / 2 - H / 2));
    Object.assign(sheet.style, { position: "fixed", left: left + "px", top: top + "px", margin: "0" });
  }
  function close(now) {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    document.removeEventListener("keydown", onKey);
    const done = () => root.remove();
    if (now === true || still()) return done();
    const to = fromCard();
    if (to && sheet.animate) {
      $(".mi").classList.remove("in"); $(".mi").classList.add("out");
      sheet.style.animation = "none";
      sheet.animate([{ transformOrigin: "0 0", transform: "none", opacity: 1 }, to], { duration: 220, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
      return setTimeout(done, 210);
    }
    $(".mi").classList.remove("in"); $(".mi").classList.add("out");
    setTimeout(done, 180);
  }
  hscSheetDrag(sheet, [sh.querySelector(".hsc-grab"), sh.querySelector(".mi-head")], (now) => close(now), [sh.querySelector(".mi-body")]);
  sh.querySelector(".mi-body").addEventListener("scroll", peek, { passive: true });
  // swipe the control sideways: the next feature (left) or the one before (right), the main one first
  { const b = sh.querySelector(".mi-body"); let sx = null, sy = 0;
    b.addEventListener("touchstart", (e) => { const t = e.target;
      sx = e.touches.length === 1 && tab === "control" && !sub && t.closest && t.closest(".mi-fold") && !t.closest("input, select, textarea, .mi-graph, .mi-upd, button") ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
    b.addEventListener("touchend", (e) => {
      if (sx === null) return; const c = e.changedTouches[0], dx = c.clientX - sx, dy = c.clientY - sy; sx = null;
      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const l = ents(), order = [primaryId, ...l.filter((x) => x !== primaryId)], i = order.indexOf(sel), n = i + (dx < 0 ? 1 : -1);
      if (i < 0 || n < 0 || n >= order.length) {  // nothing further that way: a small nudge says so
        const fd = b.querySelector(".mi-fold"); if (fd && fd.animate && !still()) fd.animate([{ transform: "none" }, { transform: `translateX(${dx < 0 ? -14 : 14}px)` }, { transform: "none" }], { duration: 260, easing: "ease-out" }); return; }
      prevSel = sel; sel = order[n]; swipeDir = dx < 0 ? 1 : -1; lastSig = ""; render("soft");
    }, { passive: true });
  }
  // the fold follows the body's height (the sheet opening, the keyboard, a turned phone)
  if (window.ResizeObserver) new ResizeObserver(() => { const b = sh.querySelector(".mi-body"), fd = b && b.querySelector(".mi-fold"); if (fd) fd.style.minHeight = foldH(b); }).observe(sh.querySelector(".mi-body"));
  const onKey = (e) => {
    if (e.key === "Enter" && e.target === root && sh.activeElement && sh.activeElement.matches("[data-dname]")) sh.activeElement.blur();
    if (e.key === "Escape") close();
  };
  document.addEventListener("keydown", onKey);
  $(".mi").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  document.body.appendChild(root);
  render();
  place();
  { const from = !still() && fromCard();
    if (from && sheet.animate) { sheet.style.animation = "none"; sheet.animate([from, { transformOrigin: "0 0", transform: "none", opacity: 1 }], { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" }); } }
  sheet.focus();
}
