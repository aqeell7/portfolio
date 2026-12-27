// Dotted (ordered-dither) canvas scenes: a sea with a lighthouse (night in dark mode, day in light mode)
// and an underwater seabed.
// Plain canvas 2D, no libraries. Each scene: a static base layer baked once per resize,
// a moving field evaluated at half resolution, then sprites drawn on top.

export type SceneKind = "sky" | "deep";
type RGB = [number, number, number];
type Put = (X: number, Y: number, a?: number) => void;
type Clr = (X: number, Y: number) => void;
type LandFlag = { land: boolean };
type Setup = (dw: number, dh: number, st: LandFlag) => (x: number, y: number) => number;
type Field = (x: number, y: number, t: number, dw: number, dh: number, land: number) => number;
type Sprites = (put: Put, clr: Clr, t: number, dw: number, dh: number) => void;

const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const R = 2; // fine dots per design unit
const s = 1 / R;
const hash = (x: number, y: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// dot grid mixed with fixed grain, so soft light fades out gently instead of stopping at a hard line
const grain = (x: number, y: number) => 0.86 * BAY[(x & 3) + ((y & 3) << 2)] + 0.14 * hash(x, y);

function makeRenderer(cv: HTMLCanvasElement, setup: Setup, field: Field, sprites: Sprites, getInk: () => RGB) {
  const cx = cv.getContext("2d")!;
  const off = document.createElement("canvas");
  const oc = off.getContext("2d")!;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const st: LandFlag = { land: false };
  let W = 0, H = 0, gw = 0, gh = 0, cw = 0, ch = 0, dw = 0, dh = 0, cell = 1.3, dpr = 1;
  let img: ImageData | null = null;
  let base = new Float32Array(0), mask = new Uint8Array(0), F = new Float32Array(0);
  let xi = new Int32Array(0), yi = new Int32Array(0);
  let run = false, last = 0, t = Math.random() * 60, raf = 0;

  function paint() {
    if (!img) return;
    const [r, g, b] = getInk();
    const d = img.data;
    for (let k = 0; k < d.length; k += 4) { d[k] = r; d[k + 1] = g; d[k + 2] = b; }
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    if (!W || !H) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cell = W < 640 ? 1.15 : 1.3;
    gw = Math.ceil(W / cell); gh = Math.ceil(H / cell); dw = gw / R; dh = gh / R;
    cw = Math.ceil(gw / R); ch = Math.ceil(gh / R);
    off.width = gw; off.height = gh;
    img = oc.createImageData(gw, gh); paint();
    base = new Float32Array(gw * gh); mask = new Uint8Array(cw * ch); F = new Float32Array(cw * ch);
    xi = new Int32Array(gw); yi = new Int32Array(gh);
    for (let x = 0; x < gw; x++) xi[x] = Math.min(cw - 1, (x / R) | 0);
    for (let y = 0; y < gh; y++) yi[y] = Math.min(ch - 1, (y / R) | 0) * cw;
    const f = setup(dw, dh, st);
    for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) base[i] = f(x / R, y / R);
    for (let y = 0, j = 0; y < ch; y++) for (let x = 0; x < cw; x++, j++) { f(x + 0.5, y + 0.5); mask[j] = st.land ? 1 : 0; }
    render();
  }
  const put: Put = (X, Y, a) => {
    const x = Math.round(X * R), y = Math.round(Y * R);
    if (!img || x < 0 || y < 0 || x >= gw || y >= gh) return;
    if (a !== undefined && a < 1 && hash(x, y) > a) return;
    img.data[(y * gw + x) * 4 + 3] = 255;
  };
  const clr: Clr = (X, Y) => {
    const x = Math.round(X * R), y = Math.round(Y * R);
    if (!img || x < 0 || y < 0 || x >= gw || y >= gh) return;
    img.data[(y * gw + x) * 4 + 3] = 0;
  };
  function render() {
    if (!img) return;
    const d = img.data;
    for (let y = 0, j = 0; y < ch; y++) for (let x = 0; x < cw; x++, j++) F[j] = field(x + 0.5, y + 0.5, t, dw, dh, mask[j]);
    for (let y = 0, i = 0; y < gh; y++) {
      const by = (y & 3) << 2, row = yi[y];
      for (let x = 0; x < gw; x++, i++) d[i * 4 + 3] = base[i] + F[row + xi[x]] > BAY[(x & 3) + by] ? 255 : 0;
    }
    sprites(put, clr, t, dw, dh);
    oc.putImageData(img, 0, 0);
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.imageSmoothingEnabled = false;
    cx.drawImage(off, 0, 0, gw, gh, 0, 0, gw * cell * dpr, gh * cell * dpr);
  }
  function loop(ts: number) {
    if (!run) return;
    const now = ts / 1000;
    if (last && now - last < 1 / 30) { raf = requestAnimationFrame(loop); return; }
    t += last ? Math.min(0.1, now - last) : 0; last = now;
    render(); raf = requestAnimationFrame(loop);
  }
  const start = () => { if (run || reduce) return; run = true; last = 0; raf = requestAnimationFrame(loop); };
  const stop = () => { run = false; cancelAnimationFrame(raf); };
  const ro = new ResizeObserver(size); ro.observe(cv);
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !document.hidden) start(); else stop(); });
  io.observe(cv);
  const onVis = () => {
    if (document.hidden) return stop();
    const r = cv.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) start();
  };
  document.addEventListener("visibilitychange", onVis);
  return {
    // Theme changed: new dot colour, and day/night may have switched, so rebuild the static layer too.
    repaint: size,
    destroy: () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); },
  };
}

/* ---------- top: sea with a lighthouse. Night: moon, stars, beam. Day: sun, clouds, seagulls, lamp off ---------- */
function sky(cv: HTMLCanvasElement, getInk: () => RGB, isDay: () => boolean) {
  const S = { day: false, hy: 0, mx: 0, my: 0, mr: 0, Lx: 0, Ly: 0, stars: [] as [number, number, number, boolean][], ss: null as null | { x: number; y: number; t0: number } };
  const setup: Setup = (dw, dh, st) => {
    const hy = dh * 0.64, mx = dw * 0.8, my = dh * 0.27, mr = Math.max(8, dh * 0.12), lx = Math.max(26, dw * 0.16);
    const yt = dh * 0.26, yb = hy - dh * 0.05, lt = yt - dh * 0.075;
    const craters = [[-0.35, -0.2, 0.22], [0.25, 0.3, 0.18], [0.1, -0.45, 0.12], [-0.1, 0.45, 0.1]];
    const day = isDay();
    Object.assign(S, { day, hy, mx, my, mr, Lx: lx, Ly: yt - dh * 0.045, stars: [], ss: null });
    for (let k = 0; !day && k < Math.round((dw * dh) / 420); k++) {
      const x = hash(k, 1) * dw, y = hash(k, 2) * hy * 0.94;
      if (Math.hypot(x - mx, y - my) > mr * 2.2) S.stars.push([x, y, hash(k, 3) * 6.28, hash(k, 4) > 0.88]);
    }
    return (x, y) => {
      let v: number;
      st.land = false;
      if (y < hy) {
        v = 0.004 + 0.035 * (y / hy) ** 6;
        const dm = Math.hypot(x - mx, y - my);
        if (day) {
          const q = dm / mr;
          if (q < 1) {
            v = 0.02 + 0.2 * Math.max(0, (q - 0.55) / 0.45) ** 2;
          }
        } else if (dm < mr) {
          v = 0.95 - 0.3 * Math.max(0, (x - mx) / mr + 0.2);
          for (const c of craters) if (Math.hypot((x - mx) / mr - c[0], (y - my) / mr - c[1]) < c[2]) v -= 0.32;
        } else v += 0.2 * Math.exp(-(dm - mr) / (mr * 0.13)) * (0.7 + 0.6 * hash(x, y)); // thin glow, so the moon keeps a crisp edge
      } else v = 0;
      const rw = dw * 0.1, rx = (x - lx) / rw;
      if (Math.abs(rx) < 1) {
        const top = hy - dh * 0.1 * (1 - rx * rx) * (0.8 + 0.2 * Math.sin(x * 0.9)) - 1, bot = hy + dh * 0.05 * (1 - rx * rx);
        if (y > top && y < bot) { v = 0.2 + 0.4 * hash(x, y) * (1 - (y - top) / (bot - top + 1)) + 0.15 * (Math.sin(x * 0.6 + y * 0.4) > 0.6 ? 1 : 0); st.land = true; }
      }
      const f = (y - yt) / (yb - yt), dx = x - lx, hw = dw * 0.0085 + dw * 0.006 * Math.max(0, f);
      if (f >= 0 && f < 1 && Math.abs(dx) < hw) { v = (Math.floor(f * 6) % 2 ? 0.3 : 0.92) * (0.78 + 0.32 * (-dx / hw)); st.land = true; }
      if (y >= yt - 1 && y < yt + 1 && Math.abs(dx) < dw * 0.0085 + 2.5) { v = 0.8; st.land = true; }
      if (y >= lt && y < yt - 1 && Math.abs(dx) < dw * 0.007) { v = Math.abs(dx) < dw * 0.007 - 1 && y > lt + 1 ? (day ? 0.05 : 1) : day ? 0.9 : 0.7; st.land = true; }
      if (y >= lt - dh * 0.04 && y < lt) {
        const w = (dw * 0.009 * (y - (lt - dh * 0.04))) / (dh * 0.04);
        if (Math.abs(dx) < w + 0.5) { v = 0.6; st.land = true; }
      }
      return v;
    };
  };
  const field: Field = (x, y, t, dw, dh, land) => {
    let v = 0;
    if (y >= S.hy && !land) {
      const d = (y - S.hy) / (dh - S.hy);
      const c = Math.sin(x * 0.085 * (1.3 - d * 0.7) + t * 1.05 + 30 * Math.sqrt(d) + 1.5 * Math.sin(x * 0.012 + t * 0.33));
      if (c > 0.8) v += (c - 0.8) * 3 * (0.22 + d * 0.55);
      const ax = Math.abs(x - S.mx), w = dw * 0.022 * (0.5 + d * 1.6);
      if (ax < w * 2.4) v += (S.day ? 0.4 : 0.62) * Math.exp(-(ax * ax) / (w * w)) * (0.45 + 0.55 * Math.sin(y * 2.1 + t * 2.3 + x * 0.55));
    }
    if (S.day) {
      // glow around the sun, with soft slowly turning rays
      const dx = x - S.mx, dy = y - S.my, q = Math.hypot(dx, dy) / S.mr;
      if (y < S.hy && q > 1 && q < 5) {
        const a = Math.atan2(dy, dx), ray = Math.max(0, Math.sin(a * 12 + t * 0.12)) * 0.65 + Math.max(0, Math.sin(a * 7 - t * 0.08)) * 0.35;
        v += 0.7 * Math.exp(-(q - 1) / 0.17) + 0.4 * ray * Math.exp(-(q - 1) / 0.62);
      }
    }
    return v;
  };
  // night: the lamp turns once every 14 seconds. Seen from the shore, its light is a slim beam that
  // sweeps out to one side, swings past us as a flash, then sweeps out to the other side.
  const beam = (put: Put, t: number, dw: number, dh: number) => {
    const ph = t * 0.45, out = Math.cos(ph), near = Math.sin(ph), dir = out < 0 ? -1 : 1, side = Math.abs(out);
    // a lighthouse lens gathers the light into a nearly parallel beam: it leaves as wide as the lamp room and hardly spreads
    const L = Math.min(dw * 0.36, dh * 1.1) * side, open = 0.055 + 0.02 * Math.max(0, near) ** 2, power = 0.85 + 0.15 * near, lamp = dh * 0.017;
    const y0 = Math.floor(S.Ly * R), reach = Math.ceil((lamp + L * open) * R);
    for (let i = 2; i < L * R; i++) {
      const a = i / R, k = a / L, half = lamp + a * open, x = Math.round((S.Lx + dir * a) * R);
      const fade = Math.exp(-1.5 * k) * (1 - k) ** 0.8 * Math.min(1, side * 2.5) * power;
      for (let j = -reach; j <= reach; j++) {
        const q = Math.abs(y0 + j + 0.5 - (S.Ly + a * 0.02) * R) / R / half;
        if (q >= 1 || (y0 + j) / R > S.hy) continue;
        // bright core with a soft edge, and a little haze drifting through the light
        const haze = 0.9 + 0.1 * Math.sin(a * 0.22 - t * 0.9 + j * 0.12);
        const v = fade * haze * (0.6 * (1 - q * q) + 0.4 * Math.exp(-q * q * 6) + 0.45 * Math.exp(-a / (dh * 0.13)));
        if (v > grain(x, y0 + j)) put(x / R, (y0 + j) / R);
      }
    }
    // glow around the lamp, swelling into a flash as the light swings past us
    const flash = Math.max(0, near) ** 14, g = dh * (0.02 + 0.02 * flash), n = Math.ceil(g * 3.2 * R), x0 = Math.floor(S.Lx * R);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.hypot(i, j) / R / g;
      if ((0.5 + 0.45 * flash) * Math.exp(-d * 1.15) > grain(x0 + i, y0 + j)) put((x0 + i) / R, (y0 + j) / R);
    }
    const ray = dh * 0.12 * flash;
    for (let k = 0; k < ray; k += s) for (const d of [-1, 1]) { put(S.Lx + d * k * 1.7, S.Ly, 1 - (k / ray) ** 2); put(S.Lx, S.Ly + d * k * 0.8, 1 - (k / ray) ** 2); }
  };
  const daySky = (put: Put, clr: Clr, t: number, dw: number, dh: number) => {
    // clouds: round puffs on a flat base, drifting right
    // x, y, radius, depth
    const puffs = [[-15, -1, 3.4, 0], [-10.5, -3.2, 4.8, 1], [-4.5, -6.6, 6.2, 0], [2.5, -8, 6.6, 1], [8.5, -5, 5.6, 0], [13.5, -2.2, 4, 1], [17.5, -0.8, 2.6, 0], [-1, -3, 5.4, 3], [5.5, -2.6, 4.8, 4], [-7, -1.6, 4.2, 3], [11, -1, 3, 3]];
    const clouds = [[0.1, 0.17, 1.05, 1.5], [0.52, 0.33, 0.8, 1.1], [0.86, 0.12, 0.6, 0.8]];
    const wide = dw + 60, lampTop = dh * 0.185, roof = dh * 0.04;
    // the lighthouse stands in front of the clouds
    const tower = (x: number, y: number) => {
      const dx = Math.abs(x - S.Lx);
      if (y < lampTop) return y > lampTop - roof && dx < (dw * 0.009 * (y - lampTop + roof)) / roof + 0.9;
      return dx < (Math.abs(y - dh * 0.26) < 1.4 ? dw * 0.0085 + 2.9 : dw * 0.0085 + 0.4);
    };
    for (const [px, py, k, sp] of clouds) {
      const z = k * Math.max(0.75, dh / 110), ox = Math.round((((px * wide + t * sp) % wide) - 30) * R) / R, oy = Math.round(dh * py * R) / R;
      for (let j = Math.floor(-16 * z * R); j <= 3 * z * R; j++) for (let i = Math.floor(-20 * z * R); i <= 21 * z * R; i++) {
        const x = i / R / z, y = j / R / z;
        const floor = 1.7 + 0.5 * Math.sin(x * 0.9) + 0.4 * Math.sin(x * 2.1 + 1);
        if (y > floor) continue;
        let top = -1, nx = 0, ny = 0, rim = 0;
        for (const q of puffs) {
          const ax = (x - q[0]) / q[2], ay = (y - q[1]) / q[2], d2 = ax * ax + ay * ay;
          if (d2 >= 1) continue;
          const h = Math.sqrt(1 - d2) * q[2] + q[3];
          if (h > top) { top = h; nx = ax; ny = ay; rim = d2; }
        }
        if (top < 0 || tower(ox + i / R, oy + j / R)) continue;
        // lit from the upper right, where the sun is; shadow gathers underneath and between puffs
        const lit = nx * 0.45 - ny * 0.75 + Math.sqrt(1 - rim) * 0.5;
        let v = 0.62 * Math.max(0, 0.62 - lit) ** 1.25 + 0.26 * Math.max(0, (y + 4.5) / 6.5) ** 1.5 + (rim > 0.84 ? 0.3 : 0);
        if (y > floor - 0.7) v = 0.5;
        if (v > BAY[(i & 3) + ((j & 3) << 2)]) put(ox + i / R, oy + j / R); else clr(ox + i / R, oy + j / R);
      }
    }
    // seagulls: a loose flock crossing the sky, and two circling the lighthouse
    const gull = (x: number, y: number, z: number, ph: number) => {
      const beat = Math.sin(t * 0.7 + ph * 2) > -0.2 ? Math.sin(t * 7 + ph) : 0.25; // flap, then glide
      for (let u = 0; u <= 1; u += 0.05) {
        const wy = y - (1.1 + 1.5 * beat) * z * Math.sin(u * 2.5) + u * 0.7 * z;
        for (const d of [-1, 1]) { put(x + d * u * 5 * z, wy); if (u < 0.7) put(x + d * u * 5 * z, wy + s); }
      }
      put(x, y + 2 * s);
    };
    const lane = dw + 80, fx = ((t * 7 + lane * 0.45) % lane) - 40, fy = dh * 0.5 + Math.sin(t * 0.4) * 3;
    [[0, 0, 1.35], [-15, -6, 1.15], [-16, 6, 1.1], [-30, -10, 0.95], [-33, 8, 0.9]].forEach(([gx, gy, z], i) => gull(fx + gx, fy + gy + Math.sin(t * 0.9 + i) * 1.2, z, i * 1.7));
    for (let i = 0; i < 2; i++) { const a = t * 0.35 + i * 2.6; gull(S.Lx + Math.cos(a) * dw * 0.075, S.Ly - dh * 0.06 + Math.sin(a) * dh * 0.06, 0.85, i * 2.3 + 5); }
  };
  const sprites: Sprites = (put, clr, t, dw, dh) => {
    if (S.day) daySky(put, clr, t, dw, dh);
    else beam(put, t, dw, dh);
    for (const p of S.stars) {
      const tw = 0.5 + 0.5 * Math.sin(t * 1.3 + p[2]);
      if (tw < 0.3) continue;
      put(p[0], p[1]);
      if (p[3] && tw > 0.6) for (let k = 1; k <= (tw > 0.88 ? 3 : 2); k++) { put(p[0] - k * s, p[1]); put(p[0] + k * s, p[1]); put(p[0], p[1] - k * s); put(p[0], p[1] + k * s); }
    }
    // sailboats: two on the same lane half a lap apart (so one is always in view) + a small distant one going the other way
    const span = dw + 90, near = S.hy + (dh - S.hy) * 0.42;
    const boats: [number, number, number, number, number][] = [
      [((t * 4.5) % span) - 45, near, 1, 1, 0],
      [((t * 4.5 + span / 2) % span) - 45, near + (dh - S.hy) * 0.12, 0.85, 1, 2.1],
      [span - 45 - ((t * 2.2 + span * 0.3) % span), S.hy + (dh - S.hy) * 0.13, 0.55, -1, 4.2],
    ];
    for (const [bx0, by0, z, d, ph] of boats) {
      const by = by0 + Math.sin(t * 1.5 + ph) * 0.9 * z, tl = Math.sin(t * 1.5 + 1 + ph) * 0.05 * d;
      const P = (dx: number, dy: number, a?: number) => put(bx0 + dx * z * d, by + dy * z, a);
      const st = s / z;
      for (let yy = 0; yy <= 3.2; yy += st) {
        const l = -10 + yy * 1.3, r = 12 - yy * 2.2;
        for (let xx = l; xx <= r; xx += st) P(xx, yy, yy < 0.6 || xx < l + st || xx > r - st ? 1 : 0.55);
      }
      for (let j = 0; j <= 21; j += st) P(j * tl, -j);
      for (let j = 2; j <= 19.5; j += st) {
        const w = (19.5 - j) * 0.62, m = j * tl + st;
        P(m + w, -j);
        for (let c = st; c < w; c += st) P(m + c, -j, 0.45);
      }
      for (let c = 0; c <= (19.5 - 2) * 0.62; c += st) P(2 * tl + st + c, -2);
      for (let j = 4; j <= 17.5; j += st) {
        const w = (17.5 - j) * 0.42, m = j * tl - st;
        P(m - w, -j);
        for (let c = st; c < w; c += st) P(m - c, -j, 0.3);
      }
      for (let fx = 0; fx <= 3.2; fx += st) for (let fy = 0; fy <= 1.2; fy += st) P(21 * tl + st + fx, -21 + fy + Math.sin(t * 6 + fx * 1.5 + ph) * 0.35);
      for (let c = -10; c <= 12; c += st * 2) P(c, 4.6 + Math.sin(t * 3 + c * 0.8 + ph) * 0.45, 0.55);
      for (let k = 0; k < 16; k += st) P(-10.5 - k, 3 + Math.sin(k * 0.8 - t * 4 + ph) * 0.35, 0.6 * (1 - k / 16));
    }
    // shooting star (night only)
    if (S.day) return;
    if (!S.ss && hash(Math.floor(t * 10), 7) < 0.006) S.ss = { x: hash(t, 1) * dw * 0.6, y: hash(t, 2) * S.hy * 0.35, t0: t };
    if (S.ss) {
      const k = (t - S.ss.t0) * 70;
      for (let j = 0; j < 28; j += s) put(S.ss.x + k - j, S.ss.y + (k - j) * 0.33, 1 - j / 28);
      if (k > dw * 0.45) S.ss = null;
    }
  };
  return makeRenderer(cv, setup, field, sprites, getInk);
}

/* ---------- bottom: under the sea ---------- */
function deep(cv: HTMLCanvasElement, getInk: () => RGB) {
  const U = {
    sand: new Float32Array(0),
    sy: (x: number) => { void x; return 0; },
    kelp: [] as { x: number; h: number; p: number }[],
    fish: [] as { y: number; sp: number; p: number; z: number; dir: number }[],
    bub: [] as { x: number; p: number; sp: number; r: number }[],
    jelly: [] as { x: number; p: number }[],
  };
  const setup: Setup = (dw, dh) => {
    const n = Math.ceil(dw) + 2;
    U.sand = new Float32Array(n);
    for (let x = 0; x < n; x++) U.sand[x] = dh * 0.76 + dh * 0.05 * Math.sin(x * 0.022) + dh * 0.03 * Math.sin(x * 0.07 + 1.3);
    U.sy = (x) => U.sand[Math.max(0, Math.min(n - 1, x | 0))];
    U.kelp = [];
    const nk = Math.max(5, Math.round(dw / 34));
    for (let k = 0; k < nk; k++) U.kelp.push({ x: ((k + 0.3 + hash(k, 9) * 0.4) * dw) / nk, h: dh * (0.35 + hash(k, 8) * 0.42), p: hash(k, 7) * 6 });
    U.fish = [];
    for (let k = 0; k < 6; k++) U.fish.push({ y: dh * (0.16 + hash(k, 5) * 0.42), sp: 5 + hash(k, 6) * 8, p: hash(k, 4), z: 0.8 + hash(k, 3) * 0.6, dir: hash(k, 2) > 0.35 ? 1 : -1 });
    U.bub = [];
    for (let k = 0; k < 16; k++) U.bub.push({ x: hash(k, 11) * dw, p: hash(k, 12) * 10, sp: 7 + hash(k, 13) * 9, r: 0.8 + hash(k, 14) * 1.2 });
    U.jelly = [{ x: dw * 0.22, p: 0 }, { x: dw * 0.67, p: 3.3 }];
    const starfish = [dw * 0.3, dw * 0.72].map((x) => [x, U.sy(x) + dh * 0.1]);
    return (x, y) => {
      let v = 0.004 + 0.022 * (y / dh) ** 2;
      const sy = U.sy(x);
      if (y > sy) {
        v = 0.24 + 0.34 * hash(x, y) * (1 - ((y - sy) / (dh - sy + 1)) * 0.6) + 0.22 * (Math.sin(x * 0.35 + y * 1.4 + Math.sin(x * 0.05) * 3) > 0.75 ? 1 : 0);
        if (y < sy + 0.8) v = 0.85;
      }
      for (const p of starfish) {
        const ddx = x - p[0], ddy = y - p[1], r = Math.hypot(ddx, ddy), a = Math.atan2(ddy, ddx);
        if (r < 5 * (0.5 + 0.5 * Math.cos(5 * a)) + 1.2) v = 0.9;
      }
      return v;
    };
  };
  const field: Field = (x, y, t, _dw, dh) => {
    if (y > U.sy(x)) return 0;
    const r = Math.sin((x + y * 0.6) * 0.04 + t * 0.18) + 0.4 * Math.sin((x - y * 0.3) * 0.09 - t * 0.3);
    return r > 1 ? (r - 1) * 0.18 * (1 - y / dh) : 0;
  };
  const sprites: Sprites = (put, clr, t, dw, dh) => {
    for (const k of U.kelp) {
      const b = U.sy(k.x);
      for (let j = 0; j < k.h; j += s) {
        const yr = j / k.h, xx = k.x + Math.sin(t * 0.8 + k.p + yr * 2.6) * yr * 8, yy = b - j;
        put(xx, yy); put(xx + s, yy);
        if (j % 5 < s && j > 3) {
          const sd = Math.floor(j / 5) % 2 ? 1 : -1;
          for (let q = 0; q <= 4.5; q += s) {
            const bow = Math.sin((q / 4.5) * Math.PI) * 0.9;
            put(xx + sd * (q + 0.6), yy - q * 0.5 - bow);
            put(xx + sd * (q + 0.6), yy - q * 0.5 + bow * 0.4, 0.8);
          }
        }
      }
    }
    for (const b of U.bub) {
      const yy = U.sy(b.x) - ((t * b.sp + b.p * 30) % (dh * 0.8)), xx = b.x + Math.sin(t * 2 + b.p) * 1.5;
      for (let a = 0; a < 6.28; a += 0.5 / b.r) put(xx + b.r * Math.cos(a), yy + b.r * Math.sin(a));
    }
    for (const j of U.jelly) {
      const yy = dh * 0.62 - ((t * 2.2 + j.p * 20) % (dh * 0.75)), pulse = 1 + 0.12 * Math.sin(t * 2.4 + j.p), xx = j.x + Math.sin(t * 0.5 + j.p) * 3, r = 4.2 * pulse;
      for (let a = Math.PI; a <= 6.29; a += 0.06) put(xx + r * Math.cos(a), yy + r * 0.8 * Math.sin(a));
      for (let c = -r; c <= r; c += s) put(xx + c, yy);
      for (let c = -r + s; c < r; c += s) for (let q = s; q < r * 0.8 * Math.sqrt(1 - (c / r) ** 2); q += s) put(xx + c, yy - q, 0.35);
      for (let k = -3; k <= 3; k += 2) for (let q = 0; q < 9; q += s) put(xx + k * 0.9 + Math.sin(q * 0.7 - t * 3 + k) * 0.8, yy + q, 0.9 - q / 11);
    }
    for (const f of U.fish) {
      const span = dw + 60, ph = (t * f.sp + f.p * span) % span, xx = f.dir > 0 ? ph - 30 : span - 30 - ph, yy = f.y + Math.sin(t * 0.9 + f.p * 6) * 3, d = f.dir;
      const a = 5 * f.z, b = 2.2 * f.z;
      for (let q = 0; q < 6.28; q += 0.12) put(xx + a * Math.cos(q), yy + b * Math.sin(q));
      for (let dx = -a + s; dx < a; dx += s) {
        const hh = b * Math.sqrt(1 - (dx / a) ** 2);
        for (let dy = -hh + s; dy < hh; dy += s) put(xx + dx, yy + dy, 0.3);
      }
      for (let q = 0; q <= 2.6 * f.z; q += s) { put(xx - d * (a + q * 0.9), yy - q * 0.75); put(xx - d * (a + q * 0.9), yy + q * 0.75); }
      for (let q = -1.9 * f.z; q <= 1.9 * f.z; q += s) put(xx - d * (a + 2.3 * f.z), yy + q);
      clr(xx + d * (a - 1.6), yy - 0.5); clr(xx + d * (a - 1.6) + s, yy - 0.5);
    }
  };
  return makeRenderer(cv, setup, field, sprites, getInk);
}

export function createScene(cv: HTMLCanvasElement, kind: SceneKind, getInk: () => RGB, isDay: () => boolean) {
  return kind === "sky" ? sky(cv, getInk, isDay) : deep(cv, getInk);
}
