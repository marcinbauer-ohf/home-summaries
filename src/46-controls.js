// ---------------------------------------------------------------------------
// One pattern for every entity's big control (prototype, on its own test page for now; the device sheet still uses
// its older layouts). Three zones, always in this order:
//   1. the state: large, with one quiet line of context
//   2. one primary control, picked from six blocks by what the entity does:
//      slider (a level) · switch (on or off) · stepper (a set-point) · actions (things to press) ·
//      picker (a choice, or typed input) · readout (nothing to do: a chart, a timeline, a picture)
//   3. options: chips in one style (modes, presets, colour, source…), grouped under small labels
// The slider, the switch and the stepper share one footprint (a tall pill), so devices read alike at a glance.

const CX_COLORS = [["Warm", null, 2700], ["Neutral", null, 4000], ["Cool", null, 6000], ["Red", [255, 59, 48]], ["Orange", [255, 149, 0]], ["Yellow", [255, 214, 10]], ["Green", [52, 199, 89]],
  ["Teal", [48, 176, 199]], ["Blue", [0, 122, 255]], ["Purple", [175, 82, 222]], ["Pink", [255, 45, 85]]];
const cxCap = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
const cxEsc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cxNum = (n) => (Math.round(n * 10) / 10).toString();

// what the entity is, as a block and its particulars
function cxModel(hass, st) {
  const id = st.entity_id, d = id.split(".")[0], a = st.attributes, s = st.state, name = a.friendly_name || id;
  const gone = s === "unavailable" || s === "unknown";
  const say = (x) => (hass.formatEntityState ? hass.formatEntityState({ ...st, state: x }) : cxCap(x));
  const chipset = (label, list, cur, act) => (list && list.length ? { label, chips: list.map((m) => ({ text: cxCap(m), on: m === cur, a: `${act}:${m}` })) } : null);
  const m = { d, name, gone, state: gone ? "Unavailable" : say(s), note: "", block: "readout", opts: [] };
  if (gone) { m.block = "none"; return m; }
  const slider = (v, label, act, unit = "%") => { m.block = "slider"; m.v = Math.round(v); m.sl = { label, act }; m.state = `${Math.round(v)}${unit === "%" ? " %" : ""}`; };
  if (d === "light") {
    const dim = (a.supported_color_modes || []).some((x) => x !== "onoff"), on = s === "on";
    if (dim) { slider(on ? ((a.brightness ?? 255) / 255) * 100 : 0, "Brightness", "bright"); if (!on) m.state = "Off"; m.note = on ? "Brightness" : "Drag up to turn on"; }
    else { m.block = "switch"; m.on = on; }
    const modes = a.supported_color_modes || [], col = modes.some((x) => ["hs", "rgb", "rgbw", "rgbww", "xy"].includes(x)), ct = modes.includes("color_temp") || col;
    if (ct || col) m.opts.push({ label: "Colour", swatches: CX_COLORS.filter(([, rgb]) => (rgb ? col : ct)).map(([n, rgb, k]) => ({ text: n, css: rgb ? `rgb(${rgb.join(",")})` : hscKelvin(k), a: rgb ? `rgb:${rgb.join(",")}` : `kelvin:${k}`,
      on: on && (rgb ? String(a.rgb_color) === String(rgb) && a.color_mode !== "color_temp" : a.color_mode === "color_temp" && Math.abs((a.color_temp_kelvin || 0) - k) < 300) })) });
    if (a.effect_list && a.effect_list.length) m.opts.push(chipset("Effect", a.effect_list.slice(0, 8), a.effect, "effect"));
  } else if (d === "fan") {
    const on = s === "on";
    if (typeof a.percentage === "number" || (a.supported_features & 1)) { slider(on ? (a.percentage ?? 100) : 0, "Speed", "fanpct"); if (!on) m.state = "Off"; m.note = on ? "Speed" : "Drag up to turn on"; }
    else { m.block = "switch"; m.on = on; }
    const more = [];
    if (a.oscillating != null) more.push({ text: "Oscillate", on: !!a.oscillating, a: "osc" });
    if (a.direction) more.push({ text: a.direction === "reverse" ? "Reverse" : "Forward", on: a.direction === "reverse", a: "dir" });
    if (more.length) m.opts.push({ label: "Airflow", chips: more });
    m.opts.push(chipset("Preset", a.preset_modes, a.preset_mode, "fanpreset"));
  } else if (d === "cover" || d === "valve") {
    const moving = s === "opening" || s === "closing";
    if (typeof a.current_position === "number") { slider(a.current_position, "Position", d === "cover" ? "coverpos" : "valvepos"); m.state = a.current_position === 0 ? "Closed" : a.current_position === 100 ? "Open" : `${a.current_position} % open`; m.note = moving ? cxCap(s) : "Position";
      if (moving) m.opts.push({ label: "", chips: [{ text: "Stop", icon: "mdi:stop", a: "stop" }] }); }
    else if (d === "valve") { m.block = "switch"; m.on = s === "open"; }
    else { m.block = "actions"; m.acts = [{ icon: "mdi:arrow-up", text: "Open", a: "open" }, { icon: "mdi:stop", text: "Stop", a: "stop" }, { icon: "mdi:arrow-down", text: "Close", a: "close" }]; }
  } else if (["switch", "input_boolean", "siren", "remote", "automation"].includes(d)) {
    m.block = "switch"; m.on = s === "on";
    if (d === "automation") { m.note = a.last_triggered ? "Ran before" : "Never ran"; m.opts.push({ label: "", chips: [{ text: "Run now", icon: "mdi:play", a: "trigger" }] }); }
  } else if (d === "climate" || d === "water_heater" || d === "humidifier") {
    const hum = d === "humidifier", t = hum ? a.humidity : a.temperature ?? a.target_temp_low, unit = hum ? "%" : "°";
    const lo = hum ? a.min_humidity ?? 0 : a.min_temp ?? 7, hi = hum ? a.max_humidity ?? 100 : a.max_temp ?? 35, step = hum ? 5 : a.target_temp_step || 0.5;
    const off = s === "off";
    if (typeof t === "number") { m.block = "stepper"; m.st = { v: t, lo, hi, step, unit, off }; }
    m.state = hum ? (off ? "Off" : `Target ${t} %`) : a.hvac_action ? cxCap(a.hvac_action) : say(s);
    const cur = hum ? a.current_humidity : a.current_temperature;
    m.note = typeof cur === "number" ? `Now ${cxNum(cur)}${hum ? " %" : "°"}` : "";
    if (d === "climate") { m.opts.push(chipset("Mode", a.hvac_modes, s, "hvac")); m.opts.push(chipset("Preset", a.preset_modes, a.preset_mode, "preset")); m.opts.push(chipset("Fan", a.fan_modes, a.fan_mode, "fanmode")); }
    if (d === "water_heater") m.opts.push(chipset("Mode", a.operation_list, a.operation_mode || s, "opmode"));
    if (hum) { m.opts.push({ label: "", chips: [{ text: off ? "Turn on" : "Turn off", icon: "mdi:power", on: !off, a: "toggle" }] }); m.opts.push(chipset("Mode", a.available_modes, a.mode, "hummode")); }
  } else if (d === "number" || d === "input_number") {
    const lo = a.min ?? 0, hi = a.max ?? 100, v = parseFloat(s);
    m.block = "slider"; m.v = Math.round(((v - lo) / (hi - lo || 1)) * 100); m.sl = { label: name, act: "number", lo, hi, step: a.step || 1 }; m.state = `${s}${a.unit_of_measurement ? " " + a.unit_of_measurement : ""}`;
  } else if (d === "media_player") {
    const play = s === "playing", off = s === "off" || s === "standby";
    m.block = "actions";
    m.acts = off ? [{ icon: "mdi:power", text: "Turn on", a: "mpon", main: true }] : [{ icon: "mdi:skip-previous", text: "Previous", a: "prev" }, { icon: play ? "mdi:pause" : "mdi:play", text: play ? "Pause" : "Play", a: "playpause", main: true }, { icon: "mdi:skip-next", text: "Next", a: "next" }];
    m.state = a.media_title || say(s); m.note = [a.media_artist, a.app_name || a.source].filter(Boolean).join(" · ");
    if (!off && typeof a.volume_level === "number") m.opts.push({ label: "Volume", range: { v: Math.round(a.volume_level * 100), a: "vol", muted: !!a.is_volume_muted } });
    if (!off) m.opts.push(chipset("Source", (a.source_list || []).slice(0, 8), a.source, "source"));
  } else if (d === "lock") {
    const locked = s === "locked";
    m.block = "actions"; m.acts = [{ icon: locked ? "mdi:lock-open-variant" : "mdi:lock", text: locked ? "Unlock" : "Lock", a: locked ? "unlock" : "lock", main: true }, ...(a.supported_features & 1 ? [{ icon: "mdi:door-open", text: "Open door", a: "unlatch" }] : [])];
  } else if (d === "vacuum" || d === "lawn_mower") {
    const busy = s === "cleaning" || s === "mowing";
    m.block = "actions"; m.acts = [{ icon: busy ? "mdi:pause" : "mdi:play", text: busy ? "Pause" : "Start", a: busy ? "pause" : "start", main: true }, { icon: "mdi:home-import-outline", text: "Dock", a: "dock" }, ...(d === "vacuum" ? [{ icon: "mdi:map-marker", text: "Locate", a: "locate" }] : [])];
    m.note = typeof a.battery_level === "number" ? `Battery ${a.battery_level} %` : "";
    if (d === "vacuum") m.opts.push(chipset("Power", a.fan_speed_list, a.fan_speed, "vacfan"));
  } else if (d === "alarm_control_panel") {
    const armed = s.startsWith("armed");
    m.block = "actions"; m.acts = armed || s === "pending" || s === "triggered" ? [{ icon: "mdi:shield-off-outline", text: "Disarm", a: "disarm", main: true }]
      : [{ icon: "mdi:shield-home-outline", text: "Arm home", a: "armhome" }, { icon: "mdi:shield-lock-outline", text: "Arm away", a: "armaway", main: true }, { icon: "mdi:shield-moon-outline", text: "Arm night", a: "armnight" }];
  } else if (["button", "input_button", "scene", "script"].includes(d)) {
    m.block = "actions"; m.acts = [{ icon: d === "scene" ? "mdi:palette-outline" : d === "script" ? "mdi:play" : "mdi:gesture-tap", text: d === "scene" ? "Activate" : d === "script" ? "Run" : "Press", a: "press", main: true }];
    m.state = name; m.note = d === "script" && s === "on" ? "Running" : "";
  } else if (d === "update") {
    const on = s === "on";
    m.state = on ? "Update available" : "Up to date"; m.note = [a.installed_version, on ? a.latest_version : ""].filter(Boolean).join(" → ");
    if (on) { m.block = "actions"; m.acts = [{ icon: "mdi:arrow-up-bold", text: a.in_progress ? "Installing…" : "Install", a: "install", main: true, off: !!a.in_progress }, { icon: "mdi:debug-step-over", text: "Skip", a: "skip" }]; }
    else m.block = "none";
  } else if (d === "select" || d === "input_select") { m.block = "picker"; m.pick = { options: a.options || [], cur: s };
  } else if (d === "text" || d === "input_text") { m.block = "picker"; m.pick = { input: "text", cur: s };
  } else if (["date", "time", "datetime", "input_datetime"].includes(d)) {
    const type = d === "date" || (d === "input_datetime" && a.has_date && !a.has_time) ? "date" : d === "time" || (d === "input_datetime" && !a.has_date) ? "time" : "datetime-local";
    m.block = "picker"; m.pick = { input: type, cur: type === "datetime-local" ? s.replace(" ", "T").slice(0, 16) : s };
  } else if (d === "camera") { m.block = "readout"; m.read = { picture: a.entity_picture };
  } else if (d === "binary_sensor") { m.block = "readout"; m.read = { timeline: true, on: s === "on" };
  } else {
    const n = parseFloat(s);
    if (!isNaN(n) && s.trim() !== "") { const u = a.unit_of_measurement || ""; m.state = `${typeof hscPrecision === "function" ? n.toFixed(hscPrecision(hass, st)) : s}`; m.unit = u; m.read = { chart: true }; }
    else m.read = {};
  }
  m.opts = m.opts.filter(Boolean);
  return m;
}

// what an action asks of Home Assistant
function cxAct(hass, st, act, val) {
  const id = st.entity_id, d = id.split(".")[0], a = st.attributes, [k, ...rest] = act.split(":"), p = rest.join(":"), call = (dom, svc, data = {}) => hass.callService(dom, svc, { entity_id: id, ...data });
  const T = {
    bright: () => (val <= 0 ? call("light", "turn_off") : call("light", "turn_on", { brightness_pct: val })),
    rgb: () => call("light", "turn_on", { rgb_color: p.split(",").map(Number) }), kelvin: () => call("light", "turn_on", { color_temp_kelvin: +p }), effect: () => call("light", "turn_on", { effect: p }),
    fanpct: () => (val <= 0 ? call("fan", "turn_off") : call("fan", "set_percentage", { percentage: val })), osc: () => call("fan", "oscillate", { oscillating: !a.oscillating }),
    dir: () => call("fan", "set_direction", { direction: a.direction === "reverse" ? "forward" : "reverse" }), fanpreset: () => call("fan", "set_preset_mode", { preset_mode: p }),
    coverpos: () => call("cover", "set_cover_position", { position: val }), valvepos: () => call("valve", "set_valve_position", { position: val }),
    open: () => call(d, d === "valve" ? "open_valve" : "open_cover"), close: () => call(d, d === "valve" ? "close_valve" : "close_cover"), stop: () => call(d, d === "valve" ? "stop_valve" : "stop_cover"),
    toggle: () => (d === "valve" ? call("valve", st.state === "open" ? "close_valve" : "open_valve") : call(d === "automation" ? "automation" : "homeassistant", "toggle")), trigger: () => call("automation", "trigger"),
    step: () => (d === "humidifier" ? call("humidifier", "set_humidity", { humidity: val }) : call(d, "set_temperature", { temperature: val })),
    hvac: () => call("climate", "set_hvac_mode", { hvac_mode: p }), preset: () => call("climate", "set_preset_mode", { preset_mode: p }), fanmode: () => call("climate", "set_fan_mode", { fan_mode: p }),
    opmode: () => call("water_heater", "set_operation_mode", { operation_mode: p }), hummode: () => call("humidifier", "set_mode", { mode: p }),
    number: () => call(d, "set_value", { value: val }),
    prev: () => call("media_player", "media_previous_track"), next: () => call("media_player", "media_next_track"), playpause: () => call("media_player", "media_play_pause"), mpon: () => call("media_player", "turn_on"),
    vol: () => call("media_player", "volume_set", { volume_level: val / 100 }), mute: () => call("media_player", "volume_mute", { is_volume_muted: !a.is_volume_muted }), source: () => call("media_player", "select_source", { source: p }),
    lock: () => call("lock", "lock"), unlock: () => call("lock", "unlock"), unlatch: () => call("lock", "open"),
    start: () => call(d, d === "vacuum" ? "start" : "start_mowing"), pause: () => call(d, "pause"), dock: () => call(d, d === "vacuum" ? "return_to_base" : "dock"), locate: () => call("vacuum", "locate"), vacfan: () => call("vacuum", "set_fan_speed", { fan_speed: p }),
    disarm: () => call(d, "alarm_disarm"), armhome: () => call(d, "alarm_arm_home"), armaway: () => call(d, "alarm_arm_away"), armnight: () => call(d, "alarm_arm_night"),
    press: () => call(d, d === "scene" || d === "script" ? "turn_on" : "press"), install: () => call("update", "install"), skip: () => call("update", "skip"),
    pick: () => call(d, "select_option", { option: p }), input: () => call(d, d.startsWith("input_") ? (d === "input_datetime" ? "set_datetime" : "set_value") : "set_value", d === "input_datetime" ? (val.includes("T") ? { datetime: val.replace("T", " ") } : val.includes(":") ? { time: val } : { date: val }) : { [d === "date" ? "date" : d === "time" ? "time" : d === "datetime" ? "datetime" : "value"]: val }),
  };
  if (T[k]) T[k]();
}

const CX_CSS = `
  .cx { --acc: var(--cx-color, var(--primary-color, #03a9f4)); display:flex; flex-direction:column; align-items:center; gap:16px; color: var(--primary-text-color, #212121); }
  .cx button, .cx input { font:inherit; }
  :where(.cx button) { all:unset; box-sizing:border-box; cursor:pointer; -webkit-tap-highlight-color:transparent; }
  .cx :focus-visible { outline:2px solid var(--primary-text-color, #212121); outline-offset:2px; }
  /* 1 state */
  .cx-state { align-self:stretch; text-align:center; min-height:54px; }
  .cx-state b { display:block; font-size:28px; line-height:34px; font-weight:600; letter-spacing:-.01em; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-variant-numeric:tabular-nums; }
  .cx-state b u { text-decoration:none; font-size:16px; font-weight:400; color: var(--secondary-text-color, #727272); margin-left:4px; }
  .cx-state small { display:block; min-height:18px; font-size:13px; line-height:18px; color: var(--secondary-text-color, #727272); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  /* 2 primary: the tall pill, shared by slider, switch and stepper */
  .cx-main { display:grid; place-items:center; min-height:200px; align-self:stretch; }
  .cx-main > .cx-list, .cx-main > .cx-field, .cx-main > .cx-chart, .cx-main > .cx-tl, .cx-main > .cx-pic, .cx-main > .cx-axis { justify-self:stretch; }
  .cx-main:has(.cx-axis) { align-content:center; gap:14px; }
  .cx-pill { position:relative; width:96px; height:200px; border-radius:28px; overflow:hidden; background: color-mix(in srgb, var(--acc) 16%, var(--ha-card-background, var(--card-background-color, #fff))); }
  .cx-pill.off { background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); }
  input.cx-range { all:unset; position:absolute; inset:0; width:100%; height:100%; writing-mode:vertical-lr; direction:rtl; cursor:ns-resize; touch-action:none; --h: max(var(--v), 30px);
     background: linear-gradient(to top, transparent calc(var(--h) - 18px), #fff 0, #fff calc(var(--h) - 13px), transparent 0) center / 36px 100% no-repeat, linear-gradient(to top, var(--acc) var(--v), transparent 0); }
  input.cx-range::-webkit-slider-thumb { -webkit-appearance:none; width:96px; height:6px; opacity:0; } input.cx-range::-moz-range-thumb { opacity:0; border:0; }
  .cx-switch { display:block; width:100%; height:100%; }
  .cx-switch i { position:absolute; left:8px; right:8px; height:92px; border-radius:20px; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.18); bottom:8px; transition: transform .22s cubic-bezier(.2,.8,.2,1); display:grid; place-items:center; color: var(--secondary-text-color, #727272); --mdc-icon-size:24px; }
  .cx-pill:not(.off) .cx-switch i { transform: translateY(-92px); color: var(--acc); }
  .cx-pill:not(.off).sw { background: var(--acc); }
  .cx-step { display:grid; grid-template-rows:56px 1fr 56px; height:100%; text-align:center; }
  .cx-step button { display:grid; place-items:center; --mdc-icon-size:24px; color: var(--primary-text-color, #212121); }
  .cx-step button:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 6%, transparent); } .cx-step button:active { background: color-mix(in srgb, var(--primary-text-color, #212121) 12%, transparent); }
  .cx-step button[disabled] { opacity:.3; cursor:default; }
  .cx-step b { align-self:center; font-size:28px; font-weight:600; font-variant-numeric:tabular-nums; } .cx-step b u { text-decoration:none; font-size:16px; font-weight:400; color: var(--secondary-text-color, #727272); }
  /* actions: round buttons with their word under; the main one is filled */
  .cx-acts { display:flex; justify-content:center; align-items:center; gap:8px; }
  .cx-act { display:flex !important; flex-direction:column; align-items:center; gap:8px; width:64px; font-size:12px; line-height:15px; text-align:center; color: var(--secondary-text-color, #727272); }
  .cx-act span { display:grid; place-items:center; width:56px; height:56px; border-radius:50%; background: color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent); color: var(--primary-text-color, #212121); --mdc-icon-size:26px; transition: transform .1s, background-color .2s; }
  .cx-act.main span { width:72px; height:72px; background: var(--acc); color:#fff; --mdc-icon-size:30px; } .cx-act.main { width:80px; }
  .cx-act:hover span { filter:brightness(.96); } .cx-act:active span { transform: scale(.94); } .cx-act[disabled] { opacity:.45; cursor:default; }
  /* picker */
  .cx-list { align-self:stretch; display:grid; max-height:216px; overflow-y:auto; border-radius:18px; border:1px solid var(--divider-color, rgba(0,0,0,.12)); }
  .cx-list button { display:flex !important; align-items:center; gap:10px; min-height:44px; padding:0 14px; font-size:15px; --mdc-icon-size:18px; }
  .cx-list button + button { border-top:1px solid var(--divider-color, rgba(0,0,0,.08)); } .cx-list button:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 4%, transparent); }
  .cx-list button span { flex:1; } .cx-list button[aria-checked=true] { font-weight:600; } .cx-list button ha-icon { color: var(--acc); }
  input.cx-field { all:unset; box-sizing:border-box; align-self:stretch; width:100%; height:52px; padding:0 16px; border-radius:16px; font-size:17px; background: color-mix(in srgb, var(--primary-text-color, #212121) 6%, transparent); }
  input.cx-field:focus { box-shadow: inset 0 0 0 2px var(--acc); }
  /* readout */
  .cx-chart, .cx-tl, .cx-pic { align-self:stretch; width:100%; border-radius:18px; overflow:hidden; background: color-mix(in srgb, var(--primary-text-color, #212121) 4%, transparent); }
  .cx-chart svg { display:block; width:100%; height:120px; } .cx-chart path.l { fill:none; stroke: var(--acc); stroke-width:2; vector-effect:non-scaling-stroke; } .cx-chart path.f { fill: color-mix(in srgb, var(--acc) 14%, transparent); }
  .cx-tl { display:flex; height:36px; } .cx-tl i { background: var(--acc); } .cx-tl i.o { background:transparent; }
  .cx-pic { aspect-ratio:16/9; display:grid; place-items:center; color: var(--secondary-text-color, #727272); } .cx-pic img { width:100%; height:100%; object-fit:cover; }
  .cx-axis { align-self:stretch; display:flex; justify-content:space-between; margin-top:-10px; font-size:11px; color: var(--secondary-text-color, #727272); }
  /* 3 options */
  .cx-opts { align-self:stretch; display:grid; grid-template-columns:minmax(0, 1fr); gap:12px; min-width:0; }
  .cx-grp { min-width:0; }
  .cx-grp > small { display:block; margin:0 0 6px 2px; font-size:12px; font-weight:600; color: var(--secondary-text-color, #727272); }
  .cx-chips { display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; padding-bottom:1px; margin:0 -16px; padding-left:16px; padding-right:16px; -webkit-mask-image: linear-gradient(to right, transparent, #000 14px, #000 calc(100% - 20px), transparent); mask-image: linear-gradient(to right, transparent, #000 14px, #000 calc(100% - 20px), transparent); } .cx-chips::-webkit-scrollbar { display:none; }
  .cx-chip { flex:none; display:inline-flex !important; align-items:center; gap:6px; height:36px; padding:0 14px; border-radius:18px; font-size:14px; font-weight:500; white-space:nowrap; --mdc-icon-size:18px;
             background: color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent); color: var(--primary-text-color, #212121); transition: background-color .2s, color .2s; }
  .cx-chip[aria-pressed=true] { background: var(--acc); color:#fff; }
  .cx-chip i.sw { width:16px; height:16px; margin-left:-4px; border-radius:50%; background: var(--c); box-shadow: inset 0 0 0 1px rgba(0,0,0,.12); }
  .cx-chip[aria-pressed=true] i.sw { box-shadow: 0 0 0 2px #fff; }
  .cx-vol { display:flex; align-items:center; gap:10px; } .cx-vol button { display:grid; place-items:center; width:36px; height:36px; border-radius:50%; --mdc-icon-size:20px; color: var(--secondary-text-color, #727272); }
  .cx-vol input { all:unset; flex:1; height:36px; border-radius:18px; cursor:ew-resize; touch-action:none; background: linear-gradient(to right, var(--acc) var(--v), color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent) 0); }
  .cx-vol input::-webkit-slider-thumb { -webkit-appearance:none; width:6px; height:36px; opacity:0; } .cx-vol input::-moz-range-thumb { opacity:0; border:0; }
  @media (prefers-reduced-motion: reduce) { .cx-switch i { transition:none; } }`;

// The control, as an element; redraw() after the state changed. opts.points: [[t, value]…] for a reading's chart.
function hscControl(getHass, getState, opts = {}) {
  const el = document.createElement("div"); el.className = "cx";
  let dragging = false;
  const html = () => {
    const hass = getHass(), st = getState(), m = cxModel(hass, st), E = cxEsc;
    const state = `<div class="cx-state" aria-live="polite"><b>${E(m.state)}${m.unit ? `<u>${E(m.unit)}</u>` : ""}</b><small>${E(m.note)}</small></div>`;
    let main = "";
    if (m.block === "slider") main = `<div class="cx-pill${m.v <= 0 ? " off" : ""}"><input class="cx-range" type="range" min="0" max="100" value="${m.v}" data-range="${m.sl.act}" aria-label="${E(m.sl.label)}" style="--v:${m.v}%"${m.sl.lo != null ? ` data-lo="${m.sl.lo}" data-hi="${m.sl.hi}" data-step="${m.sl.step}"` : ""}></div>`;
    else if (m.block === "switch") main = `<div class="cx-pill sw${m.on ? "" : " off"}"><button class="cx-switch" role="switch" aria-checked="${m.on}" data-a="toggle" aria-label="${E(m.name)}"><i><ha-icon icon="mdi:power"></ha-icon></i></button></div>`;
    else if (m.block === "stepper") { const s = m.st; main = `<div class="cx-pill${s.off ? " off" : ""}"><div class="cx-step" role="group" aria-label="Target"><button data-step="${Math.min(s.hi, s.v + s.step)}" aria-label="Raise"${s.v >= s.hi ? " disabled" : ""}><ha-icon icon="mdi:plus"></ha-icon></button>
      <b>${cxNum(s.v)}<u>${s.unit}</u></b><button data-step="${Math.max(s.lo, s.v - s.step)}" aria-label="Lower"${s.v <= s.lo ? " disabled" : ""}><ha-icon icon="mdi:minus"></ha-icon></button></div></div>`; }
    else if (m.block === "actions") main = `<div class="cx-acts">${m.acts.map((x) => `<button class="cx-act${x.main ? " main" : ""}" data-a="${x.a}"${x.off ? " disabled" : ""}><span><ha-icon icon="${x.icon}"></ha-icon></span>${E(x.text)}</button>`).join("")}</div>`;
    else if (m.block === "picker") main = m.pick.options ? `<div class="cx-list" role="radiogroup" aria-label="${E(m.name)}">${m.pick.options.map((o) => `<button role="radio" aria-checked="${o === m.pick.cur}" data-a="pick:${E(o)}"><span>${E(o)}</span>${o === m.pick.cur ? `<ha-icon icon="mdi:check"></ha-icon>` : ""}</button>`).join("")}</div>`
      : `<input class="cx-field" type="${m.pick.input}" value="${E(m.pick.cur)}" data-input aria-label="${E(m.name)}">`;
    else if (m.block === "readout" && m.read) {
      if (m.read.picture !== undefined) main = `<div class="cx-pic">${m.read.picture ? `<img alt="" src="${E(m.read.picture)}">` : `<ha-icon icon="mdi:video-off-outline"></ha-icon>`}</div>`;
      else if (m.read.timeline) { const segs = opts.segments || [[40, 0], [8, 1], [30, 0], [5, 1], [17, m.read.on ? 1 : 0]]; main = `<div class="cx-tl" role="img" aria-label="On and off over the last day">${segs.map(([w, on]) => `<i class="${on ? "" : "o"}" style="flex:${w}"></i>`).join("")}</div><div class="cx-axis"><span>24 h ago</span><span>Now</span></div>`; }
      else if (m.read.chart) { const pts = opts.points || Array.from({ length: 40 }, (_, i) => [i, 50 + 30 * Math.sin(i / 5) + 10 * Math.sin(i * 1.7)]), ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
        const P = pts.map((p, i) => `${i ? "L" : "M"}${((i / (pts.length - 1)) * 300).toFixed(1)} ${(90 - ((p[1] - lo) / (hi - lo || 1)) * 80).toFixed(1)}`).join("");
        main = `<div class="cx-chart"><svg viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="The last day"><path class="f" d="${P}L300 100L0 100Z"/><path class="l" d="${P}"/></svg></div><div class="cx-axis"><span>24 h ago</span><span>Now</span></div>`; }
    }
    const opt = m.opts.map((g) => `<div class="cx-grp">${g.label ? `<small>${E(g.label)}</small>` : ""}${g.range ? `<div class="cx-vol"><button data-a="mute" aria-label="${g.range.muted ? "Unmute" : "Mute"}"><ha-icon icon="mdi:${g.range.muted ? "volume-off" : "volume-high"}"></ha-icon></button><input type="range" min="0" max="100" value="${g.range.v}" data-range="${g.range.a}" aria-label="${E(g.label)}" style="--v:${g.range.v}%"></div>`
      : `<div class="cx-chips">${(g.swatches || g.chips).map((c) => `<button class="cx-chip" aria-pressed="${!!c.on}" data-a="${E(c.a)}">${c.css ? `<i class="sw" style="--c:${c.css}"></i>` : c.icon ? `<ha-icon icon="${c.icon}"></ha-icon>` : ""}${E(c.text)}</button>`).join("")}</div>`}</div>`).join("");
    return `${state}${main ? `<div class="cx-main">${main}</div>` : ""}${opt ? `<div class="cx-opts">${opt}</div>` : ""}`;
  };
  const redraw = () => { if (dragging) return; const tpl = document.createElement("div"); tpl.innerHTML = html(); if (typeof hscMorph === "function" && el.firstChild) hscMorph(el, tpl); else el.innerHTML = tpl.innerHTML; };
  const real = (r) => (r.dataset.lo != null ? +(+r.dataset.lo + (r.value / 100) * (r.dataset.hi - r.dataset.lo)).toFixed(4) : +r.value);
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-a], [data-step]"); if (!b || b.disabled) return; if (b.dataset.step != null) cxAct(getHass(), getState(), "step", +b.dataset.step); else cxAct(getHass(), getState(), b.dataset.a); });
  el.addEventListener("input", (e) => { const r = e.target; if (!r.matches("[data-range]")) return; dragging = true; r.style.setProperty("--v", r.value + "%");
    const pill = r.closest(".cx-pill"); if (pill) { pill.classList.toggle("off", +r.value <= 0); const b = el.querySelector(".cx-state b"); if (b) b.firstChild.nodeValue = r.dataset.lo != null ? String(real(r)) : +r.value <= 0 && /bright|fanpct/.test(r.dataset.range) ? "Off" : `${r.value} %`; } });
  el.addEventListener("change", (e) => { const r = e.target; dragging = false; if (r.matches("[data-range]")) cxAct(getHass(), getState(), r.dataset.range, real(r)); else if (r.matches("[data-input]")) cxAct(getHass(), getState(), "input", r.value); });
  el.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("[data-input]")) e.target.blur(); });
  redraw();
  el.redraw = redraw;
  return el;
}

// ---------------------------------------------------------------------------
// The test page: one of every kind, with made-up entities you can work (nothing is sent to Home Assistant)
class ControlGallery extends HTMLElement {
  setConfig(c) { this._config = c || {}; }
  getCardSize() { return 20; }
  getGridOptions() { return { columns: "full" }; }
  set hass(h) { this._real = h; if (!this._built) this._build(); }
  _build() {
    this._built = true;
    const now = new Date().toISOString(), S = (id, state, attributes = {}) => ({ entity_id: id, state, attributes, last_changed: now });
    const modes = ["brightness", "color_temp", "hs"];
    const groups = [
      ["Slider", "A level you drag", [S("light.colour", "on", { friendly_name: "Colour light", brightness: 180, supported_color_modes: modes, color_mode: "hs", rgb_color: [255, 149, 0], effect_list: ["None", "Colorloop", "Candle"], effect: "None" }),
        S("light.dim", "off", { friendly_name: "Dimmable light, off", supported_color_modes: ["brightness"] }), S("fan.f", "on", { friendly_name: "Fan", percentage: 66, oscillating: false, direction: "forward", preset_modes: ["auto", "sleep", "breeze"], preset_mode: "auto" }),
        S("cover.blind", "opening", { friendly_name: "Blind, moving", current_position: 40 }), S("valve.v", "open", { friendly_name: "Valve with position", current_position: 100 }), S("number.n", "35", { friendly_name: "Number", min: 10, max: 60, step: 5, unit_of_measurement: "s" })]],
      ["Switch", "On or off", [S("switch.s", "on", { friendly_name: "Switch" }), S("light.onoff", "off", { friendly_name: "On/off light", supported_color_modes: ["onoff"] }), S("automation.a", "on", { friendly_name: "Automation", last_triggered: now }),
        S("siren.s", "off", { friendly_name: "Siren" }), S("valve.simple", "closed", { friendly_name: "Valve" }), S("input_boolean.b", "on", { friendly_name: "Helper toggle" })]],
      ["Stepper", "A set-point you nudge", [S("climate.c", "heat", { friendly_name: "Thermostat", temperature: 21, current_temperature: 19.6, hvac_action: "heating", min_temp: 7, max_temp: 30, target_temp_step: 0.5, hvac_modes: ["off", "heat", "cool", "auto", "dry", "fan_only"], preset_modes: ["none", "eco", "away", "boost"], preset_mode: "eco", fan_modes: ["auto", "low", "high"], fan_mode: "auto" }),
        S("water_heater.w", "eco", { friendly_name: "Water heater", temperature: 48, current_temperature: 44, min_temp: 30, max_temp: 65, target_temp_step: 1, operation_list: ["off", "eco", "performance"], operation_mode: "eco" }),
        S("humidifier.h", "on", { friendly_name: "Humidifier", humidity: 45, current_humidity: 38, min_humidity: 30, max_humidity: 80, available_modes: ["auto", "sleep", "strong"], mode: "auto" })]],
      ["Actions", "Things you press", [S("media_player.m", "playing", { friendly_name: "Speaker", media_title: "Midnight City", media_artist: "M83", app_name: "Spotify", volume_level: 0.4, is_volume_muted: false, source_list: ["Spotify", "AirPlay", "Line in"], source: "Spotify" }),
        S("media_player.off", "off", { friendly_name: "TV, off" }), S("lock.l", "locked", { friendly_name: "Lock", supported_features: 1 }), S("cover.gate", "closed", { friendly_name: "Gate, no position" }),
        S("vacuum.v", "docked", { friendly_name: "Vacuum", battery_level: 86, fan_speed_list: ["quiet", "balanced", "turbo"], fan_speed: "balanced" }), S("lawn_mower.m", "mowing", { friendly_name: "Mower" }),
        S("alarm_control_panel.a", "disarmed", { friendly_name: "Alarm" }), S("button.b", now, { friendly_name: "Restart" }), S("scene.s", now, { friendly_name: "Movie night" }), S("script.s", "off", { friendly_name: "Good night" }),
        S("update.u", "on", { friendly_name: "Firmware", installed_version: "1.4.2", latest_version: "1.5.0" })]],
      ["Picker", "A choice, or typed input", [S("select.s", "Eco", { friendly_name: "Wash programme", options: ["Quick", "Eco", "Cotton", "Wool", "Rinse"] }), S("input_text.t", "Living room", { friendly_name: "Text" }),
        S("input_datetime.d", "07:30:00", { friendly_name: "Wake-up time", has_time: true, has_date: false }), S("date.d", "2026-12-24", { friendly_name: "Date" })]],
      ["Readout", "Nothing to do", [S("sensor.co2", "962", { friendly_name: "CO2", unit_of_measurement: "ppm", device_class: "carbon_dioxide" }), S("binary_sensor.w", "on", { friendly_name: "Window", device_class: "window" }),
        S("camera.c", "idle", { friendly_name: "Camera" }), S("sensor.txt", "Washing", { friendly_name: "Text sensor" }), S("update.ok", "off", { friendly_name: "Up to date", installed_version: "2.0" }), S("light.gone", "unavailable", { friendly_name: "Unavailable light", supported_color_modes: ["brightness"] })]],
    ];
    const states = {}; groups.forEach(([, , list]) => list.forEach((s) => { states[s.entity_id] = s; }));
    const WORDS = { window: ["Closed", "Open"] };
    const tiles = new Map();
    const set = (id, state, attrs) => { const s = states[id]; states[id] = { ...s, state: state ?? s.state, attributes: { ...s.attributes, ...(attrs || {}) } }; const t = tiles.get(id); if (t) t.redraw(); };
    // a stand-in for Home Assistant: each service changes the made-up entity the way the real one would
    const hass = { states, config: { unit_system: { temperature: "°C" } }, entities: {},
      formatEntityState: (s) => (s.entity_id.startsWith("binary_sensor.") ? (WORDS[s.attributes.device_class] || ["Off", "On"])[s.state === "on" ? 1 : 0] : cxCap(s.state)),
      callService: (dom, svc, data) => { const id = data.entity_id, s = states[id], a = s.attributes, d = id.split(".")[0];
        const A = { turn_on: () => (d === "light" ? set(id, "on", { ...(data.brightness_pct != null ? { brightness: Math.round(data.brightness_pct * 2.55) } : {}), ...(data.rgb_color ? { rgb_color: data.rgb_color, color_mode: "hs" } : {}), ...(data.color_temp_kelvin ? { color_temp_kelvin: data.color_temp_kelvin, color_mode: "color_temp" } : {}), ...(data.effect ? { effect: data.effect } : {}) }) : d === "media_player" ? set(id, "idle", { volume_level: 0.3 }) : set(id, d === "scene" ? new Date().toISOString() : "on")),
          turn_off: () => set(id, "off"), toggle: () => set(id, s.state === "on" ? "off" : "on"), set_percentage: () => set(id, "on", { percentage: data.percentage }), oscillate: () => set(id, null, { oscillating: data.oscillating }), set_direction: () => set(id, null, { direction: data.direction }),
          set_preset_mode: () => set(id, null, { preset_mode: data.preset_mode }), set_cover_position: () => set(id, data.position ? "open" : "closed", { current_position: data.position }), set_valve_position: () => set(id, data.position ? "open" : "closed", { current_position: data.position }),
          open_cover: () => set(id, "open"), close_cover: () => set(id, "closed"), stop_cover: () => set(id, a.current_position === 0 ? "closed" : "open"), open_valve: () => set(id, "open"), close_valve: () => set(id, "closed"),
          set_temperature: () => set(id, null, { temperature: data.temperature }), set_humidity: () => set(id, null, { humidity: data.humidity }), set_hvac_mode: () => set(id, data.hvac_mode, { hvac_action: data.hvac_mode === "off" ? "off" : data.hvac_mode === "cool" ? "cooling" : "heating" }),
          set_fan_mode: () => set(id, null, { fan_mode: data.fan_mode }), set_operation_mode: () => set(id, data.operation_mode, { operation_mode: data.operation_mode }), set_mode: () => set(id, null, { mode: data.mode }),
          set_value: () => set(id, String(data.value)), set_datetime: () => set(id, data.time || data.date || data.datetime), select_option: () => set(id, data.option),
          media_play_pause: () => set(id, s.state === "playing" ? "paused" : "playing"), media_next_track: () => set(id, null, { media_title: "Next song" }), media_previous_track: () => set(id, null, { media_title: "Previous song" }),
          volume_set: () => set(id, null, { volume_level: data.volume_level }), volume_mute: () => set(id, null, { is_volume_muted: data.is_volume_muted }), select_source: () => set(id, null, { source: data.source }),
          lock: () => set(id, "locked"), unlock: () => set(id, "unlocked"), open: () => set(id, "open"), start: () => set(id, "cleaning"), start_mowing: () => set(id, "mowing"), pause: () => set(id, "paused"), return_to_base: () => set(id, "docked"), dock: () => set(id, "docked"), locate: () => {},
          set_fan_speed: () => set(id, null, { fan_speed: data.fan_speed }), alarm_disarm: () => set(id, "disarmed"), alarm_arm_home: () => set(id, "armed_home"), alarm_arm_away: () => set(id, "armed_away"), alarm_arm_night: () => set(id, "armed_night"),
          press: () => set(id, new Date().toISOString()), trigger: () => set(id, null, { last_triggered: new Date().toISOString() }), install: () => { set(id, null, { in_progress: true }); setTimeout(() => set(id, "off", { in_progress: false, installed_version: a.latest_version }), 1500); }, skip: () => set(id, "off") };
        if (dom === "homeassistant" && svc === "toggle") return A.toggle();
        if (A[svc]) A[svc](); } };
    const sh = this.attachShadow({ mode: "open" });
    sh.innerHTML = `<style>${CX_CSS}
      :host { display:block; font-family: var(--ha-font-family-body, Roboto, sans-serif); }
      h2 { margin:28px 4px 2px; font-size:20px; font-weight:600; color: var(--primary-text-color); } h2:first-of-type { margin-top:4px; } h2 + p { margin:0 4px 12px; font-size:14px; color: var(--secondary-text-color); }
      .g { display:grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap:12px; align-items:start; }
      .t { box-sizing:border-box; padding:16px; border-radius:28px; background: var(--ha-card-background, var(--card-background-color, #fff)); border:1px solid var(--divider-color, #e0e0e0); }
      .t > small { display:block; margin-bottom:10px; font-size:12px; font-weight:600; letter-spacing:.04em; text-transform:uppercase; color: var(--secondary-text-color); }
      .lead { margin:0 4px 8px; font-size:14px; line-height:20px; color: var(--secondary-text-color); }</style>
      <p class="lead">Every kind of entity in one pattern: the state, one primary control, then options. These are made-up entities; you can work them, and nothing is sent to your home.</p><div class="all"></div>`;
    const all = sh.querySelector(".all");
    for (const [title, sub, list] of groups) {
      all.insertAdjacentHTML("beforeend", `<h2>${title}</h2><p>${sub}</p>`);
      const g = document.createElement("div"); g.className = "g";
      for (const s of list) { const t = document.createElement("div"); t.className = "t"; t.innerHTML = `<small>${cxEsc(s.attributes.friendly_name)}</small>`;
        const c = hscControl(() => hass, () => states[s.entity_id]); tiles.set(s.entity_id, c); t.appendChild(c); g.appendChild(t); }
      all.appendChild(g);
    }
  }
}
