// ---------------------------------------------------------------------------
// Backgrounds under a reading (Dec 2026, canvas "Device card: reading backgrounds"). A device whose main entity only
// reports shows its value where the button would be; the card's surface behind it can say something about that value:
// where it is going (trend), how full (level, gauge), how good (comfort glow, air halo), how fast (flow), how bright
// (light), what just happened (pulse). One per card, and none when the value is unremarkable: a comfortable room,
// good air and zero watts draw nothing (a plain number with history still gets its trend).
const HSC_FX = false;  // off (10 Dec 2026: too much on a dashboard). The code stays; true brings every effect back. Branch reading-backgrounds has it on.
const FX_TREND = new Map();  // entity id → { at, pts: [[ms, value]] | null }, so a card drawn again does not fetch again
const FX_TREND_TTL = 10 * 60 * 1000;
let FX_N = 0;  // unique ids for SVG gradients, one per drawn trend

const fxClamp = (v, a, b) => Math.max(a, Math.min(b, v));
function fxBand(v, warn, err, words) {
  return v >= err ? { tone: "var(--error-color, #db4437)", word: words[1] } : v >= warn ? { tone: "var(--warning-color, #ffa600)", word: words[0] } : null;
}

// What a reading gets, or null. word: a word for the state line, so colour is never the only signal.
function readingFx(hass, st) {
  if (!HSC_FX || !st || ["unavailable", "unknown"].includes(st.state)) return null;
  const d = domainOf(st.entity_id), a = st.attributes, dc = a.device_class, u = a.unit_of_measurement || "", n = parseFloat(st.state);
  if (d === "binary_sensor") {
    if (st.state !== "on" || !["motion", "occupancy", "presence", "sound", "vibration", "moving"].includes(dc)) return null;
    return { kind: "pulse", age: Math.max(0, (Date.now() - new Date(st.last_changed).getTime()) / 1000), tone: activeColor(st) || COLOR.security };
  }
  if (d !== "sensor" || !isFinite(n) || st.state === "") return null;
  if (dc === "temperature") {
    const c = u.includes("F") ? (n - 32) / 1.8 : u === "K" ? n - 273.15 : n;
    if (c > 24) return { kind: "glow", tone: COLOR.heating, word: "Warm" };
    if (c < 18) return { kind: "glow", tone: COLOR.cooling, word: "Cool" };
    return { kind: "trend" };
  }
  if (dc === "humidity") return { kind: "level", p: fxClamp(n, 0, 100) };
  if (dc === "battery" && u === "%") {
    const tone = n <= 10 ? "var(--error-color, #db4437)" : n <= 20 ? "var(--warning-color, #ffa600)" : "var(--success-color, #43a047)";
    return { kind: "gauge", p: fxClamp(n, 0, 100), tone, word: n <= 20 ? "Low" : "" };
  }
  if (dc === "moisture" && u === "%") return { kind: "gauge", p: fxClamp(n, 0, 100), tone: n < 20 ? "var(--warning-color, #ffa600)" : COLOR.cooling, word: n < 20 ? "Dry" : "" };
  if (dc === "carbon_dioxide") { const b = fxBand(n, 1000, 1500, ["Stuffy", "Poor"]); return b && { kind: "halo", ...b }; }
  if (dc === "pm25") { const b = fxBand(n, 35, 55, ["Moderate", "Poor"]); return b && { kind: "halo", ...b }; }
  if (dc === "aqi") { const b = fxBand(n, 101, 151, ["Moderate", "Poor"]); return b && { kind: "halo", ...b }; }
  if (dc === "power") {
    const w = u === "kW" ? n * 1000 : u === "MW" ? n * 1e6 : n;
    if (w <= 1) return null;
    return { kind: "flow", dur: fxClamp(1.9 - Math.log10(w) * 0.35, 0.35, 1.9) };  // faster as it rises: 10 W slow, 3 kW quick
  }
  if (dc === "illuminance") {
    if (n < 1) return null;
    return { kind: "light", s: fxClamp(Math.log10(n) / 5, 0.15, 1) };  // 10 lx faint, 100 000 lx full sun
  }
  if (a.state_class === "measurement") return { kind: "trend" };
  return null;
}

function readingFxEl(fx) {
  const el = document.createElement("div");
  el.className = "dfx " + fx.kind; el.setAttribute("aria-hidden", "true");
  if (fx.tone) el.style.setProperty("--fc", fx.tone);
  if (fx.kind === "glow" || fx.kind === "halo") el.innerHTML = "<i></i>";
  if (fx.kind === "level") {
    el.style.setProperty("--p", fx.p + "%");
    el.innerHTML = `<i class="fill"></i><svg class="wave" viewBox="0 0 528 10" preserveAspectRatio="none"><path d="M0 5 Q33 0 66 5 T132 5 T198 5 T264 5 T330 5 T396 5 T462 5 T528 5 V10 H0 Z"/></svg>`;
  }
  if (fx.kind === "flow") {
    el.style.setProperty("--fd", fx.dur.toFixed(2) + "s");
    el.innerHTML = `<svg><line x1="0" x2="100%" y1="53%" y2="53%"/><line x1="0" x2="100%" y1="65%" y2="65%"/><line x1="0" x2="100%" y1="77%" y2="77%"/></svg>`;
  }
  if (fx.kind === "light") { el.style.setProperty("--s", fx.s.toFixed(2)); el.innerHTML = `<i class="sun"></i><i class="rays"></i>`; }
  if (fx.kind === "pulse") {
    // rings for two minutes after it turned on (three seconds each, counted from when it changed), then one quiet ring
    const left = 120 - fx.age, n = Math.ceil(left / 3);
    if (n > 0) el.style.setProperty("--fn", String(n)); else el.classList.add("still");
    el.innerHTML = `<i><b></b><b></b><b></b></i>`;
  }
  return el;
}

// an open ring round the value: three quarters of a circle, filled to the value
function readingGauge(rv, fx) {
  const C = 2 * Math.PI * 34, arc = C * 0.75, on = (arc * fx.p) / 100;
  rv.classList.add("gauge"); rv.style.setProperty("--gc", fx.tone);
  rv.insertAdjacentHTML("afterbegin", `<svg class="ring" viewBox="0 0 76 76" aria-hidden="true">
    <circle cx="38" cy="38" r="34" stroke-dasharray="${arc.toFixed(1)} ${C.toFixed(1)}"/>
    <circle class="on" cx="38" cy="38" r="34" stroke-dasharray="${on.toFixed(1)} ${C.toFixed(1)}"/></svg>`);
}

// the last 24 hours as a soft area, fetched once per ten minutes per entity and drawn into the card when it arrives
function readingTrend(hass, el, st) {
  const id = st.entity_id, c = FX_TREND.get(id);
  const draw = (pts) => {
    if (!el.parentNode) return;
    const now = Date.now(), from = now - 864e5, cur = parseFloat(st.state);
    const p = pts.filter((x) => x[0] >= from).concat([[now, cur]]);
    if (p.length < 3) return;
    let lo = Math.min(...p.map((x) => x[1])), hi = Math.max(...p.map((x) => x[1]));
    if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    const xy = p.map(([t, v]) => [((t - from) / 864e5) * 100, 36 - ((v - lo) / (hi - lo)) * 28]);
    const line = "M" + xy.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L");
    const g = "hscfx" + ++FX_N;
    el.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="currentColor" stop-opacity=".2"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <path d="${line} L100 40 L0 40 Z" fill="url(#${g})"/><path class="ln" d="${line}"/></svg>`;
  };
  if (c && c.pts && Date.now() - c.at < FX_TREND_TTL) return draw(c.pts);
  if (c && !c.pts && Date.now() - c.at < 30000) return;  // a fetch is on its way
  if (c && c.pts) draw(c.pts);  // stale: draw what there is, then refresh
  if (!hass.callWS) return;
  FX_TREND.set(id, { at: Date.now(), pts: c ? c.pts : null });
  const end = new Date(), start = new Date(end.getTime() - 864e5);
  Promise.resolve(hass.callWS({ type: "history/history_during_period", start_time: start.toISOString(), end_time: end.toISOString(),
    entity_ids: [id], minimal_response: true, no_attributes: true }))
    .then((r) => (r && r[id]) || []).catch(() => [])
    .then((rows) => {
      let pts = rows.map((x) => [typeof x.lu === "number" ? x.lu * 1000 : Date.parse(x.last_changed || x.last_updated), parseFloat(x.s ?? x.state)])
        .filter((x) => x[0] && isFinite(x[1]));
      if (pts.length > 96) { const step = pts.length / 96; pts = Array.from({ length: 96 }, (_, i) => pts[Math.floor(i * step)]).concat([pts[pts.length - 1]]); }
      FX_TREND.set(id, { at: Date.now(), pts });
      if (el.isConnected) draw(pts);
    });
}

// Puts a reading's background on a card that shows a reading (.rv). Called once the card is built.
function applyReadingFx(hass, card, st, fx) {
  const rv = card.querySelector(".dbot > .rv");
  if (!fx || !rv || card.classList.contains("hasfeed") || card.classList.contains("haspanel") || card.classList.contains("narrow")) return;
  card.classList.add("hasfx");
  if (fx.kind === "gauge") return readingGauge(rv, fx);
  const el = readingFxEl(fx);
  card.prepend(el);
  if (fx.kind === "trend") readingTrend(hass, el, st);
}
