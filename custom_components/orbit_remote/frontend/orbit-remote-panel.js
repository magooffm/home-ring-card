/*
 * Orbit Remote: the editor for the Orbit Remote knob (https://github.com/magooffm/orbit-remote)
 *
 * A panel in Home Assistant's sidebar, added by the Orbit Remote integration, which keeps the knob's layout,
 * scenes and stay-awake setting. The panel talks to it over Home Assistant's websocket (orbit_remote/...).
 *
 * A live copy of the knob beside an outline of what is on it. The knob on screen is drawn the way the knob's
 * firmware draws it (same colours, sizes, slices, texts and pages) and shows the real states. Turn it with the
 * mouse wheel or the arrow keys, click to open, click the centre to go back.
 *
 * Icons: Material Design Icons (Pictogrammers, Apache License 2.0), the glyphs the knob's firmware uses.
 */
const ORBIT_VERSION = '2.1.0';

const ICON = {
  light: 'M12 2.02Q10.08 2.02 8.48 2.95Q6.89 3.89 5.95 5.48Q5.02 7.08 5.02 9Q5.02 10.73 5.81 12.26Q6.61 13.78 8.02 14.72V17.02Q8.02 17.44 8.3 17.72Q8.58 18 9 18H15Q15.42 18 15.7 17.72Q15.98 17.44 15.98 17.02V14.72Q17.39 13.78 18.19 12.26Q18.98 10.73 18.98 9Q18.98 7.08 18.05 5.48Q17.11 3.89 15.52 2.95Q13.92 2.02 12 2.02ZM9 21Q9 21.42 9.28 21.7Q9.56 21.98 9.98 21.98H14.02Q14.44 21.98 14.72 21.7Q15 21.42 15 21V20.02H9Z',
  blind: 'M3 2.02H21Q21.42 2.02 21.7 2.3Q21.98 2.58 21.98 3V5.02Q21.98 5.44 21.7 5.72Q21.42 6 21 6H20.02V12.98Q20.02 13.41 19.71 13.71Q19.41 14.02 18.98 14.02H12.98V16.17Q13.88 16.5 14.44 17.27Q15 18.05 15 18.98Q15 20.25 14.13 21.12Q13.27 21.98 12 21.98Q10.73 21.98 9.87 21.12Q9 20.25 9 18.98Q9 18.05 9.56 17.27Q10.12 16.5 11.02 16.17V14.02H5.02Q4.59 14.02 4.29 13.71Q3.98 13.41 3.98 12.98V6H3Q2.58 6 2.3 5.72Q2.02 5.44 2.02 5.02V3Q2.02 2.58 2.3 2.3Q2.58 2.02 3 2.02ZM12 18Q11.58 18 11.3 18.28Q11.02 18.56 11.02 18.98Q11.02 19.41 11.3 19.71Q11.58 20.02 12 20.02Q12.42 20.02 12.7 19.71Q12.98 19.41 12.98 18.98Q12.98 18.56 12.7 18.28Q12.42 18 12 18Z',
  speaker: 'M12 12Q10.73 12 9.87 12.87Q9 13.73 9 15Q9 16.27 9.87 17.13Q10.73 18 12 18Q13.27 18 14.13 17.13Q15 16.27 15 15Q15 13.73 14.13 12.87Q13.27 12 12 12ZM12 20.02Q10.64 20.02 9.49 19.34Q8.34 18.66 7.66 17.51Q6.98 16.36 6.98 15Q6.98 14.02 7.38 13.1Q7.78 12.19 8.48 11.48Q9.19 10.78 10.1 10.38Q11.02 9.98 12 9.98Q13.36 9.98 14.51 10.66Q15.66 11.34 16.34 12.49Q17.02 13.64 17.02 15Q17.02 16.36 16.34 17.51Q15.66 18.66 14.51 19.34Q13.36 20.02 12 20.02ZM12 3.98Q12.84 3.98 13.43 4.57Q14.02 5.16 14.02 6Q14.02 6.84 13.43 7.43Q12.84 8.02 12 8.02Q11.16 8.02 10.57 7.43Q9.98 6.84 9.98 6Q9.98 5.16 10.57 4.57Q11.16 3.98 12 3.98ZM17.02 2.02H6.98Q6.19 2.02 5.6 2.6Q5.02 3.19 5.02 3.98V20.02Q5.02 20.81 5.6 21.4Q6.19 21.98 6.98 21.98H17.02Q17.81 21.98 18.4 21.4Q18.98 20.81 18.98 20.02V3.98Q18.98 3.19 18.4 2.6Q17.81 2.02 17.02 2.02Z',
  heat: 'M15 12.98V5.02Q15 3.75 14.13 2.88Q13.27 2.02 12 2.02Q10.73 2.02 9.87 2.88Q9 3.75 9 5.02V12.98Q7.69 13.97 7.22 15.52Q6.75 17.06 7.27 18.59Q7.78 20.11 9.09 21.05Q10.41 21.98 12 21.98Q13.59 21.98 14.91 21.05Q16.22 20.11 16.73 18.59Q17.25 17.06 16.78 15.52Q16.31 13.97 15 12.98ZM12 3.98Q12.42 3.98 12.7 4.29Q12.98 4.59 12.98 5.02V8.02H11.02V5.02Q11.02 4.59 11.3 4.29Q11.58 3.98 12 3.98Z',
  group: 'M15 14.02V15.98Q15 16.41 14.72 16.71Q14.44 17.02 14.02 17.02H9.98Q9.56 17.02 9.28 16.71Q9 16.41 9 15.98V14.02Q7.69 13.03 7.22 11.48Q6.75 9.94 7.27 8.41Q7.78 6.89 9.09 5.95Q10.41 5.02 12 5.02Q13.59 5.02 14.91 5.95Q16.22 6.89 16.73 8.41Q17.25 9.94 16.78 11.48Q16.31 13.03 15 14.02ZM14.02 18H9.98V18.98Q9.98 19.41 10.29 19.71Q10.59 20.02 11.02 20.02H12.98Q13.41 20.02 13.71 19.71Q14.02 19.41 14.02 18.98ZM6.98 18.98V18H5.02V18.98Q5.02 19.41 5.3 19.71Q5.58 20.02 6 20.02H7.17Q6.98 19.5 6.98 18.98ZM5.02 9.98Q4.97 8.44 5.67 6.98Q4.36 7.12 3.38 7.97Q2.39 8.81 2.11 10.1Q1.83 11.39 2.34 12.59Q2.86 13.78 3.98 14.44V15.98Q3.98 16.41 4.29 16.71Q4.59 17.02 5.02 17.02H6.98V14.86Q6.05 13.92 5.53 12.66Q5.02 11.39 5.02 9.98ZM17.02 18V18.98Q17.02 19.5 16.83 20.02H18Q18.42 20.02 18.7 19.71Q18.98 19.41 18.98 18.98V18ZM18.33 6.98Q19.03 8.44 18.98 9.98Q18.98 11.39 18.47 12.66Q17.95 13.92 17.02 14.86V17.02H18.98Q19.41 17.02 19.71 16.71Q20.02 16.41 20.02 15.98V14.44Q21.14 13.78 21.66 12.59Q22.17 11.39 21.89 10.1Q21.61 8.81 20.62 7.97Q19.64 7.12 18.33 6.98Z',
  power: 'M16.55 5.44 15.09 6.89Q16.45 7.69 17.23 9.05Q18 10.41 18 12.02Q18 13.64 17.2 15.02Q16.41 16.41 15.02 17.2Q13.64 18 12 18Q10.36 18 8.98 17.2Q7.59 16.41 6.8 15.02Q6 13.64 6 12.02Q6 10.41 6.77 9.05Q7.55 7.69 8.86 6.89L7.45 5.44Q5.86 6.56 4.92 8.27Q3.98 9.98 3.98 12Q3.98 14.16 5.06 16.01Q6.14 17.86 7.99 18.94Q9.84 20.02 12 20.02Q14.16 20.02 16.01 18.94Q17.86 17.86 18.94 16.01Q20.02 14.16 20.02 12Q20.02 9.98 19.08 8.27Q18.14 6.56 16.55 5.44ZM12.98 3H11.02V12.98H12.98Z',
  members: 'M17.02 15.98V18Q17.02 18.42 16.71 18.7Q16.41 18.98 15.98 18.98H12Q11.58 18.98 11.3 18.7Q11.02 18.42 11.02 18V15.98Q9.89 15.19 9.38 13.97Q8.86 12.75 9.02 11.41Q9.19 10.08 10.01 9Q10.83 7.92 12.05 7.41Q13.27 6.89 14.58 7.03Q15.89 7.17 16.99 7.99Q18.09 8.81 18.61 10.03Q19.12 11.25 18.96 12.59Q18.8 13.92 18 15Q17.53 15.56 17.02 15.98ZM15.98 20.02H12V21Q12 21.42 12.28 21.7Q12.56 21.98 12.98 21.98H15Q15.42 21.98 15.7 21.7Q15.98 21.42 15.98 21ZM7.64 15H6.98V15.98Q6.98 16.41 7.27 16.71Q7.55 17.02 8.02 17.02H9V16.88Q8.2 16.08 7.64 15ZM13.59 5.02Q13.03 3.75 11.95 2.98Q10.88 2.2 9.56 2.06Q8.25 1.92 7.01 2.46Q5.77 3 4.99 4.08Q4.22 5.16 4.05 6.47Q3.89 7.78 4.43 9.02Q4.97 10.27 6 11.02V12.98Q6 13.41 6.28 13.71Q6.56 14.02 6.98 14.02H7.27Q6.94 12.98 6.98 12Q6.98 10.17 7.85 8.6Q8.72 7.03 10.24 6.07Q11.77 5.11 13.59 5.02Z',
  up: 'M7.41 15.42 12 10.83 16.59 15.42 18 14.02 12 8.02 6 14.02Z',
  stop: 'M18 18H6V6H18Z',
  down: 'M7.41 8.58 12 13.17 16.59 8.58 18 9.98 12 15.98 6 9.98Z',
  prev: 'M6 18V6H8.02V18ZM9.52 12 18 6V18Z',
  play: 'M8.02 5.16V19.12L18.98 12.14Z',
  next: 'M15.98 18H18V6H15.98ZM6 18 14.48 12 6 6Z',
  restore: 'M12.98 3Q10.55 3 8.48 4.22Q6.42 5.44 5.2 7.5Q3.98 9.56 3.98 12H0.98L4.88 15.89L4.97 16.03L9 12H6Q6 10.08 6.94 8.48Q7.88 6.89 9.49 5.95Q11.11 5.02 12.98 5.02Q14.39 5.02 15.68 5.53Q16.97 6.05 17.95 7.03Q18.94 8.02 19.48 9.3Q20.02 10.59 20.02 12Q20.02 13.92 19.05 15.52Q18.09 17.11 16.5 18.05Q14.91 18.98 12.98 18.98Q11.58 18.98 10.31 18.45Q9.05 17.91 8.06 16.92L6.66 18.38Q7.88 19.59 9.52 20.3Q11.16 21 12.98 21Q15.42 21 17.51 19.78Q19.59 18.56 20.79 16.5Q21.98 14.44 21.98 12Q21.98 9.56 20.79 7.5Q19.59 5.44 17.51 4.22Q15.42 3 12.98 3Z',
  save: 'M15 9H5.02V5.02H15ZM12 18.98Q10.73 18.98 9.87 18.12Q9 17.25 9 16.01Q9 14.77 9.87 13.88Q10.73 12.98 12 12.98Q13.27 12.98 14.13 13.88Q15 14.77 15 16.01Q15 17.25 14.13 18.12Q13.27 18.98 12 18.98ZM17.02 3H5.02Q4.17 3 3.59 3.59Q3 4.17 3 5.02V18.98Q3 19.83 3.59 20.41Q4.17 21 5.02 21H18.98Q19.83 21 20.41 20.41Q21 19.83 21 18.98V6.98Z',
  pause: 'M14.02 18.98H18V5.02H14.02ZM6 18.98H9.98V5.02H6Z',
  pointer: 'M6.98 9.98 12 15 17.02 9.98Z',
};

/* ---------- the knob's look, as in its firmware ---------- */
const C = { BG: 0x0A0F16, WEDGE: 0x121A26, TEXT: 0xEEF4F9, MUTED: 0xA7B2BE, DIM: 0x8A97A6, HUB: 0x0E151F, TRACK: 0x1B2533,
  BTN: 0x18222F, OFF: 0x4A5665, RED: 0xFF4D4D };
const KIND_COLOUR = { l: 0xFFB638, b: 0x4BC0E0, s: 0x39D98A, h: 0xFF7A45 };
const KIND_ICON = { l: 'light', b: 'blind', s: 'speaker', h: 'heat' };
const FLOOR_HUES = [0x5B8DEF, 0xA77CF2, 0x2FB8A6, 0xE0A040, 0xD98AC0, 0x8A97A6];
const DOMAIN_KIND = { light: 'l', cover: 'b', media_player: 's', climate: 'h' };
const PAGE_NAME = { bri: 'BRIGHTNESS', ct: 'WARM / COOL', hue: 'COLOUR', pos: 'POSITION', tilt: 'TILT', vol: 'VOLUME',
  temp: 'TARGET TEMPERATURE', scene: 'SCENES' };
const FONT = 'Inter, -apple-system, "Segoe UI", Roboto, sans-serif';
const F = { small: [500, 12], text: [500, 14], name: [700, 17], title: [700, 20], value: [700, 46], clock: [600, 40] };
const GLIDE_TAU = 85, HOLD_MS = 3000;

const hex = c => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);
const mixc = (a, b, p) => {                                   // a * p + b * (1 - p)
  const ch = (x, s) => (x >> s) & 255, m = s => Math.round(ch(a, s) * p + ch(b, s) * (1 - p));
  return (m(16) << 16) | (m(8) << 8) | m(0);
};
const mixw = (c, p) => mixc(c, C.WEDGE, p);
const lum = c => {
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f((c >> 16) & 255) + 0.7152 * f((c >> 8) & 255) + 0.0722 * f(c & 255);
};
const onCol = c => lum(c) > 0.179 ? C.BG : 0xFFFFFF;
function tempCol(d) {                                         // the room against its target, ±2°: blue, white, red
  const at = [-2, -1, 0, 1, 2], col = [0x1F4FBF, 0x4F8CF0, 0xD8DEE6, 0xFF8A6B, 0xFF3B30];
  if (!isFinite(d)) return col[2];
  if (d <= at[0]) return col[0];
  for (let i = 1; i < at.length; i++) if (d <= at[i]) return mixc(col[i], col[i - 1], (d - at[i - 1]) / (at[i] - at[i - 1]));
  return col[4];
}
function hueCol(h) {                                          // HSV with saturation 75 %, like the knob
  h = ((h % 360) + 360) % 360; const s = 0.75, v = 1, c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return (Math.round((r + m) * 255) << 16) | (Math.round((g + m) * 255) << 8) | Math.round((b + m) * 255);
}
const ctCol = f => mixc(0xCFE2FF, 0xFF9D4D, f);               // warm (0) to cool (1)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = v => { const x = parseFloat(v); return isFinite(x) ? x : NaN; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rad = d => d * Math.PI / 180;
const px = (a, r) => 180 + r * Math.sin(rad(a)), py = (a, r) => 180 - r * Math.cos(rad(a));

/* ---------- text: sizes and cutting to fit, as the knob's labels do ---------- */
const measure = (() => {
  const cv = document.createElement('canvas').getContext('2d');
  return (s, f) => { cv.font = `${F[f][0]} ${F[f][1]}px ${FONT}`; return cv.measureText(s).width; };
})();
function fit(s, f, w) {
  s = String(s); if (measure(s, f) <= w) return s;
  while (s.length > 1 && measure(s + '…', f) > w) s = s.slice(0, -1);
  return s + '…';
}
const T = (x, y, s, f, col, extra = '') =>
  `<text x="${x}" y="${y}" fill="${hex(col)}" font-family='${FONT}' font-weight="${F[f][0]}" font-size="${F[f][1]}" text-anchor="middle" dominant-baseline="central" ${extra}>${esc(s)}</text>`;

/* ---------- drawing pieces ---------- */
function wedge(a0, a1, r0, r1, col, extra = '') {           // an annulus sector, angles clockwise from the top
  if (a1 - a0 >= 359.5)
    return `<path d="M${180 - r1} 180a${r1} ${r1} 0 1 0 ${2 * r1} 0a${r1} ${r1} 0 1 0 ${-2 * r1} 0M${180 - r0} 180a${r0} ${r0} 0 1 0 ${2 * r0} 0a${r0} ${r0} 0 1 0 ${-2 * r0} 0" fill-rule="evenodd" fill="${hex(col)}" ${extra}/>`;
  const big = a1 - a0 > 180 ? 1 : 0, f = n => n.toFixed(2);
  return `<path d="M${f(px(a0, r1))} ${f(py(a0, r1))}A${r1} ${r1} 0 ${big} 1 ${f(px(a1, r1))} ${f(py(a1, r1))}L${f(px(a1, r0))} ${f(py(a1, r0))}A${r0} ${r0} 0 ${big} 0 ${f(px(a0, r0))} ${f(py(a0, r0))}Z" fill="${hex(col)}" ${extra}/>`;
}
const icon = (name, x, y, col, size = 22) =>
  `<path d="${ICON[name]}" fill="${hex(col)}" transform="translate(${(x - size / 2).toFixed(1)} ${(y - size / 2).toFixed(1)}) scale(${size / 24})"/>`;
const circle = (x, y, r, fill, stroke, sw = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hex(fill)}"${stroke != null ? ` stroke="${hex(stroke)}" stroke-width="${sw}"` : ''}/>`;
function pill(x, y, s, f, bg, fg, padH, padV) {
  const w = measure(s, f) + 2 * padH, h = F[f][1] * 1.25 + 2 * padV;
  return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(h / 2, 10)}" fill="${hex(bg)}"/>` + T(x, y, s, f, fg);
}

/* ---------- scenes saved on the knob, from Home Assistant's copy ---------- */
function fnv1a(s) {
  let h = 2166136261 >>> 0;
  for (const b of new TextEncoder().encode(s)) h = Math.imul(h ^ b, 16777619) >>> 0;
  return h;
}
// a thing's three slots, from the integration's copy: { "sc<FNV-1a of the entity, 8 hex><slot>": text }
function scenesOf(all, entity) {
  const out = [null, null, null];
  if (!all) return out;
  const h = fnv1a(entity).toString(16).padStart(8, '0');
  for (let s = 0; s < 3; s++) {
    const text = all['sc' + h + s]; if (!text) continue;
    const lines = String(text).split('\n'), lights = [];
    for (const line of lines.slice(1)) {
      const p = line.split('|'); if (p.length < 7) continue;
      const [on, bri, mode, ct, hue, sat] = p.slice(1).map(Number);
      lights.push({ entity: p[0], on: !!on, bri, mode, ct, hue, sat });
    }
    if (lights.length) out[s] = { saved: Number(lines[0]) || 0, lights };
  }
  return out;
}
function sceneCol(l) {
  if (!l.on) return 0x1E2632;
  if (l.mode === 3) return mixc(KIND_COLOUR.b, C.HUB, 0.35 + 0.65 * clamp(l.bri, 0, 100) / 100);
  const c = l.mode === 2 ? mixc(hueCol(l.hue), 0xFFFFFF, clamp(l.sat, 0, 100) / 100)
    : l.mode === 1 ? ctCol(clamp((l.ct - 2000) / 4500, 0, 1)) : 0xFFC98A;
  return mixc(c, C.HUB, 0.35 + 0.65 * clamp(l.bri, 0, 100) / 100);
}

/* ======================================================================================================
   What is on the knob: the layout saved in the integration (or, without one, what it sends instead)
   ====================================================================================================== */
function stripRoom(name, room) {
  const n = String(name || ''), r = String(room || '');
  return r && n.toLowerCase().startsWith(r.toLowerCase() + ' ') && n.length > r.length + 1 ? n.slice(r.length).trim() : n;
}
// without a saved layout the integration sends every light, blind, speaker and thermostat that has a room and is
// not hidden, by Home Assistant's floors; this is the same
function readLayout(hass) {
  const ents = hass.entities || {}, devs = hass.devices || {}, areas = hass.areas || {}, floors = hass.floors || {};
  const areaOf = e => { const r = ents[e]; return r && (r.area_id || (r.device_id && devs[r.device_id] && devs[r.device_id].area_id)); };
  const ok = e => DOMAIN_KIND[e.split('.')[0]] && hass.states[e];
  const order = ['light', 'cover', 'media_player', 'climate'];
  const byArea = {};
  for (const e of Object.keys(hass.states).sort()) {
    if (!ok(e)) continue;
    const r = ents[e]; if (!r) continue;
    if (r.hidden) continue;
    const a = areaOf(e); if (!a || !areas[a]) continue;
    (byArea[a] = byArea[a] || []).push(e);
  }
  const room = a => {
    const an = areas[a].name;
    const items = (byArea[a] || []).slice().sort((p, q) => order.indexOf(p.split('.')[0]) - order.indexOf(q.split('.')[0]) || (p < q ? -1 : 1));
    return { n: an, a, i: items.map(e => ({ e, n: stripRoom(hass.states[e].attributes.friendly_name || e, an) })) };
  };
  const fl = Object.values(floors).sort((a, b) => (a.level ?? 99) - (b.level ?? 99) || String(a.name).localeCompare(b.name));
  const out = [], used = new Set();
  const roomsOn = fid => Object.keys(areas).filter(a => (areas[a].floor_id || null) === fid && byArea[a])
    .sort((a, b) => String(areas[a].name).localeCompare(areas[b].name));
  for (const f of fl) { const rs = roomsOn(f.floor_id); rs.forEach(a => used.add(a)); if (rs.length) out.push({ n: f.name, r: rs.map(room) }); }
  const rest = Object.keys(areas).filter(a => !used.has(a) && byArea[a]).sort((a, b) => String(areas[a].name).localeCompare(areas[b].name));
  if (rest.length) out.push({ n: fl.length ? 'Other rooms' : 'Home', r: rest.map(room) });
  return { source: 'all', floors: out };
}

// floors, rooms and things as the knob holds them; a light group carries its lights. A room and a thing remember
// where they sit in the layout (src), so the outline and the knob can point at each other.
function buildModel(hass, layout) {
  const L = layout || readLayout(hass), floors = [], rooms = [];
  const thing = (e, n, roomName) => {
    const k = DOMAIN_KIND[e.split('.')[0]], st = hass.states[e];
    const it = { e, n, k, members: [] };
    const mem = k === 'l' && st && st.attributes.entity_id;
    if (Array.isArray(mem)) {
      const ents = hass.entities || {}, areas = hass.areas || {};
      for (const m of mem.filter(x => x.startsWith('light.'))) {
        const ms = hass.states[m], ma = ents[m] && ents[m].area_id && areas[ents[m].area_id] ? areas[ents[m].area_id].name : roomName;
        it.members.push({ e: m, n: stripRoom(ms ? ms.attributes.friendly_name || m : m, ma), k: 'l', members: [] });
      }
    }
    return it;
  };
  L.floors.forEach((f, lf) => {
    const fi = floors.length;
    const fr = (f.r || []).map((r, lr) => ({ n: r.n, floor: fi, src: [lf, lr],
      items: (r.i || []).map((x, li) => [x, li]).filter(([x]) => x && DOMAIN_KIND[String(x.e).split('.')[0]] && hass.states[x.e])
        .map(([x, li]) => Object.assign(thing(x.e, x.n, r.n), { src: li })) }))
      .filter(r => r.items.length);
    if (!fr.length) return;
    floors.push({ n: f.n, hue: FLOOR_HUES[fi % FLOOR_HUES.length] });
    for (const r of fr) { r.heat = r.items.find(x => x.k === 'h') || null; rooms.push(r); }
  });
  return { source: L.source, floors, rooms };
}

/* ---------- a thing's state, read live from Home Assistant ---------- */
function stateOf(hass, it) {
  const st = hass.states[it.e], a = (st && st.attributes) || {}, s = st ? st.state : 'unavailable';
  const modes = a.supported_color_modes || [];
  const x = {
    known: !!st, available: s !== 'unavailable' && s !== 'unknown', on: false,
    dimmable: !(modes.length === 1 && modes[0] === 'onoff'),
    hasCt: modes.includes('color_temp'), hasColour: modes.some(m => ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'].includes(m)),
    bri: a.brightness != null ? Math.max(1, Math.round(a.brightness / 2.55)) : 0,
    ct: num(a.color_temp_kelvin) || 2700, ctMin: num(a.min_color_temp_kelvin) || 2000, ctMax: num(a.max_color_temp_kelvin) || 6500,
    hue: Array.isArray(a.hs_color) ? Math.round(a.hs_color[0]) : 30, sat: Array.isArray(a.hs_color) ? Math.round(a.hs_color[1]) : 100,
    pos: 0, hasPos: a.current_position != null, tilt: num(a.current_tilt_position) || 0, hasTilt: ((a.supported_features || 0) & 128) > 0,
    vol: a.volume_level != null ? Math.round(a.volume_level * 100) : 0, title: a.media_title || '',
    cur: num(a.current_temperature), target: num(a.temperature), tmin: num(a.min_temp) || 5, tmax: num(a.max_temp) || 30,
    valve: a.command_value != null && isFinite(num(a.command_value)) ? Math.round(num(a.command_value)) : -1,
  };
  if (it.k === 'l') x.on = s === 'on';
  else if (it.k === 'b') { x.on = s === 'open' || s === 'opening'; x.pos = x.hasPos ? Math.round(num(a.current_position)) : x.on ? 100 : 0; }
  else if (it.k === 's') x.on = s === 'playing';
  else if (it.k === 'h') x.on = s !== 'off' && x.available;
  return x;
}

/* ======================================================================================================
   The knob on screen
   ====================================================================================================== */
function createKnob(root, opts) {
  const svg = root.querySelector('#knob'), out = { onChange: null };
  let hass = null, M = { floors: [], rooms: [] };
  // where the knob is, as in its firmware
  const K = { screen: 'home', sel: 0, room: 0, group: null, groupSlot: 0, slot: 0, page: 0, adj: null, adjUntil: 0, sceneSel: 0, animOff: 0, animLast: 0, lastTurn: 0, speed: 0 };
  let selW = 64, dirty = true, raf = 0;

  const S = it => stateOf(hass, it);
  const roomItems = () => (M.rooms[K.room] || { items: [] }).items;
  const slotCount = () => K.screen === 'home' ? M.rooms.length : K.group ? K.group.members.length : roomItems().length;
  const slotItem = slot => K.group ? K.group.members[slot] : roomItems()[slot];
  const lightsOn = r => r.items.filter(i => i.k === 'l' && S(i).on).length;
  const membersOn = g => g.members.filter(m => S(m).on).length;
  function roomHas(r, k) {
    return r.items.some(i => {
      if (i.k !== k) return false; const x = S(i);
      if (k === 's') return x.on;
      return x.on && (x.valve > 0 || (x.valve < 0 && isFinite(x.cur) && isFinite(x.target) && x.cur < x.target));
    });
  }
  function slotActive(it) { const x = S(it); return it.k === 'b' ? x.pos > 0 : it.k === 'h' ? x.valve > 0 : x.on; }
  function slotSub(it) {
    const x = S(it);
    if (!x.known) return ''; if (!x.available) return 'Unavailable';
    if (it.k === 'l') return !x.on ? 'Off' : !x.dimmable ? 'On' : x.bri + ' %';
    if (it.k === 'b') return x.pos <= 0 ? 'Closed' : x.pos >= 100 ? 'Open' : x.pos + ' % open';
    if (it.k === 's') return x.on ? 'Playing · ' + x.vol + ' %' : 'Paused';
    if (!x.on) return 'Off';
    return isFinite(x.cur) && isFinite(x.target) ? `${x.cur.toFixed(1)}° → ${x.target.toFixed(1)}°` : '';
  }
  function roomSub(r) {
    const parts = [];
    if (r.heat && isFinite(S(r.heat).cur)) parts.push(S(r.heat).cur.toFixed(1) + '°');
    const n = lightsOn(r); if (n) parts.push(n + (n === 1 ? ' light' : ' lights'));
    if (roomHas(r, 's')) parts.push('music');
    return parts.length ? parts.join(' · ') : 'All off';
  }
  function pages(it) {
    if (!it) return ['bri'];
    const x = S(it);
    if (it.k === 'l') {
      const p = [];
      if (x.dimmable || x.hasCt || x.hasColour || it.members.length) p.push('scene');
      p.push('bri'); if (x.hasCt) p.push('ct'); if (x.hasColour) p.push('hue');
      return p;
    }
    if (it.k === 'b') return x.hasTilt ? ['scene', 'pos', 'tilt'] : ['scene', 'pos'];
    return it.k === 's' ? ['vol'] : ['temp'];
  }
  const firstPage = it => Math.max(0, pages(it).findIndex(p => p === 'bri' || p === 'pos' || p === 'vol' || p === 'temp'));
  const openItem = () => slotItem(K.slot);
  const pageKind = () => { const p = pages(openItem()); return p[clamp(K.page, 0, p.length - 1)]; };
  function realValue(it, page) {
    const x = S(it);
    switch (page) {
      case 'bri': return x.on ? x.bri : 0;
      case 'ct': return x.ct; case 'hue': return x.hue; case 'pos': return x.pos; case 'tilt': return x.tilt;
      case 'vol': return x.vol; case 'temp': return isFinite(x.target) ? x.target : 20;
      default: return 0;
    }
  }
  const range = (it, page) => { const x = S(it); return page === 'temp' ? [x.tmin, x.tmax] : page === 'ct' ? [x.ctMin, x.ctMax] : page === 'hue' ? [0, 360] : [0, 100]; };

  /* ----- moving about, like the knob ----- */
  function turn(steps) {
    if (!steps || !M.rooms.length) return;
    const now = performance.now(), dt = now - K.lastTurn; K.lastTurn = now;
    const sps = dt > 400 ? 0 : Math.abs(steps) * 1000 / Math.max(dt, 10);
    K.speed = dt > 400 ? sps : 0.5 * K.speed + 0.5 * sps;
    if (K.screen !== 'adjust') {
      const n = slotCount(); if (!n) return;
      K.sel = ((K.sel + steps) % n + n) % n;
      if (n > 1) { const sw = n <= 5 ? 360 / n : 64, other = (360 - sw) / (n - 1); K.animOff = clamp(K.animOff + steps * other, -360, 360); }
      changed(); return;
    }
    const page = pageKind();
    if (page === 'scene') { K.sceneSel = clamp(K.sceneSel + steps, 0, 2); changed(); return; }
    // the faster the knob turns, the more each step moves; it only previews, unless Live is on
    const mult = K.speed > 25 ? 4 : K.speed > 14 ? 3 : K.speed > 7 ? 2 : 1, it = openItem();
    const step = page === 'temp' ? 0.5 * (mult > 1 ? 2 : 1) : page === 'ct' ? 50 * mult : page === 'hue' ? 3 * mult : (opts.step || 2) * mult;
    const [lo, hi] = range(it, page), cur = K.adj != null && performance.now() < K.adjUntil ? K.adj : realValue(it, page);
    let v = cur + steps * step;
    v = page === 'hue' ? ((v % 360) + 360) % 360 : clamp(v, lo, hi);
    if (page === 'temp') v = Math.round(v * 2) / 2;
    if (opts.live) {
      // as the knob does: send once it rests, then keep showing the sent value while the house catches up
      const delay = opts.sendDelay || 500;
      K.adj = v; K.adjUntil = performance.now() + delay + 4000; K.pending = true; changed();
      clearTimeout(K.sendT);
      K.sendT = setTimeout(() => {
        K.pending = false; K.adjUntil = performance.now() + 4000; sendValue(it, page, v); changed();
        setTimeout(() => { dirty = true; kick(); }, 4020);
      }, delay);
      return;
    }
    K.adj = v; K.adjUntil = performance.now() + HOLD_MS; changed();
    setTimeout(() => { dirty = true; kick(); }, HOLD_MS + 20);
  }

  /* ----- Live: acting on the house, as the knob would ----- */
  function call(service, data) {
    const [domain, name] = service.split('.');
    return Promise.resolve(hass.callService(domain, name, data)).catch(e => { if (out.onError) out.onError(e); });
  }
  function sendValue(it, page, v) {
    const e = { entity_id: it.e }, x = S(it);
    if (page === 'bri') call(v <= 0 ? 'light.turn_off' : 'light.turn_on', v <= 0 ? e : Object.assign(e, { brightness_pct: Math.round(v) }));
    else if (page === 'ct') call('light.turn_on', Object.assign(e, { color_temp_kelvin: Math.round(v) }));
    else if (page === 'hue') call('light.turn_on', Object.assign(e, { hs_color: [Math.round(v), x.sat > 0 ? x.sat : 100] }));
    else if (page === 'pos') call('cover.set_cover_position', Object.assign(e, { position: Math.round(v) }));
    else if (page === 'tilt') call('cover.set_cover_tilt_position', Object.assign(e, { tilt_position: Math.round(v) }));
    else if (page === 'vol') call('media_player.volume_set', Object.assign(e, { volume_level: Math.round(v) / 100 }));
    else if (page === 'temp') call('climate.set_temperature', Object.assign(e, { temperature: v }));
  }
  // a saved scene, all at once with scene.apply (as the knob restores it)
  function restoreScene(slot) {
    const ents = {};
    for (const l of slot.lights) {
      if (l.mode === 3) {
        const st = { state: l.on ? 'open' : 'closed' };
        if (l.hue) st.current_position = l.bri;
        if (l.ct >= 0) st.current_tilt_position = l.ct;
        ents[l.entity] = st;
      } else if (!l.on) ents[l.entity] = { state: 'off' };
      else ents[l.entity] = Object.assign({ state: 'on', brightness: Math.round(l.bri * 2.55) },
        l.mode === 2 ? { hs_color: [l.hue, l.sat] } : l.mode === 1 ? { color_temp_kelvin: l.ct } : {});
    }
    call('scene.apply', { entities: ents, transition: 1 });
  }
  function act(action) {
    const it = openItem(); if (!it) return false;
    const e = { entity_id: it.e };
    const ACT = { power: 'light.toggle', up: 'cover.open_cover', stop: 'cover.stop_cover', down: 'cover.close_cover',
      prev: 'media_player.media_previous_track', play: 'media_player.media_play_pause', pause: 'media_player.media_play_pause',
      next: 'media_player.media_next_track' };
    if (ACT[action]) { call(ACT[action], e); K.adj = null; changed(); return true; }
    if (action === 'restore') { const sc = scenesOf(opts.scenes, it.e)[K.sceneSel]; if (sc) restoreScene(sc); return !!sc; }
    return false;
  }
  function open(slot) {
    if (K.screen === 'home') {
      K.room = slot; K.screen = 'room'; K.group = null; K.sel = 0;
      if (roomItems().length === 1) { K.slot = 0; K.page = firstPage(openItem()); K.screen = 'adjust'; }   // a room with one thing
    } else {
      K.sel = slot; const it = slotItem(slot); if (!it) return;
      const x = S(it);
      if (it.k === 'l' && !x.dimmable && !it.members.length) {         // a light that only switches: a tap switches it
        if (opts.live) call('light.toggle', { entity_id: it.e }); else if (out.onButton) out.onButton('power');
        return;
      }
      K.slot = slot; K.page = firstPage(it); K.screen = 'adjust';
    }
    K.adj = null; K.sceneSel = 0; changed();
  }
  function back() {
    const lone = K.group && K.group.members.length === 1, loneRoom = !K.group && roomItems().length === 1;
    if (K.screen === 'adjust' && loneRoom) { K.screen = 'home'; K.sel = K.room; }
    else if (K.screen === 'adjust' && !lone) { K.screen = 'room'; K.sel = K.slot; }
    else if ((K.screen === 'room' || K.screen === 'adjust') && K.group) {
      K.group = null; K.slot = K.groupSlot; K.sel = K.groupSlot; K.page = firstPage(openItem()); K.screen = 'adjust';
    } else if (K.screen === 'room') { K.screen = 'home'; K.sel = K.room; }
    K.adj = null; changed();
  }
  function swipe(dir) {
    if (K.screen !== 'adjust') return;
    const p = pages(openItem()), np = clamp(K.page + dir, 0, p.length - 1);
    if (np !== K.page) { K.page = np; K.adj = null; changed(); }
  }
  function button(action) {
    if (action === 'members') {
      const g = openItem(); K.group = g; K.groupSlot = K.slot; K.sel = 0;
      if (g.members.length === 1) { K.slot = 0; K.page = firstPage(openItem()); K.screen = 'adjust'; } else K.screen = 'room';
      changed(); return;
    }
    if (opts.live && action !== 'save' && act(action)) return;   // the others act on the house: only with Live on
    if (out.onButton) out.onButton(action);
  }
  // jump to a room or a thing (from the outline)
  function goTo(roomIdx, item, page) {
    if (roomIdx == null || !M.rooms[roomIdx]) return;
    K.group = null; K.room = roomIdx; K.adj = null;
    if (item == null) { K.screen = 'home'; K.sel = roomIdx; changed(); return; }
    const idx = M.rooms[roomIdx].items.indexOf(item);
    if (idx < 0) return;
    K.screen = 'room'; K.sel = idx; open(idx);
    if (K.screen !== 'adjust') { K.screen = 'room'; K.sel = idx; changed(); return; }
    // a page by its kind (the scenes, say), if the thing has it
    const pi = page ? pages(openItem()).indexOf(page) : -1;
    if (pi >= 0 && pi !== K.page) { K.page = pi; changed(); }
  }
  function changed() { dirty = true; kick(); if (out.onChange) out.onChange(where()); }
  // where the knob is, for the outline: the room and the thing under the pointer or open
  function where() {
    if (!M.rooms.length) return {};
    if (K.screen === 'home') return { room: M.rooms[K.sel] };
    const r = M.rooms[K.room];
    if (K.screen === 'room') return { room: r, item: K.group ? K.group : slotItem(K.sel), member: K.group ? slotItem(K.sel) : null };
    return { room: r, item: K.group || openItem(), member: K.group ? openItem() : null, open: true };
  }

  /* ----- drawing: browse (the floors ring, a room's things, a group's lights) ----- */
  function span(i, n, sw) {
    if (n === 1) return [-180, 180];
    const off = Math.round(K.animOff), k = ((i - K.sel) % n + n) % n, other = (360 - sw) / (n - 1);
    const b0 = k === 0 ? -sw / 2 : sw / 2 + (k - 1) * other, b1 = k === 0 ? sw / 2 : b0 + other;
    return [Math.round(b0) + off, Math.round(b1) + off];
  }
  function drawBrowse() {
    const home = K.screen === 'home', n = Math.min(slotCount(), 48);
    if (n > 0) K.sel = Math.min(K.sel, n - 1);
    const sw = n === 0 ? 64 : n <= 5 ? 360 / n : 64; selW = sw;
    const other = n > 1 ? (360 - sw) / (n - 1) : 0, r0 = 76, r1 = home ? 160 : 168, mid = (r0 + r1) / 2, gap = n > 1 ? 1 : 0;
    let slices = '', top = '', over = '', selFill = C.WEDGE;
    for (let i = 0; i < n; i++) {
      const [a0, a1] = span(i, n, sw), isSel = i === K.sel, c = (a0 + a1) / 2;
      let fill;
      if (home) fill = mixw(M.floors[M.rooms[i].floor].hue, isSel ? 0.5 : (i % 2 ? 0.39 : 0.31));
      else fill = mixw(M.floors[M.rooms[K.room].floor].hue, isSel ? 0.36 : (i % 2 ? 0.24 : 0.18));
      if (isSel) {
        selFill = fill;
        top += wedge(a0, a1 - gap, r0, r1, fill);
        if (n > 1) top = wedge(a0 - gap, a1, r0 - 2, r1 + 2, C.TEXT) + top;
      } else slices += wedge(a0, a1 - gap, r0, r1, fill);
      if (home) {
        const r = M.rooms[i], f = r.floor, pf = M.rooms[(i - 1 + n) % n].floor !== f, nf = M.rooms[(i + 1) % n].floor !== f;
        slices += wedge(a0 + (pf ? 1 : 0), a1 - (nf ? 2 : 0), 164, 171, mixw(M.floors[f].hue, 0.9));
        if (!isSel && other >= 12)
          over += T(px(c, mid - 6), py(c, mid - 6), fit(r.n, 'small', 70), 'small', onCol(fill), 'opacity="0.8"');
        // what is going on in the room: lights on, music playing, heating on; side by side near the rim
        const act = [lightsOn(r) > 0, roomHas(r, 's'), roomHas(r, 'h')], cols = [KIND_COLOUR.l, KIND_COLOUR.s, KIND_COLOUR.h];
        const count = act.filter(Boolean).length; let k = 0;
        for (let d = 0; d < 3; d++) {
          if (!act[d]) continue;
          const o = (k++ - (count - 1) / 2) * 10, x = px(c, r1 - 10) + o * Math.cos(rad(c)), y = py(c, r1 - 10) + o * Math.sin(rad(c));
          over += circle(x.toFixed(1), y.toFixed(1), 4, cols[d], C.BG, 1);
        }
      } else {
        const it = slotItem(i), x = S(it), active = slotActive(it);
        let kc = KIND_COLOUR[it.k];
        if (it.k === 'h' && isFinite(x.cur) && isFinite(x.target)) kc = tempCol(x.cur - x.target);
        if (!isSel && other >= 16) {
          over += icon(it.members.length ? 'group' : KIND_ICON[it.k], px(c, mid + 4), py(c, mid + 4), active ? kc : C.OFF);
          if (it.members.length && other >= 24)
            over += T(px(c, mid - 22), py(c, mid - 22), `${membersOn(it)}/${it.members.length}`, 'small', active ? C.MUTED : C.OFF);
        }
        // along the rim: how bright, how far open, how loud, how far the valve is open
        let frac = 0;
        if (it.k === 'l') frac = x.on ? (x.dimmable || it.members.length ? x.bri / 100 : 1) : 0;
        else if (it.k === 'b') frac = x.pos / 100;
        else if (it.k === 's') frac = x.on ? x.vol / 100 : 0;
        else frac = x.valve > 0 ? x.valve / 100 : 0;
        const w = (a1 - gap - a0) * clamp(frac, 0, 1);
        if (w >= 1 && x.available) over = wedge(a0, Math.round(a0 + w), r1 - 7, r1, mixc(KIND_COLOUR[it.k], fill, isSel ? 1 : 0.8)) + over;
      }
    }
    let h = slices + top + over;
    h += icon('pointer', 180, 5, C.TEXT);
    if (n > 0) {
      const name = home ? M.rooms[K.sel].n : slotItem(K.sel).n, sub = home ? roomSub(M.rooms[K.sel]) : slotSub(slotItem(K.sel));
      h += T(180, 180 - (mid + 10), fit(name, 'name', 150), 'name', onCol(selFill)) + T(180, 180 - (mid - 12), fit(sub, 'small', 150), 'small', onCol(selFill));
    }
    // the hub: what is shown, and the way back
    h += circle(180, 180, 70, C.HUB, 0x232B35);
    if (!M.rooms.length) h += T(180, 172, 'Home', 'title', C.TEXT) + T(180, 196, 'No rooms yet', 'text', C.MUTED);
    else if (home) {
      const d = new Date(), p2 = v => String(v).padStart(2, '0');
      h += T(180, 150, `${p2(d.getHours())}:${p2(d.getMinutes())}`, 'clock', C.TEXT);
      h += T(180, 183, d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' }).replace(',', ''), 'text', C.MUTED);
      const out2 = opts.outside && hass.states[opts.outside] && isFinite(num(hass.states[opts.outside].state)) ? num(hass.states[opts.outside].state).toFixed(1) + '°' : '';
      const bs = opts.battery && hass.states[opts.battery], batt = bs && isFinite(num(bs.state)) ? num(bs.state) : NaN;
      if (out2) h += T(180, 205, out2, 'small', C.DIM);
      if (isFinite(batt)) h += T(180, out2 ? 222 : 205, Math.round(batt) + ' %', 'small', batt < 10 ? C.RED : C.DIM);
    } else if (K.group) {
      h += T(180, 158, fit(K.group.n, K.group.n.length > 10 ? 'name' : 'title', 118), K.group.n.length > 10 ? 'name' : 'title', C.TEXT);
      h += T(180, 182, `${membersOn(K.group)} of ${K.group.members.length} on`, 'text', C.MUTED) + T(180, 206, '‹ back', 'small', C.DIM);
    } else {
      const r = M.rooms[K.room], on = lightsOn(r), sub = on ? on + (on === 1 ? ' light' : ' lights') : 'Lights off', f = r.n.length > 10 ? 'name' : 'title';
      h += T(180, 158, fit(r.n, f, 118), f, C.TEXT);
      const hx = r.heat && S(r.heat);
      if (hx && isFinite(hx.cur)) {
        const tc = tempCol(hx.cur - hx.target), t = hx.cur.toFixed(1) + '°', tw = measure(t, 'small') + 14, sw2 = measure(sub, 'text'), x0 = 180 - (tw + 6 + sw2) / 2;
        h += pill(x0 + tw / 2, 182, t, 'small', tc, onCol(tc), 7, 1) + T(x0 + tw + 6 + sw2 / 2, 182, sub, 'text', C.MUTED);
      } else h += T(180, 182, sub, 'text', C.MUTED);
      h += T(180, 206, '‹ back', 'small', C.DIM);
    }
    return h;
  }

  /* ----- drawing: one thing ----- */
  function drawAdjust() {
    const it = openItem(), x = S(it), page = pageKind(), ps = pages(it), kc = KIND_COLOUR[it.k];
    const held = K.adj != null && performance.now() < K.adjUntil, v = held ? K.adj : realValue(it, page);
    const dim = held && (!opts.live || K.pending);            // a preview, or (Live) a value still waiting to be sent
    const [lo, hi] = range(it, page), frac = hi > lo ? clamp((v - lo) / (hi - lo), 0, 1) : 0;
    let h = '';
    const scene = page === 'scene', coloured = page === 'ct' || page === 'hue', heat = it.k === 'h';
    // the arc: a plain track with a fill, the colours to choose from, or the scene slots
    if (coloured) for (let s = 0; s < 27; s++) { const f = s / 26; h += wedge(-135 + s * 10, -125 + s * 10 + 0.4, 142, 158, page === 'ct' ? ctCol(f) : hueCol(f * 360)); }
    const arcD = (a0, a1) => { const big = a1 - a0 > 180 ? 1 : 0; return `M${px(a0, 150).toFixed(2)} ${py(a0, 150).toFixed(2)}A150 150 0 ${big} 1 ${px(a1, 150).toFixed(2)} ${py(a1, 150).toFixed(2)}`; };
    if (!scene) {
      if (!coloured) {
        h += `<path d="${arcD(-135, 135)}" stroke="${hex(C.TRACK)}" stroke-width="16" stroke-linecap="round" fill="none"/>`;
        if (frac > 0.002) h += `<path d="${arcD(-135, -135 + 270 * frac)}" stroke="${hex(dim ? mixc(kc, C.BG, 0.45) : kc)}" stroke-width="16" stroke-linecap="round" fill="none"/>`;
      }
      const ka = -135 + 270 * frac;
      h += circle(px(ka, 150).toFixed(2), py(ka, 150).toFixed(2), 11, C.TEXT, dim ? C.DIM : C.BG, 3);
    }
    let tc = 0;
    if (heat && isFinite(x.cur)) {
      tc = tempCol(x.cur - x.target);
      const fa = -135 + 270 * clamp((x.cur - lo) / (hi - lo), 0, 1);
      h += wedge(fa - 1.6, fa + 1.6, 134, 166, C.BG) + wedge(fa - 0.8, fa + 0.8, 136, 164, tc);
    }
    // scenes: a piece per slot, striped in its lights' colours
    const sc = scene ? scenesOf(opts.scenes, it.e) : null;
    if (scene) for (let s = 0; s < 3; s++) {
      const slot = sc[s], sel = s === K.sceneSel, a0 = -135 + s * 90 + 3, w = 84;
      const bands = slot ? Math.min(slot.lights.length, 9) : 1;
      for (let k = 0; k < bands; k++) {
        let c = slot ? sceneCol(slot.lights[Math.floor(k * slot.lights.length / bands)]) : (sel ? 0x2A3646 : C.TRACK);
        if (!sel) c = mixc(c, C.BG, 0.5);
        h += wedge(a0 + w * k / bands, a0 + w * (k + 1) / bands, sel ? 138 : 143, sel ? 162 : 157, c);
      }
      // the slot's number inside the arc; the top one under the page dots, clear of the page's name
      const nr = s === 1 ? 97 : 122;
      h += T(px(-90 + s * 90, nr), py(-90 + s * 90, nr), String(s + 1), 'text', sel ? C.TEXT : C.OFF);
    }
    h += T(180, 52, PAGE_NAME[page], 'small', C.MUTED, 'letter-spacing="1"');
    if (ps.length > 1) {
      const x0 = 180 - (ps.length * 8 + (ps.length - 1) * 8) / 2 + 4;
      ps.forEach((p, d) => {
        const c = d === K.page ? C.TEXT : C.OFF, cx = x0 + d * 16;
        h += p === 'scene' ? `<circle cx="${cx}" cy="70" r="3" fill="none" stroke="${hex(c)}" stroke-width="2"/>` : circle(cx, 70, 4, c);
        h += `<circle cx="${cx}" cy="70" r="9" fill="transparent" data-page="${d}" style="cursor:pointer"/>`;
      });
    }
    // the centre: the way back, the name, the value and what it means
    h += circle(180, 180, 88, C.HUB, 0x232B35);
    const backName = K.group ? K.group.n : M.rooms[K.room].n;
    let sub = '', valueCol = C.TEXT, valueText = '', unit = '';
    if (heat) { valueText = v.toFixed(1); unit = '°C'; }
    else if (page === 'ct') { valueText = String(Math.round(v)); unit = 'K'; }
    else if (page === 'hue') { valueText = String(Math.round(v)); unit = '°'; valueCol = hueCol(v); }
    else { valueText = String(Math.round(v)); unit = '%'; }
    if (page === 'ct') sub = v < 3000 ? 'Warm white' : v < 4500 ? 'Neutral white' : 'Cool white';
    else if (page === 'hue') sub = 'Colour';
    else if (page === 'tilt') sub = v <= 0 ? 'Slats closed' : v >= 100 ? 'Slats open' : 'Slats tilted';
    else if (it.k === 'l' && it.members.length) sub = `${membersOn(it)} of ${it.members.length} on`;
    else if (it.k === 'l') sub = x.on ? 'On' : 'Off';
    else if (it.k === 'b') sub = v <= 0 ? 'Closed' : v >= 100 ? 'Fully open' : 'Open';
    else if (it.k === 's') sub = x.on ? (x.title || 'Playing') : 'Paused';
    else if (heat && isFinite(x.cur)) sub = `Now ${x.cur.toFixed(1)}°`;
    if (x.known && !x.available) sub = 'Unavailable';
    let date = '';
    if (scene) {
      const slot = sc[K.sceneSel];
      if (!slot) sub = 'Empty · tap Save';
      else {
        const on = slot.lights.filter(l => l.on), l0 = slot.lights[0];
        if (l0.mode === 3) {
          sub = !l0.on ? 'Closed' : (l0.hue && l0.bri < 100) ? `Open ${l0.bri} %` : 'Open';
          if (l0.ct >= 0) sub += ` · slats ${l0.ct} %`;
        } else if (slot.lights.length > 1) sub = on.length ? `${on.length} of ${slot.lights.length} on · ${Math.round(on.reduce((s2, l) => s2 + l.bri, 0) / on.length)} %` : 'All off';
        else sub = on.length ? `${on[0].bri} %` : 'Off';
        date = slot.saved ? 'Saved ' + new Date(slot.saved * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'Saved';
      }
    }
    if (scene) {
      h += T(180, 119, fit('‹ ' + backName, 'small', 140), 'small', C.DIM) + T(180, 140, fit(it.n, 'name', 150), 'name', C.TEXT);
      // the chosen slot: a small ring with a piece per light, in its saved colour
      const slot = sc[K.sceneSel], m = slot ? Math.min(slot.lights.length, 12) : 0;
      let prev = m ? '' : wedge(-180, 180, 27, 29, 0x2A3646);
      for (let k = 0; k < m; k++) {
        const g = m > 1 ? 3 : 0, a0 = -180 + 360 * k / m, a1 = -180 + 360 * (k + 1) / m;
        prev += wedge(a0 + g / 2, a1 - g / 2, 16, 29, sceneCol(slot.lights[Math.floor(k * slot.lights.length / m)]));
      }
      h += `<g transform="translate(0 2)">${prev}</g>`;
      h += T(180, 222, fit(sub, 'text', 150), 'text', C.MUTED) + (date ? T(180, 240, date, 'small', C.DIM) : '');
    } else {
      h += T(180, 134, fit('‹ ' + backName, 'small', 140), 'small', C.DIM) + T(180, 154, fit(it.n, 'name', 150), 'name', C.TEXT);
      const vw = measure(valueText, 'value'), uw = measure(unit, 'name'), x0 = 180 - (vw + 3 + uw) / 2;
      h += `<text x="${x0}" y="200" fill="${hex(valueCol)}" font-family='${FONT}' font-weight="700" font-size="46">${esc(valueText)}</text>`;
      h += `<text x="${x0 + vw + 3}" y="194" fill="${hex(valueCol)}" font-family='${FONT}' font-weight="700" font-size="17">${esc(unit)}</text>`;
      const pillSub = heat && sub && x.available;
      h += pillSub ? pill(180, 222, fit(sub, 'text', 130), 'text', tc, onCol(tc), 10, 2) : T(180, 222, fit(sub, 'text', 150), 'text', C.MUTED);
    }
    // buttons in the gap at the bottom of the arc, left to right
    let btns = [];
    if (scene) btns = [['restore', false, !sc[K.sceneSel]], ['save', false, false]];
    else if (it.k === 'l' && it.members.length) btns = [['power', x.on], ['members', false]];
    else if (it.k === 'l') btns = [['power', x.on]];
    else if (it.k === 'b') btns = [['up', false], ['stop', false], ['down', false]];
    else if (it.k === 's') btns = [['prev', false], [x.on ? 'pause' : 'play', x.on], ['next', false]];
    const at = btns.length === 1 ? [180] : btns.length === 2 ? [192, 168] : [203, 180, 157], r = btns.length === 1 ? 136 : 134;
    btns.forEach(([name, on, grey], i) => {
      const bx = px(at[i], r), by = py(at[i], r);
      h += `<g data-btn="${name}" style="cursor:pointer">` + circle(bx.toFixed(1), by.toFixed(1), 22, on ? kc : C.BTN, 0x2A3542) +
        icon(name === 'pause' ? 'pause' : name, bx, by, grey ? C.OFF : on ? C.BG : C.TEXT) + '</g>';
    });
    // heating: how far the valve is open
    if (heat && x.valve >= 0) {
      const pct = clamp(x.valve, 0, 100);
      h += `<clipPath id="vp"><rect x="116" y="294" width="128" height="34" rx="17"/></clipPath><rect x="116" y="294" width="128" height="34" rx="17" fill="#141c26" stroke="${hex(pct > 0 ? kc : 0x1C242E)}"/>`;
      if (pct > 0) h += `<rect x="116" y="294" width="${128 * pct / 100}" height="34" fill="#944f37" clip-path="url(#vp)"/>`;
      h += T(180, 311, `Valve ${pct} %`, 'text', pct > 0 ? C.TEXT : C.MUTED);
    }
    return h;
  }

  function render() {
    raf = 0;
    const now = performance.now(), dt = K.animLast ? now - K.animLast : 16; K.animLast = now;
    if (Math.abs(K.animOff) > 0.3) K.animOff *= Math.exp(-dt / GLIDE_TAU); else K.animOff = 0;
    if (!dirty && !K.animOff) { K.animLast = 0; return; }
    dirty = false;
    const body = !hass ? '' : K.screen === 'adjust' && M.rooms.length && openItem() ? drawAdjust() : drawBrowse();
    svg.innerHTML = `<defs><clipPath id="screen"><circle cx="180" cy="180" r="180"/></clipPath></defs><g clip-path="url(#screen)"><circle cx="180" cy="180" r="180" fill="${hex(C.BG)}"/>${body}</g>`;
    if (K.animOff) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(render); }

  /* ----- input: wheel and keys turn, a click opens, the centre goes back, a sideways drag swipes ----- */
  svg.addEventListener('wheel', e => {
    e.preventDefault();
    // a mouse notch is one step; a touchpad's small movements add up
    const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
    if (Math.abs(d) >= 50) { K.wheel = 0; turn(Math.sign(d)); return; }
    K.wheel = (K.wheel || 0) + d;
    const steps = Math.trunc(K.wheel / 60); if (steps) { K.wheel -= steps * 60; turn(steps); }
  }, { passive: false });
  let down = null;
  svg.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  svg.addEventListener('pointerup', e => {
    if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swipe(dx < 0 ? 1 : -1); return; }
    const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) * 360 / b.width - 180, y = (e.clientY - b.top) * 360 / b.height - 180;
    const t = e.target.closest && e.target.closest('[data-btn],[data-page]');
    if (t && t.dataset.page != null) { K.page = +t.dataset.page; K.adj = null; changed(); return; }
    if (t && t.dataset.btn) { button(t.dataset.btn); return; }
    const d = Math.hypot(x, y);
    if (K.screen === 'adjust') { if (d < 88) back(); return; }
    if (d < 70) { back(); return; }
    if (d > 180) return;
    const n = Math.min(slotCount(), 48); if (!n) return;
    let a = Math.atan2(x, -y) * 180 / Math.PI; const half = selW / 2;
    if (a < -half) a += 360;
    let k = 0;
    if (n > 1 && a >= half) { const other = (360 - selW) / (n - 1); k = Math.min(n - 1, 1 + Math.floor((a - half) / other)); }
    open((K.sel + k) % n);
  });
  svg.addEventListener('keydown', e => {
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowRight' && K.screen !== 'adjust') turn(1);
    else if (k === 'ArrowUp' || k === 'ArrowLeft' && K.screen !== 'adjust') turn(-1);
    else if (k === 'ArrowLeft') swipe(-1);
    else if (k === 'ArrowRight') swipe(1);
    else if (k === 'Enter' || k === ' ') { if (K.screen !== 'adjust') open(K.sel); }
    else if (k === 'Escape' || k === 'Backspace') back();
    else return;
    e.preventDefault();
  });

  out.update = (h, layout) => {
    hass = h;
    const was = M; M = buildModel(h, layout);
    // keep the place when the list changes underneath (same room by name)
    if (was.rooms.length && was !== M) {
      const rn = was.rooms[K.room] && was.rooms[K.room].n, i = M.rooms.findIndex(r => r.n === rn);
      if (i >= 0) K.room = i; else { K.screen = 'home'; K.room = 0; K.group = null; }
      if (K.group) { const g = M.rooms[K.room].items.find(t => t.e === K.group.e); K.group = g && g.members.length ? g : null; if (!K.group && K.screen !== 'home') K.screen = 'room'; }
      if (K.screen === 'adjust' && !openItem()) K.screen = 'room';
    }
    dirty = true; kick();
    return M;
  };
  out.where = where; out.goTo = goTo; out.model = () => M;
  setInterval(() => { if (K.screen === 'home') { dirty = true; kick(); } }, 15000);   // the clock
  return out;
}

/* ======================================================================================================
   The editor: the knob beside an outline of what is on it
   ====================================================================================================== */
const KIND_NAME = { l: 'Light', b: 'Blind', s: 'Speaker', h: 'Heating' };
const copy = v => JSON.parse(JSON.stringify(v));

// what a thing can do on the knob, in a few words: which pages it gets
function capsOf(hass, e) {
  const st = hass.states[e], a = (st && st.attributes) || {}, k = DOMAIN_KIND[e.split('.')[0]], out = [];
  if (k === 'l') {
    const modes = a.supported_color_modes || [];
    if (Array.isArray(a.entity_id)) out.push('group of ' + a.entity_id.filter(x => x.startsWith('light.')).length);
    if (modes.length === 1 && modes[0] === 'onoff') out.push('on / off');
    else out.push('dims');
    if (modes.includes('color_temp')) out.push('warm / cool');
    if (modes.some(m => ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'].includes(m))) out.push('colour');
  } else if (k === 'b') {
    out.push(a.current_position != null ? 'position' : 'open / close');
    if (((a.supported_features || 0) & 128) > 0) out.push('tilt');
  } else if (k === 's') out.push('volume');
  else if (k === 'h') out.push('target');
  return out;
}

// the vibration driver's effects (DRV2605 library 1), by number; past 69 they are long ramps, not clicks
const FX = (() => {
  const n = ['Strong click', 'Strong click 60 %', 'Strong click 30 %', 'Sharp click', 'Sharp click 60 %', 'Sharp click 30 %',
    'Soft bump', 'Soft bump 60 %', 'Soft bump 30 %', 'Double click', 'Double click 60 %', 'Triple click', 'Soft fuzz 60 %',
    'Strong buzz', 'Alert 750 ms', 'Alert 1000 ms', 'Strong click 1', 'Strong click 2 (80 %)', 'Strong click 3 (60 %)',
    'Strong click 4 (30 %)', 'Medium click 1', 'Medium click 2 (80 %)', 'Medium click 3 (60 %)', 'Sharp tick 1',
    'Sharp tick 2 (80 %)', 'Sharp tick 3 (60 %)'];
  const fam = [[27, 'Short double click strong', 4], [31, 'Short double click medium', 3], [34, 'Short double sharp tick', 3],
    [37, 'Long double sharp click strong', 4], [41, 'Long double sharp click medium', 3], [44, 'Long double sharp tick', 3],
    [47, 'Buzz', 5], [52, 'Pulsing strong', 2], [54, 'Pulsing medium', 2], [56, 'Pulsing sharp', 2], [58, 'Transition click', 6], [64, 'Transition hum', 6]];
  for (const [at, name, k] of fam) for (let i = 0; i < k; i++) n[at - 1 + i] = `${name} ${i + 1}`;
  return n;
})();
const fxName = v => FX[v - 1] || `Effect ${v} (long)`;
// the knob's own settings (its number entities), found by the end of their entity ids
const KNOB_NUMBERS = [
  { re: /percent_per_knob_step$/, g: 'Turning', n: 'Percent per knob step', hint: 'For brightness, position and volume', f: v => v + ' %' },
  { re: /send_after_the_knob_rests$/, g: 'Turning', n: 'Send when the knob rests for', hint: 'Lower feels quicker, but sends more while you turn', f: v => (v / 1000).toFixed(2).replace(/0$/, '') + ' s' },
  { re: /dim_the_screen_after$/, g: 'Screen', n: 'Dim the screen after', f: v => v + ' s' },
  { re: /sleep_after_dimming$/, g: 'Screen', n: 'Then sleep after', f: v => v + ' s' },
  { re: /vibration_for_a_knob_step$/, g: 'Vibration', n: 'A knob step', fx: true },
  { re: /vibration_at_0_and_100/, g: 'Vibration', n: 'At 0 and 100 %', fx: true },
  { re: /vibration_for_a_tap$/, g: 'Vibration', n: 'A tap', fx: true },
];

const STYLE = `
:host{display:block;--bg:#0b1119;--panel:#111a25;--line:rgba(255,255,255,.09);--text:#e7eef5;--muted:#8a97a6;--accent:#ffb638;--warn:#ff7a6b;}
:host{min-height:100vh;background:var(--bg);}
.page{background:var(--bg);color:var(--text);min-height:100vh;font:14px/1.45 ${FONT};max-width:1500px;margin:0 auto;}
.top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 20px 0;min-height:46px;}
.top ha-menu-button{color:var(--text);margin-left:-8px;}
.top .src{flex:1 1 200px;}
.top h1{margin:0;font-size:18px;font-weight:700;letter-spacing:-.2px;}
.top .src{color:var(--muted);font-size:13px;}
.main{display:grid;grid-template-columns:minmax(300px,440px) minmax(0,1fr);gap:20px;padding:16px 20px 20px;align-items:start;}
@media (max-width:820px){.main{grid-template-columns:1fr;}}
.sim{display:flex;flex-direction:column;align-items:center;gap:10px;position:sticky;top:12px;}
.case{width:100%;max-width:440px;aspect-ratio:1;border-radius:50%;padding:14px;background:radial-gradient(circle at 35% 30%,#2a3139,#11161c 70%);box-shadow:0 12px 40px rgba(0,0,0,.5),inset 0 1px 1px rgba(255,255,255,.08);box-sizing:border-box;}
#knob{width:100%;height:100%;display:block;border-radius:50%;outline:none;cursor:default;touch-action:none;user-select:none;}
#knob:focus-visible{box-shadow:0 0 0 2px rgba(255,183,56,.35);}
.help{color:var(--muted);font-size:12.5px;text-align:center;max-width:420px;}
.live{display:flex;align-items:center;gap:10px;cursor:pointer;user-select:none;font-size:13px;color:var(--muted);}
.live input{position:absolute;opacity:0;width:0;height:0;}
.live .sw{width:34px;height:20px;border-radius:999px;background:#2a3542;position:relative;flex:none;transition:background .15s;}
.live .sw::after{content:"";position:absolute;left:3px;top:3px;width:14px;height:14px;border-radius:50%;background:#8a97a6;transition:transform .15s,background .15s;}
.live input:checked + .sw{background:rgba(255,182,56,.35);}
.live input:checked + .sw::after{transform:translateX(14px);background:var(--accent);}
.live input:focus-visible + .sw{box-shadow:0 0 0 2px var(--accent);}
.live b{color:var(--text);font-weight:700;}
.case.on{box-shadow:0 12px 40px rgba(0,0,0,.5),0 0 0 2px rgba(255,182,56,.55),0 0 28px rgba(255,182,56,.25),inset 0 1px 1px rgba(255,255,255,.08);}
.help kbd{font:inherit;border:1px solid var(--line);border-radius:5px;padding:0 5px;}
.side{display:flex;flex-direction:column;gap:14px;min-width:0;}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px;}
.panel h2{margin:0;font-size:13px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.6px;}
.bar{display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;}
.bar .grow{flex:1;}
.status{color:var(--muted);font-size:12.5px;}
.status.warn{color:var(--warn);}
button{all:unset;cursor:pointer;font-size:12.5px;font-weight:650;padding:4px 10px;border-radius:999px;border:1px solid var(--line);color:var(--text);white-space:nowrap;}
button:hover{border-color:rgba(255,255,255,.25);} button:focus-visible{box-shadow:0 0 0 2px var(--accent);}
button[disabled]{opacity:.4;cursor:default;}
button.x{border:none;padding:2px 6px;color:var(--muted);font-size:15px;line-height:1;opacity:0;}
button.add{border:none;padding:2px 8px;color:var(--accent);font-size:16px;line-height:1;}
.row:hover > button.x,.row:focus-within > button.x{opacity:1;}
button.x:hover{color:var(--warn);}
.row{display:flex;align-items:center;gap:7px;border-radius:8px;padding:3px 6px;position:relative;}
.row:hover{background:rgba(255,255,255,.035);}
.row[draggable=true]{cursor:grab;}
.grip{color:#46505c;font-size:14px;line-height:1;cursor:grab;flex:none;width:12px;text-align:center;}
.row:hover > .grip{color:#7a8592;}
.fl{margin-top:10px;font-weight:700;}
.fl i{width:10px;height:10px;border-radius:3px;display:inline-block;flex:none;}
.rm{margin-left:10px;margin-top:4px;}
.th{margin-left:24px;color:var(--muted);}
.th svg{width:16px;height:16px;flex:none;}
.mem{margin-left:56px;color:#6c7886;font-size:12.5px;padding:1px 6px;display:flex;gap:6px;align-items:center;}
.mem svg{width:13px;height:13px;}
.here{background:rgba(255,255,255,.07);}
.th.here{background:rgba(255,183,56,.14);color:var(--text);}
input.nm{all:unset;flex:1;min-width:40px;padding:2px 4px;border-radius:5px;color:inherit;font:inherit;cursor:text;text-overflow:ellipsis;}
input.nm:hover{background:rgba(255,255,255,.05);} input.nm:focus{background:#0b1119;box-shadow:0 0 0 1px rgba(255,183,56,.6);}
.fl input.nm{font-weight:700;} .rm input.nm{font-weight:650;color:var(--text);}
.cut{color:#7d6a45;font-size:11.5px;white-space:nowrap;flex:none;}
.empty{margin-left:34px;color:#56616d;font-size:12.5px;font-style:italic;padding:3px 6px;border:1px dashed rgba(255,255,255,.08);border-radius:7px;}
.drop-before::before,.drop-after::after{content:"";position:absolute;left:4px;right:4px;height:2px;background:var(--accent);border-radius:2px;}
.drop-before::before{top:-1px;} .drop-after::after{bottom:-1px;}
.drop-into{box-shadow:inset 0 0 0 1px var(--accent);}
.search{all:unset;flex:1;min-width:120px;padding:4px 10px;border:1px solid var(--line);border-radius:999px;font-size:13px;}
.search:focus{border-color:rgba(255,183,56,.6);}
.ag{margin:10px 0 2px;font-weight:650;font-size:13px;color:var(--text);}
.av{margin-left:8px;color:var(--muted);}
.av svg{width:16px;height:16px;flex:none;}
.av .caps{color:#5f6b78;font-size:11.5px;margin-left:auto;white-space:nowrap;}
.av .nm2{flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.note{color:var(--muted);font-size:12.5px;margin-top:10px;}
.scroll{max-height:max(320px,calc(100vh - 380px));overflow:auto;}
.knobst .status{max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.knobst{margin-left:auto;display:flex;align-items:center;gap:10px;color:var(--muted);font-size:13px;}
.dot{width:8px;height:8px;border-radius:50%;display:inline-block;background:#46505c;margin-right:6px;}
.dot.on{background:#39d98a;box-shadow:0 0 6px rgba(57,217,138,.6);}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--line);}
.tabs button{border:none;border-radius:8px 8px 0 0;padding:6px 14px;color:var(--muted);font-size:13.5px;}
.tabs button.on{color:var(--text);box-shadow:inset 0 -2px 0 var(--accent);}
[hidden]{display:none !important;}
.tab{display:flex;flex-direction:column;gap:14px;}
.grp{margin:12px 0 4px;font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;}
.set{display:grid;grid-template-columns:minmax(120px,190px) minmax(0,1fr) auto;align-items:center;gap:6px 12px;padding:5px 0;}
.set label{font-size:13.5px;}
.set .hint{grid-column:2 / -1;color:#6c7886;font-size:12px;margin-top:-4px;}
.set output{min-width:64px;text-align:right;color:var(--text);font-variant-numeric:tabular-nums;font-size:13px;}
input[type=range]{width:100%;accent-color:var(--accent);}
select{background:#0b1119;color:var(--text);border:1px solid var(--line);border-radius:8px;padding:4px 8px;font:inherit;font-size:13px;min-width:0;max-width:100%;}
input[type=checkbox]{accent-color:var(--accent);width:16px;height:16px;justify-self:start;}
.panel.off .set:not(.live){opacity:.45;}
.sc{display:grid;grid-template-columns:minmax(110px,1fr) repeat(3,118px);gap:8px;align-items:center;padding:6px 4px;border-top:1px solid var(--line);}
.sc:first-of-type{border-top:none;}
.sc .who{cursor:pointer;min-width:0;} .sc .who b{display:block;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.sc .who span{color:var(--muted);font-size:12px;}
.slot{border:1px solid var(--line);border-radius:9px;padding:5px 7px;display:flex;flex-direction:column;gap:4px;position:relative;min-height:38px;justify-content:center;}
.slot .strip{display:flex;height:9px;border-radius:5px;overflow:hidden;}
.slot .strip i{flex:1;}
.slot .when{font-size:11.5px;color:var(--muted);display:flex;justify-content:space-between;align-items:center;}
.slot.empty{border-style:dashed;color:#56616d;font-size:12px;align-items:center;}
.slot button.x{opacity:1;padding:0 2px;font-size:13px;}
`;
const HTML = `<div class="page"><div class="top"><ha-menu-button id="menu"></ha-menu-button><h1>Orbit Remote</h1><span class="src" id="src"></span>
<span class="knobst"><span class="status" id="status"></span><span id="knobst"></span><button id="sendnow" title="Ask the rooms script to send the layout to the knob now">Send now</button></span></div>
<div class="main"><div class="sim"><div class="case"><svg id="knob" viewBox="0 0 360 360" tabindex="0" role="application" aria-label="The knob"></svg></div>
<label class="live"><input type="checkbox" id="live"><span class="sw"></span><b>Live</b><span id="livehint">Off: turning only previews, nothing is switched</span></label>
<div class="help">Turn: mouse wheel or <kbd>↑</kbd><kbd>↓</kbd> · Open: click a slice or <kbd>Enter</kbd> · Back: click the centre or <kbd>Esc</kbd> · Pages: drag sideways or <kbd>←</kbd><kbd>→</kbd></div></div>
<div class="side">
<div class="tabs" role="tablist"><button data-tab="layout" class="on" role="tab">Layout</button><button data-tab="settings" role="tab">Settings</button><button data-tab="scenes" role="tab">Scenes</button></div>
<div class="tab" data-for="layout">
<div class="panel"><div class="bar"><h2>On the knob</h2><span class="grow"></span><button id="undo" disabled>Undo</button><button id="addfloor">+ Floor</button></div>
<div class="scroll" id="outline"></div></div>
<div class="panel"><div class="bar"><h2>Not on the knob</h2><span class="grow"></span><input class="search" id="search" placeholder="Search" aria-label="Search things not on the knob"></div>
<div class="scroll" id="avail"></div></div></div>
<div class="tab" data-for="settings" hidden id="settings"></div>
<div class="tab" data-for="scenes" hidden id="scenes"></div>
</div></div></div>`;

// the editor, as a panel in Home Assistant's sidebar: it gets hass, narrow (a phone-sized window) and panel
class OrbitRemotePanel extends HTMLElement {
  constructor() { super(); this._cfg = {}; }
  set panel(p) { this._cfg = Object.assign({}, (p && p.config) || {}); delete this._cfg._panel_custom; }
  set narrow(n) { this._narrow = n; this._menu(); }
  set route(r) { /* one page */ }
  _menu() {
    const m = this._sr && this._sr.getElementById('menu');
    if (m) { m.hass = this._hass; m.narrow = this._narrow; }
  }
  set hass(h) {
    this._hass = h;
    if (!this._knob && this.isConnected) this._mount();
    if (this._knob) { this._menu(); this._update(); }
  }
  get hass() { return this._hass; }
  connectedCallback() { if (!this._knob && this._hass) { this._mount(); this._update(); } }
  disconnectedCallback() {
    clearTimeout(this._saveT);
    if (this._unsub) { this._unsub.then(u => u && u()).catch(() => {}); this._unsub = null; }
    this._sr = null; this._knob = null;               // mounted afresh when it comes back
  }

  // the integration's copy of the knob (layout, scenes, names), kept up to date
  _subscribe() {
    if (this._unsub || !this._hass || !this._hass.connection) return;
    const msg = Object.assign({ type: 'orbit_remote/subscribe' }, this._cfg.entry_id ? { entry_id: this._cfg.entry_id } : {});
    this._unsub = this._hass.connection.subscribeMessage(d => { this._data = d; this._missing = false; if (this._knob) this._update(); }, msg);
    this._unsub.catch(e => { this._unsub = null; this._missing = true; this._why = (e && e.message) || ''; if (this._knob) this._update(); });
  }

  _mount() {
    const sr = this.shadowRoot || this.attachShadow({ mode: 'open' });
    sr.innerHTML = `<style>${STYLE}</style>${HTML}`;
    const c = this._cfg || {};
    this._sr = sr;
    this._undo = []; this._sig = null; this._ksig = null;
    this._opts = { outside: c.outside || null, battery: c.battery || null, step: c.step || 2, scenes: {} };
    this._subscribe();
    this._knob = createKnob(sr, this._opts);
    this._knob.onChange = () => this._mark();
    // Live: the copy acts on the house as the knob would; off each time the editor opens
    this._knob.onButton = a => this._status(a === 'save' ? 'Save scenes on the knob itself: they live in its flash'
      : 'Turn on Live (under the knob) to switch things from here');
    this._knob.onError = e => this._status('Home Assistant refused it (' + (e && e.message || e) + ')', true);
    sr.getElementById('live').onchange = e => {
      this._opts.live = e.target.checked;
      sr.querySelector('.case').classList.toggle('on', this._opts.live);
      sr.getElementById('livehint').textContent = this._opts.live ? 'On: the copy switches your home, like the knob' : 'Off: turning only previews, nothing is switched';
      this._status(this._opts.live ? 'Live: turning and buttons act on your home' : 'Live is off');
    };
    this._tab = 'layout';
    sr.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
      this._tab = b.dataset.tab;
      sr.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
      sr.querySelectorAll('.tab').forEach(t => { t.hidden = t.dataset.for !== this._tab; });
      this._ksig = null; this._update();
    });
    sr.getElementById('sendnow').onclick = () => this._sendNow();
    sr.getElementById('undo').onclick = () => this._undoLast();
    sr.getElementById('addfloor').onclick = () => this._change(L => { L.f.push({ n: 'New floor', r: [] }); }, { focus: () => `f:${this._L.f.length - 1}` });
    sr.getElementById('search').oninput = () => this._renderAvail();
    sr.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !(e.composedPath()[0] instanceof HTMLInputElement)) { e.preventDefault(); this._undoLast(); }
    });
    this._wireDrag();
  }

  /* ---------- the layout: Home Assistant's copy, and the one being edited ---------- */
  _update() {
    const h = this._hass, D = this._data;
    this._subscribe();
    const text = D ? JSON.stringify(D.layout) : null;
    // take the integration's layout when it changes, unless a change made here is still waiting to be saved
    if ((text !== this._seen || !this._L) && !this._saveT) {
      this._seen = text;
      const lay = D && D.layout;
      if (lay && Array.isArray(lay.f)) { this._L = { f: copy(lay.f), o: lay.o || '' }; this._source = 'layout'; }
      else { this._L = { f: readLayout(h).floors, o: '' }; this._source = 'all'; }
      this._sig = null;
    }
    this._opts.scenes = (D && D.scenes) || {};
    // what the knob uses: the outside sensor picked here, and its own step setting
    const k = this._knobInfo();
    this._opts.outside = this._L.o || (this._cfg || {}).outside || null;
    const stepEnt = k.nums.find(x => x.spec.g === 'Turning' && /step$/.test(x.e));
    this._opts.step = (stepEnt && num(h.states[stepEnt.e].state)) || (this._cfg || {}).step || 2;
    const delayEnt = k.nums.find(x => /send_after/.test(x.e));
    this._opts.sendDelay = (delayEnt && num(h.states[delayEnt.e].state)) || 500;
    if (k.battery) this._opts.battery = k.battery;
    this._model = this._knob.update(h, { source: this._source, floors: this._L.f });
    this._renderStatus(k);
    // the settings and scenes tabs: only when what they show has changed, and not while a slider is held
    const ksig = this._tab + '|' + JSON.stringify(k.all.map(e => [e, h.states[e] && h.states[e].state])) + '|' + this._L.o + '|' +
      JSON.stringify(this._data ? [this._data.scenes, this._data.pending_clear, this._data.stay_awake] : this._missing) + '|' + JSON.stringify(this._L) + '|' + Object.keys(h.states).length;
    const act = this._sr.activeElement;
    if (ksig !== this._ksig && !(act && (act.type === 'range' || act.tagName === 'SELECT'))) {
      this._ksig = ksig;
      if (this._tab === 'settings') this._renderSettings(k);
      if (this._tab === 'scenes') this._renderScenes(k);
    }
    // the lists only when something they show changes; the highlight follows the knob
    const sig = JSON.stringify(this._L) + '|' + Object.keys(h.states).length + '|' + (h.entities ? Object.keys(h.entities).length : 0);
    if (sig !== this._sig) { this._sig = sig; this._render(); }
  }
  _canSave() {
    if (!this._data) return 'integration';
    if (this._hass.user && this._hass.user.is_admin === false) return 'admin';
    return '';
  }
  // change the layout: shown at once, saved a moment later (several quick changes go as one)
  _change(fn, opts = {}) {
    const why = this._canSave();
    if (why) { this._status(this._whyText(why), true); return; }
    this._undo.push(copy(this._L)); if (this._undo.length > 60) this._undo.shift();
    fn(this._L);
    this._afterChange(opts);
  }
  _afterChange(opts = {}) {
    this._source = 'layout'; this._sig = null;
    this._status('Saving…');
    clearTimeout(this._saveT);
    this._saveT = setTimeout(() => this._save(), 700);
    this._update();
    if (opts.focus) { const el = this._sr.querySelector(`input[data-name="${opts.focus()}"]`); if (el) { el.focus(); el.select(); } }
  }
  _undoLast() {
    if (!this._undo.length || this._canSave()) return;
    this._L = this._undo.pop(); this._afterChange();
  }
  _whyText(why) {
    return why === 'admin' ? 'Only an admin can change the knob'
      : this._missing ? 'Not saved: add the Orbit Remote integration (Settings → Devices & services)' : 'Not saved: waiting for the Orbit Remote integration';
  }
  _ws(type, data) { return this._hass.callWS(Object.assign({ type: 'orbit_remote/' + type }, this._data ? { entry_id: this._data.entry_id } : {}, data || {})); }
  async _save() {
    const layout = { f: this._L.f, o: this._L.o || '' };
    try {
      const r = await this._ws('set_layout', { layout });
      this._seen = JSON.stringify(layout);
      this._status(r && r.sent ? 'Saved and sent to the knob' : 'Saved · the knob gets it when it next wakes');
    } catch (e) {
      this._status('Not saved: Home Assistant refused (' + (e && e.message || e) + ')', true);
    }
    this._saveT = null;
  }
  _status(t, warn) { const el = this._sr.getElementById('status'); el.textContent = t; el.classList.toggle('warn', !!warn); }

  /* ---------- the knob itself: its entities in Home Assistant, whether it is awake ---------- */
  _knobInfo() {
    const h = this._hass, c = this._cfg || {}, ents = h.entities || {}, D = this._data || {}, kn = D.node || c.knob || 'orbit_remote';
    const dev = D.device_id || null;
    const all = Object.keys(h.states).filter(e => dev ? ents[e] && ents[e].device_id === dev : e.split('.')[1].startsWith(kn + '_'));
    const bat = c.battery || all.find(e => e.startsWith('sensor.') && /_battery$/.test(e)) || `sensor.${kn}_battery`;
    const awakeE = all.find(e => e.startsWith('binary_sensor.') && /_awake$/.test(e));
    const nums = [];
    for (const spec of KNOB_NUMBERS) { const e = all.find(x => x.startsWith('number.') && spec.re.test(x)); if (e) nums.push({ e, spec }); }
    const bs = h.states[bat], up = s => s && s.state !== 'unavailable' && s.state !== 'unknown';
    const svc = n => !h.services || !!(h.services.esphome && h.services.esphome[`${kn}_${n}`]);
    return {
      found: !!bs || all.length > 0, all, nums, battery: bs ? bat : null,
      awake: awakeE ? h.states[awakeE].state === 'on' : up(bs),
      node: kn, stay: this._data ? !!D.stay_awake : null,
      canTry: svc('try_vibration'), canClear: !!this._data, pending: D.pending_clear || [],
      fw: D.firmware || null, fwLatest: D.firmware_latest || null,
    };
  }
  _renderStatus(k) {
    const h = this._hass, el = this._sr.getElementById('knobst'), b = k.battery && num(h.states[k.battery].state);
    const batt = isFinite(b) ? ` · ${Math.round(b)} %` : '';
    el.innerHTML = !k.found ? '<span class="dot"></span>Knob not found' :
      k.awake ? `<span class="dot on"></span>Awake${batt}` : `<span class="dot"></span>Asleep${batt} · turn it to wake it`;
    el.title = k.found ? '' : `No entities of the knob "${k.node}" in Home Assistant`;
    if (this._missing) { el.innerHTML = '<span class="dot"></span>Orbit Remote integration not set up'; el.title = this._why || ''; }
    const sn = this._sr.getElementById('sendnow');
    sn.disabled = !k.awake || !this._data;
    sn.title = k.awake ? 'Send the layout to the knob now' : 'The knob fetches the layout itself when it wakes';
  }
  _sendNow() {
    this._ws('send').then(r => this._status(r && r.sent ? 'Sent to the knob' : 'The knob did not answer: is it awake?', !(r && r.sent)))
      .catch(e => this._status('Not sent (' + (e && e.message || e) + ')', true));
  }
  _knobCall(service, data) {
    return this._hass.callService('esphome', `${this._knobInfo().node}_${service}`, data).catch(e => this._status('The knob did not take it (' + (e && e.message || e) + ')', true));
  }

  /* ---------- settings: the outside sensor (in the layout) and the knob's own numbers ---------- */
  _renderSettings(k) {
    const h = this._hass, sr = this._sr, el = sr.getElementById('settings');
    const temps = Object.keys(h.states).filter(e => e.startsWith('sensor.') && h.states[e].attributes.device_class === 'temperature')
      .map(e => ({ e, n: h.states[e].attributes.friendly_name || e, v: h.states[e].state, u: h.states[e].attributes.unit_of_measurement || '' }))
      .sort((a, b) => a.n.localeCompare(b.n));
    const cur = this._L.o || '', fromCfg = !cur && (this._cfg || {}).outside;
    let o = `<div class="panel"><div class="bar"><h2>Home screen</h2></div><div class="set"><label for="outside">Temperature outside</label>
      <select id="outside"><option value="">None</option>${temps.map(t => `<option value="${esc(t.e)}"${t.e === cur ? ' selected' : ''}>${esc(t.n)} · ${esc(t.v)} ${esc(t.u)}</option>`).join('')}
      ${cur && !temps.some(t => t.e === cur) ? `<option value="${esc(cur)}" selected>${esc(cur)} (not found)</option>` : ''}</select><span></span>
      <div class="hint">Shown under the clock${fromCfg ? '. Without a choice here the rooms script’s “outside” is used' : ''}</div></div></div>`;
    o += `<div class="panel${k.awake ? '' : ' off'}"><div class="bar"><h2>The knob</h2><span class="grow"></span><span class="status">${!k.found ? 'Knob not found' : k.awake ? 'Changes take effect at once' : 'Asleep: turn the knob to wake it, then change these'}</span></div>`;
    let g = '';
    for (const { e, spec } of k.nums) {
      const st = h.states[e], a = st.attributes, v = num(st.state);
      if (spec.g !== g) { g = spec.g; o += `<div class="grp">${esc(g)}</div>`; }
      if (spec.fx) {
        o += `<div class="set"><label>${esc(spec.n)}</label><select data-fx="${esc(e)}"${k.awake ? '' : ' disabled'}>` +
          Array.from({ length: 123 }, (_, i) => `<option value="${i + 1}"${i + 1 === v ? ' selected' : ''}>${i + 1} · ${esc(fxName(i + 1))}</option>`).join('') +
          `</select>${k.canTry ? `<button data-try="${esc(e)}" title="Feel it on the knob"${k.awake ? '' : ' disabled'}>Try</button>` : '<span></span>'}</div>`;
      } else {
        o += `<div class="set"><label>${esc(spec.n)}</label><input type="range" data-num="${esc(e)}" min="${a.min}" max="${a.max}" step="${a.step}" value="${isFinite(v) ? v : a.min}"${k.awake ? '' : ' disabled'}>` +
          `<output>${isFinite(v) ? esc(spec.f(v)) : '–'}</output>${spec.hint ? `<div class="hint">${esc(spec.hint)}</div>` : ''}</div>`;
      }
      if (spec.g === 'Screen' && /sleep_after/.test(e) && k.stay != null)
        o += `<div class="set live"><label>Never sleep</label><input type="checkbox" data-stay${k.stay ? ' checked' : ''}><span></span><div class="hint">For updates: while on, the knob only dims.${k.awake ? '' : ' The knob takes it when it next wakes.'}</div></div>`;
    }
    if (k.found && k.fwLatest) {
      const v = x => String(x).split('.').map(n => parseInt(n, 10) || 0), a = v(k.fw || '0'), b = v(k.fwLatest);
      const old = !k.fw || a[0] < b[0] || (a[0] === b[0] && (a[1] < b[1] || (a[1] === b[1] && a[2] < b[2])));
      o += `<div class="set"><label>Firmware</label><span>${k.fw ? esc(k.fw) : 'from before 2.1.0'}${old ? '' : ', up to date'}</span></div>`;
      if (old) o += `<div class="note">${esc(k.fwLatest)} is out: turn on Never sleep, then install the knob again in ESPHome Builder.</div>`;
    }
    if (k.found && !k.nums.length) o += '<div class="note">This knob has none of the settings yet: flash it with the current firmware.</div>';
    o += '</div>';
    el.innerHTML = o;
    sr.getElementById('outside').onchange = e => { const v = e.target.value; e.target.blur(); this._change(L => { L.o = v; }); };
    const fmt = e => (k.nums.find(x => x.e === e) || {}).spec;
    el.querySelectorAll('[data-num]').forEach(r => {
      r.oninput = () => { r.nextElementSibling.textContent = fmt(r.dataset.num).f(+r.value); };
      r.onchange = () => { this._hass.callService('number', 'set_value', { entity_id: r.dataset.num, value: +r.value }); r.blur(); };
    });
    el.querySelectorAll('[data-fx]').forEach(s2 => s2.onchange = () => {
      this._hass.callService('number', 'set_value', { entity_id: s2.dataset.fx, value: +s2.value });
      if (k.canTry) this._knobCall('try_vibration', { effect: +s2.value });
      s2.blur();
    });
    el.querySelectorAll('[data-try]').forEach(b => b.onclick = () => {
      const s2 = el.querySelector(`[data-fx="${b.dataset.try}"]`); this._knobCall('try_vibration', { effect: +s2.value });
    });
    el.querySelectorAll('[data-stay]').forEach(c => c.onchange = () => this._ws('set_stay_awake', { on: c.checked })
      .then(r => this._status(c.checked ? (r && r.sent ? 'The knob stays awake' : 'The knob stays awake once it next wakes') : 'The knob sleeps again'))
      .catch(e => { c.checked = !c.checked; this._status('Not changed (' + (e && e.message || e) + ')', true); }));
  }

  /* ---------- scenes saved on the knob: look, and clear a slot ---------- */
  _renderScenes(k) {
    const h = this._hass, el = this._sr.getElementById('scenes');
    if (!this._data) { el.innerHTML = `<div class="panel"><div class="note">${this._missing ? 'Add the Orbit Remote integration to see the knob’s scenes here.' : 'Waiting for the Orbit Remote integration…'}</div></div>`; return; }
    const all = this._data.scenes || {};
    const hashes = new Set(Object.keys(all).filter(x => all[x]).map(x => x.slice(2, 10)));
    const rows = [], seen = new Set();
    const addRow = (e, name, where, go) => {
      if (seen.has(e)) return; const hh = fnv1a(e).toString(16).padStart(8, '0'); if (!hashes.has(hh)) return;
      seen.add(e); rows.push({ e, name, where, go, hh, sc: scenesOf(all, e) });
    };
    this._L.f.forEach((f, fi) => f.r.forEach((r, ri) => r.i.forEach((t, ti) => addRow(t.e, t.n, `${r.n} · ${f.n}`, [fi, ri, ti]))));
    Object.keys(h.states).filter(e => /^(light|cover)\./.test(e)).forEach(e => addRow(e, h.states[e].attributes.friendly_name || e, 'not on the knob', null));
    const day = t => t ? new Date(t * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: new Date(t * 1000).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }) : '';
    let o = `<div class="panel"><div class="bar"><h2>Scenes on the knob</h2><span class="grow"></span><span class="status">${k.pending.length ? `${k.pending.length} cleared here, cleared on the knob when it next wakes` : ''}</span></div>`;
    if (!rows.length) o += '<div class="note">No scenes saved yet. On the knob: open a light or blind, swipe to Scenes, pick a slot and tap Save.</div>';
    for (const r of rows) {
      o += `<div class="sc"><div class="who" ${r.go ? `data-go="${r.go.join(':')}"` : ''} title="${esc(r.e)}"><b>${esc(r.name)}</b><span>${esc(r.where)}</span></div>`;
      r.sc.forEach((sc, i) => {
        if (!sc) { o += `<div class="slot empty">${i + 1} · empty</div>`; return; }
        o += `<div class="slot" title="${esc(sc.lights.map(l => l.entity + (l.on ? '' : ' off')).join('\n'))}"><div class="strip">${sc.lights.map(l => `<i style="background:${hex(sceneCol(l))}"></i>`).join('')}</div>` +
          `<div class="when"><span>${i + 1} · ${esc(day(sc.saved))}</span>${k.canClear ? `<button class="x" data-clear="sc${r.hh}${i}" title="Clear this scene">×</button>` : ''}</div></div>`;
      });
      o += '</div>';
    }
    el.innerHTML = o + '</div>';
    el.querySelectorAll('[data-go]').forEach(w => w.onclick = () => { const [fi, ri, ti] = w.dataset.go.split(':').map(Number); this._goTo(fi, ri, ti, 'scene'); });
    el.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => {
      if (!confirm('Clear this scene on the knob?')) return;
      this._ws('clear_scene', { key: b.dataset.clear })
        .then(r => this._status(r && r.sent ? 'Scene cleared' : 'Scene cleared here; the knob clears it when it next wakes'))
        .catch(e => this._status('Not cleared (' + (e && e.message || e) + ')', true));
    });
  }

  /* ---------- the outline ---------- */
  _render() {
    const sr = this._sr, L = this._L, h = this._hass; if (!sr || !L) return;
    sr.getElementById('src').textContent = this._source === 'layout' ? 'Changes here go straight to the knob'
      : 'Showing every light, blind, speaker and thermostat with a room: your first change saves it as the knob’s layout';
    sr.getElementById('undo').disabled = !this._undo.length;
    const why = this._canSave();
    if (why && !this._saveT && (why === 'admin' || this._missing)) this._status(this._whyText(why).replace('Not saved: ', ''), true);
    const ic = (name, col) => `<svg viewBox="0 0 24 24"><path d="${ICON[name]}" fill="${hex(col)}"/></svg>`;
    const cut = (s, f, w, where) => { const t = fit(s, f, w); return t === s ? '' : `<span class="cut" title="Cut on the knob ${where}">shown as “${esc(t)}”</span>`; };
    let o = '';
    L.f.forEach((f, fi) => {
      o += `<div class="row fl" draggable="true" data-drag="f:${fi}" data-drop="f:${fi}"><span class="grip" title="Drag to move">⠿</span><i style="background:${hex(FLOOR_HUES[fi % FLOOR_HUES.length])}"></i>` +
        `<input class="nm" data-name="f:${fi}" value="${esc(f.n)}" aria-label="Floor name"><button data-act="addroom" data-f="${fi}">+ Room</button><button class="x" data-act="delfloor" data-f="${fi}" title="Remove this floor (its things go back to the list below)">×</button></div>`;
      f.r.forEach((r, ri) => {
        o += `<div class="row rm" draggable="true" data-drag="r:${fi}:${ri}" data-drop="r:${fi}:${ri}" data-go="${fi}:${ri}"><span class="grip" title="Drag to move">⠿</span>` +
          `<input class="nm" data-name="r:${fi}:${ri}" value="${esc(r.n)}" aria-label="Room name">${cut(r.n, 'small', 70, 'on the floors ring')}<button class="x" data-act="delroom" data-f="${fi}" data-r="${ri}" title="Remove this room (its things go back to the list below)">×</button></div>`;
        if (!r.i.length) o += `<div class="row empty" data-drop="r:${fi}:${ri}">Drag things here, or add them below</div>`;
        r.i.forEach((t, ti) => {
          const k = DOMAIN_KIND[t.e.split('.')[0]], st = h.states[t.e], mem = k === 'l' && st && Array.isArray(st.attributes.entity_id) ? st.attributes.entity_id.filter(x => x.startsWith('light.')) : [];
          o += `<div class="row th" draggable="true" data-drag="t:${fi}:${ri}:${ti}" data-drop="t:${fi}:${ri}:${ti}" data-go="${fi}:${ri}:${ti}" title="${esc(t.e)}${st ? '' : ' · not in Home Assistant'}"><span class="grip" title="Drag to move">⠿</span>` +
            ic(mem.length ? 'group' : KIND_ICON[k] || 'light', st ? KIND_COLOUR[k] : C.OFF) +
            `<input class="nm" data-name="t:${fi}:${ri}:${ti}" value="${esc(t.n)}" aria-label="Name on the knob">${cut(t.n, 'name', 150, 'when selected')}` +
            `<button class="x" data-act="delthing" data-f="${fi}" data-r="${ri}" data-t="${ti}" title="Take it off the knob">×</button></div>`;
          mem.forEach(m => { const ms = h.states[m]; o += `<div class="mem">${ic('light', 0x6C7886)}${esc(ms ? ms.attributes.friendly_name || m : m)}</div>`; });
        });
      });
    });
    if (!L.f.length) o += '<div class="note">Nothing on the knob yet. Add a floor, then things from the list below.</div>';
    const out = sr.getElementById('outline'); out.innerHTML = o;
    out.querySelectorAll('input.nm').forEach(inp => {
      inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); if (e.key === 'Escape') { inp.value = inp.defaultValue; inp.blur(); } e.stopPropagation(); };
      inp.onchange = () => this._rename(inp.dataset.name, inp.value);
      // typing and selecting text in a name: the row stops being draggable meanwhile
      const row = inp.closest('[draggable]');
      inp.onfocus = () => { if (row) row.draggable = false; };
      inp.onblur = () => { if (row) row.draggable = true; };
    });
    out.querySelectorAll('[data-act]').forEach(b => b.onclick = e => { e.stopPropagation(); this._act(b.dataset); });
    out.querySelectorAll('[data-go]').forEach(el => el.onclick = e => {
      if (e.target.closest('input,button')) return;
      const [fi, ri, ti] = el.dataset.go.split(':').map(Number); this._goTo(fi, ri, ti);
    });
    this._renderAvail();
    this._mark();
  }
  _rename(key, v) {
    v = String(v || '').trim().slice(0, 40); const [t, a, b, c] = key.split(':'); const L = this._L;
    const obj = t === 'f' ? L.f[+a] : t === 'r' ? L.f[+a].r[+b] : L.f[+a].r[+b].i[+c];
    if (!obj) return;
    if (!v) { this._render(); return; }                       // an empty name is not saved
    if (v === obj.n) return;
    this._change(() => { obj.n = v; });
  }
  _act(d) {
    const f = +d.f, r = +d.r, t = +d.t;
    if (d.act === 'addroom') this._change(L => { L.f[f].r.push({ n: 'New room', i: [] }); }, { focus: () => `r:${f}:${this._L.f[f].r.length - 1}` });
    if (d.act === 'delfloor') this._change(L => { L.f.splice(f, 1); });
    if (d.act === 'delroom') this._change(L => { L.f[f].r.splice(r, 1); });
    if (d.act === 'delthing') this._change(L => { L.f[f].r[r].i.splice(t, 1); });
  }
  // the knob goes where the outline was clicked
  _goTo(fi, ri, ti, page) {
    const M = this._model, mi = M.rooms.findIndex(x => x.src[0] === fi && x.src[1] === ri);
    if (mi < 0) return;
    this._knob.goTo(mi, ti == null ? null : M.rooms[mi].items.find(x => x.src === ti) || null, page);
    this._sr.getElementById('knob').focus();
  }
  // the outline shows where the knob is
  _mark() {
    const sr = this._sr; if (!sr || !this._model) return;
    sr.querySelectorAll('#outline .here').forEach(el => el.classList.remove('here'));
    const w = this._knob.where(); if (!w.room) return;
    const [fi, ri] = w.room.src;
    const rm = sr.querySelector(`.rm[data-go="${fi}:${ri}"]`); if (rm) rm.classList.add('here');
    if (w.item) { const el = sr.querySelector(`.th[data-go="${fi}:${ri}:${w.item.src}"]`); if (el) { el.classList.add('here'); el.scrollIntoView({ block: 'nearest' }); } }
  }

  /* ---------- things not on the knob yet, by their Home Assistant room ---------- */
  _renderAvail() {
    const sr = this._sr, h = this._hass, L = this._L; if (!sr || !L) return;
    const on = new Set(L.f.flatMap(f => f.r.flatMap(r => r.i.map(t => t.e))));
    const q = sr.getElementById('search').value.trim().toLowerCase();
    const ents = h.entities || {}, devs = h.devices || {}, areas = h.areas || {};
    const areaOf = e => { const r = ents[e]; return (r && (r.area_id || (r.device_id && devs[r.device_id] && devs[r.device_id].area_id))) || ''; };
    const groups = {};
    for (const e of Object.keys(h.states)) {
      const k = DOMAIN_KIND[e.split('.')[0]]; if (!k || on.has(e)) continue;
      const r = ents[e]; if (r && r.entity_category) continue;
      const name = h.states[e].attributes.friendly_name || e;
      if (q && !(name.toLowerCase().includes(q) || e.includes(q))) continue;
      const a = areaOf(e); (groups[a] = groups[a] || []).push({ e, k, name });
    }
    const ic = (name, col) => `<svg viewBox="0 0 24 24"><path d="${ICON[name]}" fill="${hex(col)}"/></svg>`;
    const order = Object.keys(groups).sort((a, b) => (a ? 0 : 1) - (b ? 0 : 1) || String(areas[a] ? areas[a].name : a).localeCompare(areas[b] ? areas[b].name : b));
    let o = '';
    for (const a of order) {
      o += `<div class="ag">${esc(a && areas[a] ? areas[a].name : 'No room in Home Assistant')}</div>`;
      for (const x of groups[a].sort((p, q2) => p.k.localeCompare(q2.k) || p.name.localeCompare(q2.name))) {
        const caps = capsOf(h, x.e);
        o += `<div class="row av" draggable="true" data-drag="a:${esc(x.e)}" title="${esc(x.e)}">${ic(caps[0] && caps[0].startsWith('group') ? 'group' : KIND_ICON[x.k], KIND_COLOUR[x.k])}` +
          `<span class="nm2">${esc(x.name)}</span><span class="caps">${esc(caps.join(' · '))}</span><button class="add" data-add="${esc(x.e)}" title="Put it on the knob, in its room">+</button></div>`;
      }
    }
    if (!o) o = `<div class="note">${q ? 'Nothing matches.' : 'Every light, blind, speaker and thermostat is on the knob.'}</div>`;
    const el = sr.getElementById('avail'); el.innerHTML = o;
    el.querySelectorAll('[data-add]').forEach(b => b.onclick = () => this._add(b.dataset.add));
  }
  // its name on the knob: without its room's name in front, like the rooms script does
  _nameFor(e, roomName) {
    const h = this._hass, ents = h.entities || {}, devs = h.devices || {}, areas = h.areas || {}, r = ents[e];
    const a = r && (r.area_id || (r.device_id && devs[r.device_id] && devs[r.device_id].area_id));
    let n = h.states[e] ? h.states[e].attributes.friendly_name || e : e;
    if (a && areas[a]) n = stripRoom(n, areas[a].name);
    return stripRoom(n, roomName);
  }
  // + : into the room of the knob that stands for its Home Assistant room, made if there is none yet
  _add(e) {
    const h = this._hass, ents = h.entities || {}, devs = h.devices || {}, areas = h.areas || {}, floors = h.floors || {}, r = ents[e];
    const a = r && (r.area_id || (r.device_id && devs[r.device_id] && devs[r.device_id].area_id)), area = a && areas[a];
    this._change(L => {
      let fi = -1, ri = -1;
      L.f.forEach((f, i) => f.r.forEach((rm, j) => { if (ri < 0 && ((a && rm.a === a) || (area && rm.n === area.name))) { fi = i; ri = j; } }));
      if (ri < 0) {
        const fname = area && area.floor_id && floors[area.floor_id] ? floors[area.floor_id].name : (L.f.length ? null : 'Home');
        fi = fname ? L.f.findIndex(f => f.n === fname) : L.f.length - 1;
        if (fi < 0) { L.f.push({ n: fname, r: [] }); fi = L.f.length - 1; }
        L.f[fi].r.push(Object.assign({ n: area ? area.name : 'New room', i: [] }, a ? { a } : {}));
        ri = L.f[fi].r.length - 1;
      }
      L.f[fi].r[ri].i.push({ e, n: this._nameFor(e, L.f[fi].r[ri].n) });
    });
  }

  /* ---------- dragging: things, rooms and floors into their places; things from the list onto the knob ---------- */
  _wireDrag() {
    const sr = this._sr;
    let drag = null;
    const clear = () => sr.querySelectorAll('.drop-before,.drop-after,.drop-into').forEach(el => el.classList.remove('drop-before', 'drop-after', 'drop-into'));
    // where a drop would go: before or after the row under the pointer, or into a room or floor
    const target = e => {
      const el = e.target.closest && e.target.closest('[data-drop]'); if (!el || !drag) return null;
      const d = el.dataset.drop.split(':'), kind = d[0], b = el.getBoundingClientRect(), after = e.clientY > b.top + b.height / 2;
      const isThing = drag.t === 't' || drag.t === 'a';
      if (isThing && kind === 't') return { el, cls: after ? 'drop-after' : 'drop-before', f: +d[1], r: +d[2], at: +d[3] + (after ? 1 : 0) };
      if (isThing && kind === 'r') return { el, cls: 'drop-into', f: +d[1], r: +d[2], at: null };
      if (drag.t === 'r' && kind === 'r') return { el, cls: after ? 'drop-after' : 'drop-before', f: +d[1], at: +d[2] + (after ? 1 : 0) };
      if (drag.t === 'r' && kind === 'f') return { el, cls: 'drop-into', f: +d[1], at: null };
      if (drag.t === 'f' && kind === 'f') return { el, cls: after ? 'drop-after' : 'drop-before', at: +d[1] + (after ? 1 : 0) };
      return null;
    };
    sr.addEventListener('dragstart', e => {
      const el = e.target.closest && e.target.closest('[data-drag]'); if (!el) return;
      const d = el.dataset.drag; const i = d.indexOf(':');
      drag = { t: d.slice(0, i), p: d.slice(i + 1) };
      e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', d);
    });
    sr.addEventListener('dragend', () => { drag = null; clear(); });
    sr.addEventListener('dragover', e => {
      const t = target(e); clear(); if (!t) return;
      e.preventDefault(); t.el.classList.add(t.cls);
    });
    sr.addEventListener('drop', e => {
      const t = target(e); clear(); if (!t) return;
      e.preventDefault();
      const dr = drag; drag = null;
      this._move(dr, t);
    });
  }
  _move(dr, t) {
    const p = dr.p.split(':');
    this._change(L => {
      if (dr.t === 't' || dr.t === 'a') {
        let item, sf = -1, sr2 = -1, si = -1;
        if (dr.t === 't') { [sf, sr2, si] = p.map(Number); item = L.f[sf].r[sr2].i[si]; }
        const room = L.f[t.f].r[t.r];
        if (!item) item = { e: dr.p, n: this._nameFor(dr.p, room.n) };
        let at = t.at == null ? room.i.length : t.at;
        if (dr.t === 't') { L.f[sf].r[sr2].i.splice(si, 1); if (sf === t.f && sr2 === t.r && si < at) at--; }
        room.i.splice(at, 0, item);
      } else if (dr.t === 'r') {
        const [sf, si] = p.map(Number), room = L.f[sf].r[si];
        let at = t.at == null ? L.f[t.f].r.length : t.at;
        L.f[sf].r.splice(si, 1); if (sf === t.f && si < at) at--;
        L.f[t.f].r.splice(at, 0, room);
      } else if (dr.t === 'f') {
        const si = +p[0], fl = L.f[si]; let at = t.at;
        L.f.splice(si, 1); if (si < at) at--;
        L.f.splice(at, 0, fl);
      }
    });
  }
}
if (!customElements.get('orbit-remote-panel')) customElements.define('orbit-remote-panel', OrbitRemotePanel);
console.info(`%c ORBIT-REMOTE %c ${ORBIT_VERSION} `, 'color:#0a0f16;background:#ffb638;font-weight:700', 'color:#ffb638;background:#0a0f16');
