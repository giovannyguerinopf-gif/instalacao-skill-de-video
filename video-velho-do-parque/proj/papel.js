// papel.js: ferramentas de papel recortado (corte a mao, grao, folhas com filete e sombra).
// Porta funcoes do estilo "barco-e-montanha"/"paper-world" (MIT, Jack Roberts / Felipe Borges).
(function () {
  const S = STUDIO, rng = S.rng;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const P = {}; Object.entries({ cream: '#F2E8D5', sand: '#E3CBA8', sage: '#9CB49A', dsage: '#5E7F6A', teal: '#2F5D62', rose: '#D98C7A', ink: '#2B2B2B' }).forEach(([k, v]) => P[k] = hex(v));
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, a) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a === undefined ? 1 : a})`;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const p = clamp((x - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  function noise1(seed) { const r = rng(seed), N = 512, v = new Float32Array(N); for (let i = 0; i < N; i++) v[i] = r() * 2 - 1;
    return x => { const i = Math.floor(x), f = x - i, a = v[((i % N) + N) % N], b = v[(((i + 1) % N) + N) % N], s = f * f * (3 - 2 * f); return a + (b - a) * s; }; }
  function hash2(x, y, s) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, y, s, per) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), m = a => ((a % per) + per) % per;
    const a = hash2(m(xi), m(yi), s), b = hash2(m(xi + 1), m(yi), s), c = hash2(m(xi), m(yi + 1), s), d = hash2(m(xi + 1), m(yi + 1), s); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
  function cut(pts, seed, step, amp, wob, closed) {
    step = step || 12; amp = amp === undefined ? 1.1 : amp; wob = wob === undefined ? 2.2 : wob; closed = closed === undefined ? true : closed;
    const r = rng(seed), nz = noise1(seed + 7), n = pts.length, segs = closed ? n : n - 1, L = [0];
    for (let i = 1; i <= segs; i++) { const a = pts[i - 1], b = pts[i % n]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const tot = L[segs], out = []; let s = 0, j = 0;
    while (s < tot) { while (L[j + 1] < s) j++;
      const a = pts[j], b = pts[(j + 1) % n], f = (s - L[j]) / ((L[j + 1] - L[j]) || 1), dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1;
      const d = nz(s / 70) * wob + (r() - 0.5) * amp * 2;
      out.push([a[0] + dx * f - dy / dl * d, a[1] + dy * f + dx / dl * d]); s += step * (0.5 + r()); }
    if (!closed) out.push(pts[n - 1]);
    return out;
  }
  const toPath = (pts, p) => { p = p || new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); return p; };
  const bbox = pts => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a, b, c, d]; };
  const oval = (cx, cy, rx, ry, n) => Array.from({ length: n || 72 }, (_, i) => { const a = i / (n || 72) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  // curva fechada suave (Catmull-Rom) por pontos de controle
  function suave(p, k, aberta) { k = k || 10; const o = [], n = p.length, g = i => aberta ? p[clamp(i, 0, n - 1)] : p[((i % n) + n) % n];
    for (let i = 0; i < (aberta ? n - 1 : n); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      for (let j = 0; j < k; j++) { const u = j / k, u2 = u * u, u3 = u2 * u; o.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
    if (aberta) o.push(p[n - 1]); return o; }
  const capsula = (w, h, w2) => { const p = [], a = w / 2, b = (w2 === undefined ? w : w2) / 2; // topo em y=0, base em y=h
    for (let i = 0; i <= 14; i++) { const t = Math.PI + i / 14 * Math.PI; p.push([Math.cos(t) * a, a + Math.sin(t) * a]); }
    for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI; p.push([Math.cos(t) * b, h - b + Math.sin(t) * b]); } return p; };
  // uma folha recortada pronta: caminho + caixa
  const folha = (pts, seed, step, amp, wob) => { const c = cut(pts, seed, step || 9, amp === undefined ? 0.7 : amp, wob === undefined ? 1.2 : wob); return { p: toPath(c), bb: bbox(c) }; };

  const GT = 768, grainC = document.createElement('canvas'); grainC.width = GT; grainC.height = GT;
  { const x = grainC.getContext('2d'), id = x.createImageData(GT, GT), d = id.data;
    for (let j = 0; j < GT; j++) for (let i = 0; i < GT; i++) {
      const v = (hash2(i, j, 11) - 0.5) * 0.75 + (vnoise(i / 48, j / 48, 2, GT / 48) - 0.5) * 0.3 + (vnoise(i / 12, j / 12, 3, GT / 12) - 0.5) * 0.22 + (vnoise(i / 3, j / 3, 5, GT / 3) - 0.5) * 0.3;
      const o = (j * GT + i) * 4, c = v > 0 ? 255 : 0; d[o] = c; d[o + 1] = c; d[o + 2] = c; d[o + 3] = Math.min(255, Math.abs(v) * 78); }
    x.putImageData(id, 0, 0); const r = rng(77);
    for (let k = 0; k < 420; k++) { const sx = 20 + r() * (GT - 40), sy = 20 + r() * (GT - 40), a = r() * 6.283, l = 6 + r() * 22;
      x.strokeStyle = r() < 0.6 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.10)'; x.lineWidth = 0.6 + r() * 0.7;
      x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(sx + Math.cos(a + 0.6) * l * 0.6, sy + Math.sin(a + 0.6) * l * 0.6, sx + Math.cos(a) * l, sy + Math.sin(a) * l); x.stroke(); } }
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.grao = x.createPattern(grainC, 'repeat'); return [c, x]; };

  // estado da luz, escrito pela cena a cada quadro
  const LUZ = { rim: P.cream, rimA: 0.4, dx: 5, dy: 5 };
  // desenha uma folha: filete claro em cima, sombra macia, cor, sombreado e grao. o.k = escala da tela (sombra e grao acompanham)
  function sheet(x, f, base, o) {
    o = o || {}; const k = o.k || 1, rim = o.rim === undefined ? 2.4 : o.rim, p = f.p, bb = f.bb;
    if (o.sh !== 0) { const s = o.sh || 0.26, b = (o.blur || 10) * Math.min(k, 3); x.shadowColor = css(P.ink, s); x.shadowBlur = b; x.shadowOffsetX = LUZ.dx * (o.so || 0.8) * k; x.shadowOffsetY = LUZ.dy * (o.so || 0.8) * k; }
    x.fillStyle = css(mix(base, LUZ.rim, o.rimA === undefined ? LUZ.rimA : o.rimA)); x.fill(p);
    x.shadowColor = 'rgba(0,0,0,0)'; x.shadowBlur = 0; x.shadowOffsetX = 0; x.shadowOffsetY = 0;
    let fill = css(base);
    if (o.grad) { fill = x.createLinearGradient(0, o.grad[0], 0, o.grad[1]); fill.addColorStop(0, css(mix(base, LUZ.rim, 0.15))); fill.addColorStop(1, css(mix(base, P.ink, 0.15))); }
    x.save(); x.clip(p); x.translate(0, rim); x.fillStyle = fill; x.fill(p); x.translate(0, -rim);
    if (o.dentro) o.dentro(x);
    const ga = o.ga === undefined ? 0.7 : o.ga;
    if (ga > 0) { x.grao.setTransform(new DOMMatrix([1 / k, 0, 0, 1 / k, o.gx || 0, o.gy || 0])); x.globalAlpha *= ga; x.fillStyle = x.grao; x.fillRect(bb[0] - 4, bb[1] - 4, bb[2] - bb[0] + 8, bb[3] - bb[1] + 8); }
    x.restore();
  }
  window.PAPEL = { P, mix, css, clamp, smooth, noise1, cut, toPath, bbox, oval, suave, capsula, folha, tela, sheet, LUZ, rng };
})();
