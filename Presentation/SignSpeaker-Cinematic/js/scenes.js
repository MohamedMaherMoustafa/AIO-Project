// SignSpeaker presentation: Unified Red + Blue + White 3D Architectural Web Experience.
// Strict Palette: Crisp White (#F8FAFD), Royal Blue (#0D2454 / #1B5FD9), Vibrant Red (#D91E36).
const W = 1920, H = 1080, FPS = 30, cv = document.getElementById('c'), g = cv.getContext('2d', { alpha: false });

// ---- Strict Red + Blue + White Cohesive Brand Palette ----
const BG = '#F8FAFD';       // Crisp Studio White canvas
const DARK = '#0D2454';     // Deep Royal Blue architectural showcase panel (replaces black!)
const DARK2 = '#16449E';    // Luminous Royal Blue panel gradient highlight
const INK = '#0D1F42';      // Deep Royal Navy typography (high-contrast on white)
const MUTE = '#526585';     // Clean Cool Blue-Gray secondary text
const RED = '#D91E36';      // Vibrant STA Red
const BLUE = '#1B5FD9';     // Electric AIO Blue
const SKY = '#6BA4FF';      // Light Highlight Blue on Royal Blue panels
const LINE = '#D8E3F2';     // Crisp Blueprint Blue hairline
const SAN = '"Instrument Sans"';

// Helper for cohesive Royal Blue 3D architectural panel fill (used on Slides 1, 4, 5)
function fillBluePanel(x, y, w, h, rad = [26, 0, 0, 26]) {
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, DARK);
  gr.addColorStop(.55, '#113375');
  gr.addColorStop(1, DARK2);
  g.fillStyle = gr;
  rr(x, y, w, h, rad); g.fill();
  // Subtle red/blue studio rim highlight
  const rg = g.createRadialGradient(x + 60, y + h * .48, 30, x + 60, y + h * .48, 460);
  rg.addColorStop(0, 'rgba(217,30,54,.18)');
  rg.addColorStop(.55, 'rgba(107,164,255,.10)');
  rg.addColorStop(1, 'rgba(13,36,84,0)');
  g.fillStyle = rg;
  rr(x, y, w, h, rad); g.fill();
}

// ---------------------------------------------------------------- time helpers
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sg = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const io = x => x * x * x * (x * (6 * x - 15) + 10), out = x => 1 - (1 - x) ** 4;
const IO = (t, a, b) => io(sg(t, a, b)), OUT = (t, a, b) => out(sg(t, a, b)), BOX = (t, a, b, c, d) => Math.min(sg(t, a, b), 1 - sg(t, c, d));

// ---------------------------------------------------------------- media
const IM = {}, SEQ = {}, VID = {}, AUD = {}, im = u => IM[u] || null;
let lack = 0, now = 0;

class Seq {
  constructor(m, buf, cap) { Object.assign(this, m); this.buf = buf; this.n = m.box.length; this.cap = cap; this.map = new Map(); this.busy = new Set(); this.last = {}; this.dir = {}; this.used = 0; }
  clear() { for (const b of this.map.values()) b.close(); this.map.clear(); this.last = {}; this.dir = {}; }
  async dec(f) { if (this.map.has(f) || this.busy.has(f)) return; this.busy.add(f); try { const b = await createImageBitmap(new Blob([this.buf.subarray(this.off[f], this.off[f + 1])], { type: 'image/webp' })); this.map.set(f, b); while (this.map.size > this.cap) { const k = this.map.keys().next().value; this.map.get(k).close(); this.map.delete(k); } } finally { this.busy.delete(f); } }
  ahead(f, d = 1, n = 9, loop = false) { this.used = now; for (let i = 0; i < n && this.busy.size < 6; i++) { let k = f + i * d; if (loop) k = ((k % this.n) + this.n) % this.n; if (k >= 0 && k < this.n) this.dec(k); } }
  get(f, ch = 0, loop = false) {
    f = Math.round(f); f = loop ? ((f % this.n) + this.n) % this.n : cl(f, 0, this.n - 1); const l = this.last[ch]; if (l !== undefined && f !== l) this.dir[ch] = Math.sign(f - l) * (loop && Math.abs(f - l) > this.n / 2 ? -1 : 1); this.last[ch] = f; this.ahead(f, this.dir[ch] || 1, 9, loop);
    let k = f; if (!this.map.has(f)) { let best = 1e9; k = -1; for (const q of this.map.keys()) { const d = Math.abs(q - f); if (d < best) { best = d; k = q; } } if (best > 3) lack++; if (k < 0 || best > 40) return null; }
    const b = this.map.get(k); this.map.delete(k); this.map.set(k, b); return { b, box: this.box[k], w: this.w, h: this.h };
  }
}
const seq = (n, f, ch, loop) => SEQ[n]?.get(f, ch, loop) || null, count = n => SEQ[n]?.n || 1;
function vid(n) { const v = VID[n]; if (!v) return null; v.used = now; if (v.paused && !v.ended && !v.wait) { v.wait = true; v.play().catch(() => {}).finally(() => { v.wait = false; }); } if (v.readyState < 2) { lack++; return null; } return v; }
const ICON = ['flex', 'mpu', 'esp', 'batt', 'lcd', 'spk', 'esp2', 'batt2'];

function play(x, fb, fa) { const D = 30, a = (fb - D) / FPS; if (x <= a) return Math.max(0, x * FPS); const w = x - a; if (w < 2) return fb - D + 30 * w - 7.5 * w * w; const P = Math.max(3, (fb - fa) / FPS * 1.5); return fb - (fb - fa) * (.5 - .5 * Math.cos(Math.PI * (w - 2) / P)); }

// ---------------------------------------------------------------- drawing helpers
function al(a, fn) { if (a <= .002) return; g.save(); g.globalAlpha *= a; fn(); g.restore(); }
function cover(i, x, y, w, h, fx = .5, fy = .5, z = 1) { if (!i) return; const s = Math.max(w / i.width, h / i.height) * z, sw = w / s, sh = h / s; g.drawImage(i, (i.width - sw) * fx, (i.height - sh) * fy, sw, sh, x, y, w, h); }
function full(i, cx = W / 2, cy = H / 2, s = 1) { if (i) g.drawImage(i.b, cx - i.w * s / 2 + i.box[0] * s, cy - i.h * s / 2 + i.box[1] * s, i.box[2] * s, i.box[3] * s); }
// Only the glove out of the pair on slide 4, at the full size it was rendered in
function half(i, cx, cy) { if (!i) return; const w = 960 - i.box[0]; g.drawImage(i.b, 0, 0, w, i.box[3], cx - 628 + i.box[0], cy - 477 + i.box[1], w, i.box[3]); }
function disc(x, y, r, fn) { g.save(); g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.clip(); fn(); g.restore(); }
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function card(x, y, w, h, r, fn, sh = 1) {
  g.save(); g.shadowColor = `rgba(20,24,29,${.16 * sh})`; g.shadowBlur = 48; g.shadowOffsetY = 20;
  g.fillStyle = '#FFFFFF'; rr(x, y, w, h, r); g.fill(); g.restore();
  g.save(); rr(x, y, w, h, r); g.clip(); fn(); g.restore();
}
function tx(s, x, y, o = {}) {
  const { size = 26, font = SAN, w = 500, c = INK, a = 'left', ls = 0 } = o;
  g.save(); g.translate(x, y); g.font = `${w} ${size}px ${font}`; g.letterSpacing = ls + 'px';
  g.textAlign = a; g.textBaseline = 'alphabetic'; g.fillStyle = c;
  if (o.fit) { const m = g.measureText(s).width, q = o.fit / m; g.scale(q, q); }
  g.fillText(s, a === 'center' ? ls / 2 : 0, 0); g.restore();
}
function lines(L, x, y, lh, t, t0, o = {}, t1 = 1e9, st = .12, d = .75) { t0 -= .3; L.forEach((s, i) => { const k = OUT(t, t0 + i * st, t0 + i * st + d), q = 1 - IO(t, t1, t1 + .5); al(k * q, () => tx(s, x, y + i * lh + (1 - k) * 14 - (1 - q) * 10, o)); }); }

// Bold modern futuristic typography matching reference video
const TI = { size: 68, font: SAN, w: 700, ls: -1.8, c: INK };
const H3 = { size: 30, font: SAN, w: 700, ls: -.4, c: INK };
const BD = { size: 24, font: SAN, w: 400, c: MUTE };

let grain, grainP;
function mkGrain() { grain = new OffscreenCanvas(512, 512); const q = grain.getContext('2d'), d = q.createImageData(512, 512); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); grainP = g.createPattern(grain, 'repeat'); }

// ---- Pure Crisp White Studio Background (exact match to reference video!) ----
function studio() {
  g.fillStyle = BG; g.fillRect(0, 0, W, H);
  const r = g.createRadialGradient(W * .35, H * .4, 60, W * .35, H * .4, 960);
  r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(235,240,248,.35)');
  g.fillStyle = r; g.fillRect(0, 0, W, H);
}

function shadow(x, y, w, h, a = .22) {
  g.save(); g.translate(x, y); g.scale(1, h / w);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, w);
  r.addColorStop(0, `rgba(15,20,28,${a})`); r.addColorStop(1, 'rgba(15,20,28,0)');
  g.fillStyle = r; g.fillRect(-w, -w, 2 * w, 2 * w); g.restore();
}

// One bar stays on top of the whole deck, as on a web page. Only the name of the slide changes.
function bar_(t) {
  al(sg(t, .3, 1), () => {
    g.fillStyle = 'rgba(248,250,253,.95)'; g.fillRect(0, 0, W, 80); g.fillStyle = '#E1E9F5'; g.fillRect(0, 80, W, 1.2);
    NAMES.forEach((n, k) => al(k < NS - 1 ? BOX(t, S(k) - .1, S(k) + .35, S(k + 1) - .35, S(k + 1) + .05) : sg(t, S(k) - .1, S(k) + .35), () => { tx(String(k + 1).padStart(2, '0'), 72, 49, { size: 16, w: 700, c: RED, ls: 1.5 }); tx(n.toUpperCase(), 110, 49, { size: 15, w: 700, c: MUTE, ls: 2.6 }); }));
    tx('SIGNSPEAKER', W / 2, 50, { size: 20, w: 700, a: 'center', c: INK, ls: 3 });
    tx('STA', W - 140, 49, { size: 16, w: 700, a: 'right', c: RED, ls: 2 }); tx('×', W - 124, 49, { size: 15, w: 500, a: 'center', c: MUTE }); tx('AIO', W - 72, 49, { size: 16, w: 700, a: 'right', c: BLUE, ls: 2 });
  });
}

// ---- Minimalist outlined tag chips, as in the reference ----
function techTag(label, x, y, a = 1) {
  g.save(); g.font = `600 14px ${SAN}`; g.letterSpacing = '1.8px'; const w = g.measureText(label).width + 28; g.restore();
  al(a, () => { g.fillStyle = '#FFFFFF'; rr(x, y, w, 36, 6); g.fill(); g.strokeStyle = '#CBD7E8'; g.lineWidth = 1.2; g.stroke(); tx(label, x + 14, y + 23, { size: 14, w: 600, c: MUTE, ls: 1.8 }); });
  return w + 12;
}
const EY = { size: 15, w: 700, ls: 3.4 };
const TILE = { mid: 0, wait: 1, pen: 2, wear: 3, hand: 4, list: 5, text: 6, sound: 7 };
const tile = (n, x, y, s) => { shadow(x, y + 150 * s, 150 * s, 22 * s, .2); full(seq('tiles', TILE[n], n), x, y, s); };
const dotted = (pts, col) => { g.save(); g.strokeStyle = col; g.lineWidth = 2.8; g.setLineDash([4, 10]); g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.stroke(); g.restore(); };
const curve = ([a, b, d], k) => { const v = 1 - k; return [v * v * a[0] + 2 * v * k * b[0] + k * k * d[0], v * v * a[1] + 2 * v * k * b[1] + k * k * d[1]]; };

// ================================================================ 11 SLIDES
const NS = 11, S = k => k * 40;
const NAMES = [
  'Introducing SignSpeaker', 'The problem', 'Project overview', 'Objectives', 'Hardware components', 'Circuit design', 'CAD design in SolidWorks',
  'System architecture', 'Software', 'Real testing', 'Closing'
];
const C1 = 12;                        // slide 7: when the Vision Box takes over from the glove
const XP = 5, B0 = 14;                // slide 5: seconds to the take-apart, and to the Vision Box

const LIVE = {
  intro: [-1, S(1) + .9],
  prob:  [S(1) - .5, S(2) + .9],
  over:  [S(2) - .3, S(3) + .9],
  obj:   [S(3) - .5, S(4) + .9],
  hwg:   [S(4) - .5, S(4) + B0 + .9],
  hxg:   [S(4) + XP, S(4) + B0 + .9],
  hwb:   [S(4) + B0 - .5, S(5) + .9],
  hxb:   [S(4) + B0 + XP, S(5) + .9],
  wire:  [S(5) - .5, S(6) + .9],
  cad:   [S(6) - .5, S(6) + C1 + .9],
  cadb:  [S(6) + C1 - .5, S(7) + .9],
  how:   [S(7) - .5, S(8) + .9],
  soft:  [S(8) - .5, S(9) + .9],
  end:   [S(10) - .5, S(11) + 1]
};
const C = {}; const W_ = n => (C[n] ?? LIVE[n][0]) - LIVE[n][0];
const spin = { n: null, a: 0, v: 0, on: 0, drag: false, idle: 0, back: null, auto: null };
const off = {}; function carry(key, waitingF, go, f1, fb, fa) { if (go === null) { off[key] = waitingF - f1; return waitingF; } return play(f1 / FPS + go, fb, fa) + (off[key] || 0) * (1 - io(sg(go, 0, 1.3))); }

// One movement for the whole deck: every slide, and every step inside a slide, scrolls up into the next one.
function page(k, t, fn, stay) {
  if (t < S(k) - .5 || t > S(k + 1) + .9) return;
  const dn = k ? 1 - IO(t, S(k) - .35, S(k) + .75) : 0;
  const ex = k < NS - 1 && !stay ? IO(t, S(k + 1) - .35, S(k + 1) + .75) : 0;
  g.save(); g.translate(0, (dn - ex) * H); studio(); fn(t - S(k), dn, ex); g.restore();
}
const panel = (a, b, fn) => { if (a <= 0 || b >= 1) return; g.save(); g.translate(0, (1 - a) * H - b * H); fn(); g.restore(); };

let AN = {};
function anchor(sc, f, n, [ox, oy, s], dx = 0) { const A = AN[sc]; if (!A) return null; const a = A[cl(Math.round(f), 0, count(sc) - 1)]?.[n]; return a ? [ox + dx + (a[0] - .5) * W * s, oy + (a[1] - .5) * H * s] : null; }

// ================================================================ SLIDE 1: INTRODUCING SIGNSPEAKER
// White page, blue panel, and the glove floating exactly on the line between them.
function s1(t) {
  page(0, t, u => {
    {
      fillBluePanel(960, 92, W - 932, H - 184);
      g.save(); g.translate(W - 54, 940); g.rotate(-Math.PI / 2); tx('SIGNSPEAKER', 0, 0, { size: 30, w: 700, c: 'rgba(255,255,255,.12)', ls: 9 }); g.restore();
    }

    tx('STA × AIO PROJECT', 116, 340, { ...EY, c: BLUE });
    [['SIGN', 110, INK], ['SPEAKER', 110, RED], ['GLOVE', 214, BLUE]].forEach(([q, X, c], i) => tx(q, X, 464 + i * 102, { size: 112, w: 700, c, ls: -3 }));
    ['A glove that turns hand signs', 'into text and speech.'].forEach((q, i) => tx(q, 116, 742 + i * 36, { ...BD, size: 25 }));
    let X = 116; ['WEARABLE', 'WIRELESS', 'REAL TIME'].forEach((s, i) => { X += techTag(s, X, 912, OUT(u, 1.1 + i * .1, 1.7 + i * .1)); });

    const k = OUT(u, .15, 1.6), cx = 985, cy = 540 + (1 - k) * 50;
    al(k, () => { shadow(cx, cy + 392, 230, 26, .40); half(seq('duo', W_('intro') * FPS, 'intro', true), cx, cy); });
  });
}

// ================================================================ SLIDE 2: THE PROBLEM
const PR = [
  ['mid',  'No shared language',     ['Most hearing people', 'do not know the signs'],    390],
  ['wait', 'No interpreter on hand', ['In everyday moments', 'there is no one in between'], 960],
  ['pen',  'Writing or typing',      ['It works, but it slows', 'every conversation down'], 1530]
];
function s2(t) {
  page(1, t, u => {
    lines(['THE CHALLENGE'], W / 2, 140, 0, u, .15, { ...EY, c: RED, a: 'center' });
    lines(['SIGNS GO UNHEARD'], W / 2, 212, 0, u, .3, { ...TI, a: 'center' });

    const vIn = OUT(u, -.35, .8), f = play(W_('prob') - .7, 168, 84), gone = io(sg(f, 0, 72)), cy = 392;
    al(vIn, () => {
      const X = 960, dx = mix(163, 264, gone); shadow(X - dx, cy + 186, 150, 14, .2); shadow(X + dx, cy + 186, 150, 14, .2);
      full(seq('talk', f), X, cy + (1 - vIn) * 30, .62);
    });
    al(OUT(gone, .7, 1), () => {
      g.save(); g.strokeStyle = '#B9C8DE'; g.lineWidth = 2.6; g.lineCap = 'round'; g.setLineDash([3, 11]); g.beginPath(); g.moveTo(856, cy); g.lineTo(934, cy); g.moveTo(988, cy); g.lineTo(1066, cy); g.stroke(); g.setLineDash([]);
      g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.moveTo(952, cy - 10); g.lineTo(972, cy + 10); g.moveTo(972, cy - 10); g.lineTo(952, cy + 10); g.stroke(); g.restore();
    });
    lines(['Someone who signs'], 512, cy - 6, 0, u, 1.5, { ...H3, c: BLUE, a: 'right' }); lines(['speaks with the hands'], 512, cy + 32, 0, u, 1.65, { ...BD, a: 'right' });
    lines(['Someone who does not'], 1408, cy - 6, 0, u, 1.7, { ...H3, c: RED }); lines(['sees the hands, misses the words'], 1408, cy + 32, 0, u, 1.85, BD);

    al(OUT(u, 1.5, 2.1), () => { g.strokeStyle = LINE; g.lineWidth = 1.2; g.beginPath(); g.moveTo(220, 620); g.lineTo(1700, 620); g.stroke(); });
    PR.forEach(([ic, h, b, X], i) => {
      const a = 1.6 + i * .2, k = OUT(u, a, a + .9), e = OUT(u, a + .15, a + 1);
      al(k, () => tile(ic, X, 728 + (1 - k) * 34, .40));
      al(e, () => { tx(h, X, 862 + (1 - e) * 12, { ...H3, a: 'center' }); b.forEach((s, j) => tx(s, X, 904 + j * 34 + (1 - e) * 12, { ...BD, a: 'center' })); });
    });
  });
}

// ================================================================ SLIDE 3: PROJECT OVERVIEW (six nested discs, one row for each)
const OV = [
  ['The problem',  'Signs are hard to follow without an interpreter', '#1553D6'],
  ['Smart Glove',  'Senses every finger and the movement of the hand', '#3069E6'],
  ['Recognition',  'The laptop compares each sign with the trained ones', '#5F90F0'],
  ['Speech',       'The laptop says the word out loud', '#9DBDF8'],
  ['Vision Box',   'Shows the same word on its display', '#C9D6EA'],
  ['The result',   'One conversation that both sides can follow', RED]
];
function s3(t) {
  page(2, t, u => {
    lines(['PROJECT OVERVIEW'], 124, 142, 0, u, .2, { ...EY, c: BLUE });
    lines(['TWO DEVICES, WORKING AS ONE'], 122, 212, 0, u, .35, { ...TI, size: 64 });
    const f = play(W_('over') - .3, 189, 122), v = [962, 622, .80], TP = [272, 382, 490, 600, 711, 823];
    shadow(470, 1010, 240, 16, .16);
    full(seq('arcs', f), ...v);
    OV.forEach(([h, b, c], i) => {
      const at = 1.1 + i * .27, k = IO(u, at, at + .9), e = OUT(u, at + .2, at + 1.1), top = TP[i], y = top + 53, L = 654;
      if (k <= 0) return;
      g.strokeStyle = i === 5 ? 'rgba(217,30,54,.45)' : '#C4D3EA'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(L, top); g.lineTo(mix(L, 1796, k), top); g.stroke();
      g.fillStyle = c; g.beginPath(); g.arc(L, top, 5, 0, 7); g.fill();
      al(e, () => {
        const q = (1 - e) * 22;
        tx(`0${i + 1}`, 700, y + 20 + q, { size: 58, w: 700, c: i === 5 ? RED : INK, ls: -2 });
        tx(h, 832, y - 2 + q, { ...H3, size: 32 }); tx(b, 832, y + 34 + q, { ...BD, size: 25 });
      });
    });
  });
}

// ================================================================ SLIDE 4: OBJECTIVES
const OB = [
  ['wear',  'Stay wearable and wireless', 'A glove to put on, with no cable to the laptop', INK],
  ['hand',  'Recognise trained signs',    'Tell one trained hand sign from another',        RED],
  ['list',  'Build full sentences',       'Join the signs, one after another',              BLUE],
  ['text',  'Show clear text',            'Every recognised word on a display',             INK],
  ['sound', 'Speak out loud',             'The same word, spoken by the laptop',            RED]
];
function s4(t) {
  page(3, t, u => {
    fillBluePanel(1160, 92, 820, H - 184);
    lines(['OBJECTIVES'], 124, 142, 0, u, .2, { ...EY, c: RED });
    lines(['WHAT WE SET OUT TO DO'], 122, 212, 0, u, .35, { ...TI, size: 64 });
    OB.forEach(([ic, h, b, c], i) => {
      const t0 = .6 + i * .16, e = OUT(u, t0, t0 + .9), y = 328 + i * 142;
      al(e, () => {
        const yy = y + (1 - e) * 22;
        if (i) { g.strokeStyle = LINE; g.lineWidth = 1.2; g.beginPath(); g.moveTo(124, yy - 71); g.lineTo(1100, yy - 71); g.stroke(); }
        tx(`0${i + 1}`, 124, yy + 8, { size: 22, w: 700, c }); tile(ic, 230, yy, .31);
        tx(h, 314, yy - 4, { ...H3, size: 32 }); tx(b, 314, yy + 32, { ...BD, size: 25 });
      });
    });
    const k = OUT(u, -.4, .9);
    al(k, () => {
      const cx = 1540, cy = 528 + (1 - k) * 46, s = .57; shadow(cx - 180, cy + 236, 140, 17, .42); shadow(cx + 187, cy + 236, 140, 17, .42);
      full(seq('duo', W_('obj') * FPS, 'o', true), cx, cy, s);
      tx('Smart Glove', cx - 180, 846, { size: 24, w: 600, c: '#FFFFFF', a: 'center' }); tx('Vision Box', cx + 187, 846, { size: 24, w: 600, c: '#FFFFFF', a: 'center' });
    });
  });
}

// ================================================================ SLIDE 5: HARDWARE COMPONENTS
// The device stands, turns over to lie flat at the bottom, and its parts lift off in layers. Each arrow says what a part does.
const HWG = [
  ['mpu',   'r', 1200, 172, 'MPU6050 gyroscope',   'Measures how the hand tilts and moves',       RED,  112],
  ['esp',   'r', 1200, 264, 'ESP32',               'Reads the sensors and sends the data',        BLUE, 119],
  ['batt',  'r', 1200, 360, 'Battery',             'Powers the glove, so it needs no cable',      INK,  126],
  ['pcb',   'r', 1200, 456, 'Circuit board',       'Holds the parts and connects them',           BLUE, 134],
  ['flexT', 'r', 1290, 928, 'Five flex sensors',   'One on each finger, measuring its bend',      RED,  142]
];
const HWB = [
  ['lid',  'r', 1416, 268, 'Front cover',   'Frames the display and the speaker',    INK,  112],
  ['lcd',  'l', 610,  512, 'LCD display',   'Shows the recognised word',             RED,  119],
  ['batt', 'l', 610,  636, 'Battery',       'Powers the box on its own',             INK,  124],
  ['esp',  'r', 1416, 704, 'ESP32',         'Receives the word, runs the display',   BLUE, 128],
  ['spk',  'l', 610,  758, 'Speaker',       'Sound output inside the box',           BLUE, 133],
  ['pcb',  'r', 1416, 818, 'Circuit board', 'Holds the parts and connects them',     BLUE, 138],
  ['base', 'l', 610,  886, 'Box',           'Keeps everything together',             INK,  143, -46]
];
function callout(p, side, X, y, title, desc, col, k) {
  if (!p || k <= 0) return; const d = side === 'r' ? 1 : -1, x0 = X - d * 24, tip = p[0] + d * 12, bend = tip + d * Math.min(120, Math.abs(p[1] - y) * .9 + 26), flat = Math.abs(p[1] - y) < 42, k1 = io(cl(k * 1.6));
  const pts = flat ? [[x0, y], [tip, y]] : [[x0, y], [bend, y], [tip, p[1]]], L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])); let r = L.reduce((a, b) => a + b, 0) * k1, e = pts[0], an = 0;
  g.save(); g.strokeStyle = g.fillStyle = col; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...e);
  for (let i = 0; i < L.length && r > 0; i++) { const m = Math.min(1, r / (L[i] || 1)), a = pts[i], b = pts[i + 1]; e = [mix(a[0], b[0], m), mix(a[1], b[1], m)]; an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.lineTo(...e); r -= L[i]; }
  g.stroke(); g.translate(...e); g.rotate(an); g.beginPath(); g.moveTo(9, 0); g.lineTo(-7, -7); g.lineTo(-7, 7); g.closePath(); g.fill(); g.restore();
  g.fillStyle = col; g.beginPath(); g.arc(x0, y, 4, 0, 7); g.fill();
  const e2 = out(cl(k * 1.5 - .2)); al(e2, () => { const a = side === 'r' ? 'left' : 'right'; tx(title, X, y - 1, { size: 30, w: 700, c: col, a, ls: -.3 }); tx(desc, X, y + 32, { size: 24, w: 400, c: MUTE, a }); });
}
function device(u, o) {
  const go = u >= XP ? W_(o.k2) : null, f = carry(o.k1, play(W_(o.k1), 50, 8), go, 50, 292, 205), r = io(sg(f, 58, 120)), stand = 1 - io(sg(f, 52, 86)), k = OUT(u, -.4, .9);
  if (stand > 0) fillBluePanel(mix(W + 30, 1010, stand), 92, W - 980, H - 184);
  if (stand > 0) { g.save(); g.globalAlpha *= stand; g.translate(0, -(1 - stand) * 60);
    lines([`${o.num} / 02   HARDWARE COMPONENTS`], 124, 400, 0, u, .2, { ...EY, c: o.col }); lines(o.name, 118, 500, 96, u, .35, { size: 104, w: 700, c: INK, ls: -3 }); lines(o.sub, 124, 662, 38, u, .7, { ...BD, size: 26 }); g.restore(); }
  const v = [mix(o.v[0], o.v[2], r), mix(o.v[1], o.v[3], r), o.v[4]];
  al(k, () => { shadow(mix(o.v[5], o.v[2] - 20, r), mix(930, 1046, r), mix(230, 420, r), 24, mix(.42, .14, r)); full(seq(o.sh, f), v[0], v[1] + (1 - k) * 40, v[2]); });
  const h = out(sg(f, 88, 120)); al(h, () => { const y = (1 - h) * 26; tx(`${o.num} / 02   WHAT IS INSIDE`, 124, 158 + y, { ...EY, c: o.col }); tx(o.name.join(' '), 121, 226 + y, { ...TI, size: 62 }); tx('LAYER BY LAYER', 121, 290 + y, { ...TI, size: 62, c: o.col }); });
  for (const [n, side, X, y, a, b, c, t0, dx = 0] of o.parts) callout(anchor(o.sh, f, n, v, dx), side, X, y, a, b, c, sg(f, t0 + 34, t0 + 62));
}
function s5(t) {
  page(4, t, u => {
    const a = IO(u, B0 - .35, B0 + .75);
    panel(1, a, () => { if (a > 0) studio(); device(u, { sh: 'hwg', k1: 'hwg', k2: 'hxg', num: '01', name: ['SMART', 'GLOVE'], sub: ['Worn on the hand. It senses every finger', 'and the movement of the hand.'], v: [1070, 556, 960, 588, .96, 1482], parts: HWG, col: BLUE }); });
    panel(a, 0, () => { studio(); device(u - B0, { sh: 'hwb', k1: 'hwb', k2: 'hxb', num: '02', name: ['VISION', 'BOX'], sub: ['Stands on the table. It shows', 'the recognised word.'], v: [1010, 552, 1056, 572, .95, 1470], parts: HWB, col: RED }); });
  });
}

// ================================================================ SLIDE 6: CIRCUIT DESIGN
const ND = { flex: [300, 470, 'flex', 'Five flex sensors', 1.1], mpu: [300, 800, 'mpu', 'MPU6050'], esp: [800, 470, 'esp', 'ESP32'], batt: [800, 800, 'batt', 'Battery'], esp2: [1330, 470, 'esp2', 'ESP32'], batt2: [1330, 800, 'batt2', 'Battery'], lcd: [1690, 470, 'lcd', 'LCD display', 1.12], spk: [1690, 800, 'spk', 'Speaker'] };
const WR = [['flex', 'esp', 'GPIO 32 to 36', 'five analog inputs'], ['mpu', 'esp', 'I²C', 'SDA 21, SCL 22'], ['batt', 'esp', '3.7 V', ''], ['esp', 'esp2', 'ESP-NOW', 'wireless'], ['batt2', 'esp2', '3.7 V', ''], ['esp2', 'lcd', 'I²C', 'SDA 21, SCL 22'], ['esp2', 'spk', '', '']];
function s6(t) {
  page(5, t, u => {
    lines(['CIRCUIT DESIGN'], W / 2, 134, 0, u, .15, { ...EY, c: BLUE, a: 'center' });
    lines(['WIRED FOR SIGNAL'], W / 2, 202, 0, u, .3, { ...TI, a: 'center' });
    const r = 82, bx = (x, w, c, border, n, a) => { const k = OUT(u, a, a + 1); al(k, () => { g.fillStyle = c; rr(x, 260 + (1 - k) * 40, w, 740, 24); g.fill(); g.strokeStyle = border; g.lineWidth = 1.5; g.stroke(); tx(n.toUpperCase(), x + 36, 316 + (1 - k) * 40, { size: 22, w: 700, c: INK, ls: 2 }); }); };
    bx(110, 880, 'rgba(27,95,217,.05)', 'rgba(27,95,217,.20)', 'Smart Glove', .5);
    bx(1140, 670, 'rgba(217,30,54,.05)', 'rgba(217,30,54,.20)', 'Vision Box', .7);
    WR.forEach(([a, b, h, s], i) => {
      const A = ND[a], B = ND[b], t0 = 1.6 + i * .18, k = IO(u, t0, t0 + .75); if (k <= 0) return;
      const air = h === 'ESP-NOW', vert = A[0] === B[0], diag = !vert && A[1] !== B[1];
      const p = vert ? [[A[0], A[1] - r], [B[0], B[1] + r + 58]] : diag ? (A[0] < B[0] && A[1] > B[1] ? [[A[0] + r, A[1]], [A[0] + 262, A[1]], [A[0] + 262, B[1] + 36], [B[0] - r + 8, B[1] + 36]] : [[A[0] + r - 8, A[1] + 36], [A[0] + 180, A[1] + 36], [A[0] + 180, B[1]], [B[0] - r, B[1]]]) : [[A[0] + r, A[1]], [B[0] - r, B[1]]];
      const L = p.slice(1).map((q, j) => Math.hypot(q[0] - p[j][0], q[1] - p[j][1])), T = L.reduce((x, y) => x + y, 0), pos = d => { let j = 0; while (j < L.length - 1 && d > L[j]) d -= L[j++]; const m = L[j] ? cl(d / L[j]) : 0; return [mix(p[j][0], p[j + 1][0], m), mix(p[j][1], p[j + 1][1], m), j]; };
      g.save(); g.strokeStyle = air ? RED : INK; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; if (air) g.setLineDash([4, 10]); g.beginPath(); g.moveTo(...p[0]); const e = pos(T * k); for (let j = 0; j < e[2]; j++) g.lineTo(...p[j + 1]); g.lineTo(e[0], e[1]); g.stroke(); g.restore();
      if (k >= 1 && a[0] !== 'b') { const c = ((W_('wire') * .42 + i * .27) % 1.5); if (c < 1) { const q = pos(T * io(c)); al(Math.min(1, 6 * c, 6 * (1 - c)), () => { g.fillStyle = RED; g.beginPath(); g.arc(q[0], q[1], 6.5, 0, 7); g.fill(); }); } }
      al(OUT(u, t0 + .45, t0 + 1.1), () => { const x = vert ? A[0] + 20 : diag ? A[0] + 246 : (A[0] + B[0]) / 2, y = vert ? (A[1] + B[1]) / 2 + 34 : diag ? (A[1] + B[1]) / 2 + 24 : A[1] - (s ? 48 : 22), al_ = vert ? 'left' : diag ? 'right' : 'center'; if (h) tx(h, x, y, { size: 22, w: 700, a: al_, c: air ? RED : INK }); if (s) tx(s, x, y + 28, { ...BD, size: 19, a: al_ }); });
    });
    Object.values(ND).forEach(([x, y, ic, n, q = 1], i) => {
      const a = .75 + i * .1, k = OUT(u, a, a + .8);
      al(k, () => {
        const S2 = r * 1.9 * mix(.65, 1, k);
        g.fillStyle = '#FFFFFF'; rr(x - S2 / 2, y - S2 / 2, S2, S2, 24); g.fill();
        g.lineWidth = 1.5; g.strokeStyle = LINE; g.stroke();
        const m = im('icon_' + ic), w = S2 * .95 * q; if (m) g.drawImage(m, x - w / 2, y - w / 2, w, w);
        tx(n, x, y + r + 40, { ...H3, size: 24, a: 'center' });
      });
    });
  });
}

// ================================================================ SLIDE 7: CAD DESIGN IN SOLIDWORKS (turn it by hand)
function grid(a) { al(a, () => { g.strokeStyle = 'rgba(27,95,217,.07)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= W; x += 60) { g.moveTo(x + .5, 0); g.lineTo(x + .5, H); } for (let y = 0; y <= H; y += 60) { g.moveTo(0, y + .5); g.lineTo(W, y + .5); } g.stroke(); }); }
const turned = n => spin.n === n ? spin.a / 1.5 * spin.on : 0;
function table(cx, y, r, a) { al(a, () => { shadow(cx, y, r * .8, r * .13, .22); g.strokeStyle = 'rgba(27,95,217,.35)'; g.lineWidth = 1.6; for (const q of [1, .86]) { g.beginPath(); g.ellipse(cx, y, r * q, r * q * .15, 0, 0, 7); g.stroke(); } g.beginPath(); for (let i = 0; i < 48; i++) { const w = i / 48 * 2 * Math.PI + a * .001, c = Math.cos(w), s = Math.sin(w) * .15; g.moveTo(cx + c * r * .86, y + s * r * .86); g.lineTo(cx + c * r * (i % 4 ? .90 : .96), y + s * r * (i % 4 ? .90 : .96)); } g.stroke(); }); }
const CADG = ['The board sits on the back of the hand', 'One sensor runs along each finger', 'Battery and ESP32 share one compact board'];
const CADB = ['The display looks out through the cover', 'Openings in the cover for the speaker', 'Four corner screws, and a tab to hang it'];
function points(L, x, y, u, t0, col) { L.forEach((s, i) => { const e = OUT(u, t0 + i * .15, t0 + .85 + i * .15), yy = y + i * 62 + (1 - e) * 16; al(e, () => { g.fillStyle = col; g.fillRect(x, yy - 20, 4, 28); tx(s, x + 24, yy + 2, { size: 26, w: 500, c: INK }); }); }); }
function s7(t) {
  page(6, t, u => {
    grid(1); const a = IO(u, C1 - .35, C1 + .75), sway = n => 236 + 11 * Math.sin(W_(n) * .6);
    panel(1, a, () => {
      const k = OUT(u, -.4, .9); table(1340, 958, 330, k);
      al(k, () => full(seq('spin_g', sway('cad') + turned('cad'), 'cad', true), 1340, 574 + (1 - k) * 46, 1.0));
      lines(['SOLIDWORKS 3D CAD'], 124, 366, 0, u, .3, { ...EY, c: BLUE }); lines(['SMART GLOVE'], 121, 450, 0, u, .45, { ...TI, size: 84 }); points(CADG, 124, 540, u, .8, BLUE);
      lines(['Drag the model to turn it'], 124, 760, 0, u, 1.5, { ...BD, size: 22 });
    });
    panel(a, 0, () => {
      const w = u - C1, k = OUT(w, -.4, .9); table(1390, 948, 330, k);
      al(k, () => full(seq('spin_b', sway('cadb') + turned('cadb'), 'cadb', true), 1390, 556 + (1 - k) * 46, .98));
      lines(['SOLIDWORKS 3D CAD'], 124, 196, 0, w, .1, { ...EY, c: RED }); lines(['VISION BOX'], 121, 280, 0, w, .25, { ...TI, size: 84 }); points(CADB, 124, 370, w, .6, RED);
      [['cad_1', 'Front', 124], ['cad_2', 'Isometric', 398], ['cad_3', 'Cover and components', 672]].forEach(([n, s, x], i) => { const e = OUT(w, .9 + i * .14, 1.8 + i * .14); al(e, () => { const y = 640 + (1 - e) * 26; card(x, y, 252, 189, 12, () => { const m = im(n); if (m) { g.fillStyle = '#E4EBF6'; g.fillRect(x, y, 252, 189); const q = Math.min(252 / m.width, 189 / m.height); g.drawImage(m, x + 126 - m.width * q / 2, y + 94 - m.height * q / 2, m.width * q, m.height * q); } }, .7); tx(s, x + 2, y + 226, { ...BD, size: 21 }); }); });
    });
  });
}

// ================================================================ SLIDE 8: SYSTEM ARCHITECTURE
const ST = [
  ['Sign', 'Fingers bend and the hand moves'],
  ['Sense', 'The glove reads its sensors 25 times a second'],
  ['Recognise and speak', 'The laptop finds the sign and says it'],
  ['Show', 'The Vision Box shows the word']
];
let lastArchCycle = -1;
function s8(t) {
  page(7, t, u => {
    const c = Math.max(0, W_('how') - .5) % 6.2; shadow(452, 772, 180, 16, .20); shadow(1424, 660, 170, 15, .20);
    full(seq('sign', c * FPS, 'how', true), W / 2, 462, .74);
    const archActive = t >= S(7) - .1 && t < S(8) - .35, cycleIdx = Math.floor(Math.max(0, W_('how') - .5) / 6.2);
    if (archActive && c >= 3.45 && c < 4.2 && lastArchCycle !== cycleIdx) { lastArchCycle = cycleIdx; if (AUD.hi) { try { AUD.hi.currentTime = 0; AUD.hi.play().catch(() => {}); } catch (e) {} } }
    if (!archActive) lastArchCycle = -1;

    const la = OUT(u, -.3, .8), A = [[652, 500], [706, 424], [764, 432]], B = [[1152, 432], [1212, 422], [1272, 470]], N = [[640, 664], [960, 762], [1296, 656]];
    al(la, () => { dotted(A, BLUE); dotted(B, BLUE); dotted(N, RED); });
    const a = IO(c, 1.85, 2.8), b = IO(c, 3.65, 4.55);
    for (const [s, k, col] of [[A, a, BLUE], [N, a, RED], [B, b, BLUE]]) if (k > 0 && k < 1) for (let tr = 0; tr < 4; tr++) { const [px, py] = curve(s, cl(k - tr * .035)); al(1 - tr * .24, () => { g.fillStyle = col; g.beginPath(); g.arc(px, py, 9 - tr * 1.8, 0, 7); g.fill(); }); }

    al(la, () => { shadow(955, 574, 215, 22, .24); full(seq('laptop', Math.max(0, (u - .2) * FPS)), 958, 454, .40); });
    const sp = OUT(c, 3.45, 4.1) * (1 - IO(c, 5.4, 5.95));
    al(sp, () => {
      const py = 190 + (1 - OUT(c, 3.45, 4.1)) * 16;
      g.save(); g.shadowColor = 'rgba(217,30,54,.30)'; g.shadowBlur = 24; g.fillStyle = RED; rr(886, py - 50, 148, 68, 34); g.fill(); g.restore();
      tx('“Hi”', 960, py - 1, { size: 42, w: 700, c: '#FFFFFF', a: 'center' });
      for (let i = 0; i < 3; i++) { const e = OUT(c, 3.55 + i * .14, 4.2 + i * .14); al(e * (1 - i * .25), () => { g.strokeStyle = i % 2 ? BLUE : RED; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(1054, py - 16, 20 + i * 18, -.65, .65); g.stroke(); g.beginPath(); g.arc(866, py - 16, 20 + i * 18, Math.PI - .65, Math.PI + .65); g.stroke(); }); }
    });

    lines(['Laptop: recognition and speech'], 958, 634, 0, u, 1.2, { ...H3, size: 25, a: 'center' });
    lines(['Wi-Fi / MQTT'], 716, 392, 0, u, 1.4, { size: 20, w: 700, c: BLUE, a: 'center' }); lines(['Wi-Fi / USB'], 1208, 392, 0, u, 1.5, { size: 20, w: 700, c: BLUE, a: 'center' }); lines(['ESP-NOW, without a network'], 960, 764, 0, u, 1.6, { size: 20, w: 700, c: RED, a: 'center' });

    const x0 = 250, dx = 473, T = [1.0, 1.85, 3.3, 4.5], fd = 1 - IO(c, 5.75, 6.12), p = c < 1.0 ? 0 : fd * T.reduce((s, a, i) => s + (i ? io(sg(c, T[i - 1] + .2, a)) : 0), 0) / 3;
    steps(ST, u, p, i => fd * sg(c, T[i] - .1, T[i] + .25), 884);
  });
}
// The line of steps under slide 8
function steps(L, u, p, on, y) {
  const x0 = 250, dx = 473;
  al(OUT(u, .6, 1.4), () => { g.strokeStyle = LINE; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + dx * 3, y); g.stroke(); g.strokeStyle = RED; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + dx * 3 * p, y); g.stroke(); });
  L.forEach(([h, b], i) => {
    const x = x0 + dx * i, o = on(i), k = OUT(u, .7 + i * .12, 1.5 + i * .12);
    al(k, () => {
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = BLUE; g.stroke(); al(o, () => { g.fillStyle = RED; g.beginPath(); g.arc(x, y, 12.5, 0, 7); g.fill(); });
      al(mix(.62, 1, o), () => { tx(h, x, y + 62, { ...H3, size: 28, a: 'center' }); const w = b.split(' '); let M = [b]; if (b.length > 24) { let q = 1, best = 99; for (let m = 1; m < w.length; m++) { const d = Math.max(w.slice(0, m).join(' ').length, w.slice(m).join(' ').length); if (d < best) { best = d; q = m; } } M = [w.slice(0, q).join(' '), w.slice(q).join(' ')]; } M.forEach((s, j) => tx(s, x, y + 99 + j * 30, { ...BD, size: 22, a: 'center' })); });
    });
  });
}

// ================================================================ SLIDE 9: SOFTWARE
const LY = [
  ['l3', 'Dashboard and speech', 'Shows the signals live and says the word'],
  ['l2', 'Node-RED and k-NN',    'Finds each sign and compares it with the trained ones'],
  ['l1', 'Messaging',            'MQTT and UDP over Wi-Fi'],
  ['l0', 'Firmware',             'C++ on both ESP32 boards']
];
function s9(t) {
  page(8, t, u => {
    const f = play(W_('soft') - .3, 170, 110), v = [630, 640, .70], X = 1070;
    shadow(630, 1022, 290, 18, .18); full(seq('layers', f), ...v);
    lines(['SOFTWARE STACK'], 124, 142, 0, u, .2, { ...EY, c: BLUE }); lines(['FOUR LAYERS OF SOFTWARE'], 122, 212, 0, u, .35, { ...TI, size: 64 });
    LY.forEach(([n, h, b], i) => {
      const p = anchor('layers', f, n, v); if (!p) return; const a = 2.2 + i * .24, k = IO(u, a, a + .6), e = OUT(u, a + .3, a + 1.1); if (k <= 0) return; const col = n === 'l2' ? RED : BLUE;
      g.strokeStyle = g.fillStyle = col; g.lineWidth = 2.4; const x = mix(X - 24, p[0] + 46, k); g.beginPath(); g.moveTo(X - 24, p[1]); g.lineTo(x, p[1]); g.stroke(); g.beginPath(); g.moveTo(x - 9, p[1]); g.lineTo(x + 7, p[1] - 7); g.lineTo(x + 7, p[1] + 7); g.fill(); g.beginPath(); g.arc(X - 24, p[1], 4, 0, 7); g.fill();
      al(e, () => { tx(h, X, p[1] - 3, H3); tx(b, X, p[1] + 31, { ...BD, size: 25 }); });
    });
  });
}

// ================================================================ SLIDE 10: REAL TESTING
let replay = null;
function again(v, x, y) { if (!v || !v.ended) return; replay = { x, y }; g.fillStyle = 'rgba(24,28,32,.75)'; g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(x, y, 18, -.5, 4.6); g.stroke(); g.beginPath(); g.moveTo(x + 6, y - 24); g.lineTo(x - 3, y - 18); g.lineTo(x + 5, y - 10); g.stroke(); }
function s10(t) {
  page(9, t, (u, dn, ex) => {
    const h = 860, w = h * 480 / 688, x = 1150, y = 110, v = vid('proto');
    if (v) v.volume = cl((1 - dn) * (1 - ex));
    card(x, y, w, h, 22, () => cover(v, x, y, w, h), 1.1);
    if (!ex) again(v, x + w / 2, y + h / 2);
    lines(['LIVE PROTOTYPE'], 140, 330, 0, u, .25, { size: 14, w: 700, c: BLUE, ls: 3.4 });
    lines(['THE REAL'], 136, 428, 0, u, .45, { ...TI, size: 88, c: INK });
    lines(['PROTOTYPE'], 136, 514, 0, u, .6, { ...TI, size: 88, c: RED });
    lines(['Signing with the glove, with live', 'recognition and speech on the laptop.'], 140, 594, 40, u, 1.0, { ...BD, size: 26 });
  });
}

// ================================================================ SLIDE 11: CLOSING
// A centred line whose pieces rise one after another from behind an invisible edge
function rise(parts, y, o, u, t0, st, d) {
  g.save(); g.font = `${o.w} ${o.size}px ${SAN}`; g.letterSpacing = o.ls + 'px'; const m = q => g.measureText(q).width, all = parts.join(''), x = W / 2 - (m(all) - o.ls) / 2, at = parts.map((_, i) => m(parts.slice(0, i).join('')));
  g.beginPath(); g.rect(0, y - o.size * .98, W, o.size * 1.26); g.clip();
  parts.forEach((q, i) => { const k = OUT(u, t0 + i * st, t0 + i * st + d); al(Math.min(1, k * 2), () => tx(q, x + at[i], y + (1 - k) * o.size * 1.1, o)); }); g.restore();
}
const words = q => q.split(/(?<= )/);
function s11(t) {
  page(10, t, u => {
    lines(['STA × AIO PROJECT'], W / 2, 286, 0, u, .45, { ...EY, size: 20, ls: 4.6, c: BLUE, a: 'center' });
    rise(words('Some conversations make no sound.'), 392, { size: 72, w: 600, c: INK, ls: -1.6 }, u, .35, .08, .9);
    rise(words('They can still be understood.'), 482, { size: 72, w: 700, c: RED, ls: -1.6 }, u, .95, .08, .9);
    const r = IO(u, 1.5, 2.2) * 75; g.fillStyle = BLUE; g.fillRect(W / 2 - r, 540, r * 2, 5);
    rise([...'SIGNSPEAKER'], 752, { size: 216, w: 700, c: INK, ls: -6 }, u, 1.6, .05, 1);
    lines(['Bringing people closer, one sign at a time.'], W / 2, 848, 0, u, 2.75, { size: 42, w: 500, c: BLUE, a: 'center' });
  }, true);
}

// ================================================================ MASTER DRAW
function draw(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; studio(); replay = null;
  s1(t); s2(t); s3(t); s4(t); s5(t); s6(t); s7(t); s8(t); s9(t); s10(t); s11(t);
  bar_(t);
  g.save(); g.globalAlpha = .016; g.globalCompositeOperation = 'overlay'; g.fillStyle = grainP; g.fillRect(0, 0, W, H); g.restore();
}

// ================================================================ STOPS & PRE-WARMING
const next_ = k => S(k + 1) - .35;
const STOPS = [
  [0, 2.4], [1, 3.4], [2, 3.8], [3, 2.6],
  [4, 2.4, XP], [4, XP + 5.6, B0 - .35], [4, B0 + 2.4, B0 + XP], [4, B0 + XP + 5.6],
  [5, 4.4], [6, 2.6, C1 - .35, { spin: 'cad', zone: [960, 1720] }], [6, C1 + 2.8, null, { spin: 'cadb', zone: [1000, 1780] }],
[7, 3.0], [8, 4.2], [9, 2.6, null, { clip: 'proto' }], [10, 3.6]
].map(([s, h, o = null, x]) => ({ s, hold: S(s) + h, out: o === null ? next_(s) : S(s) + o, ...x }));
const WARM = {
  0: [['talk', 0], ['tiles', 0]], 1: [['arcs', 0]], 2: [['duo', 0], ['tiles', 0]], 3: [['hwg', 0]], 4: [['hwg', 50]], 5: [['hwb', 0]], 6: [['hwb', 50]],
  8: [['spin_g', 232]], 9: [['spin_b', 232]], 10: [['sign', 0], ['laptop', 0]], 11: [['layers', 0]]
};
