// cena.js: "O velho do parque". Tudo e funcao pura do tempo t. As folhas da arvore sao o tempo que acaba.
(function () {
  const S = STUDIO, { P, mix, css, clamp, smooth, cut, toPath, bbox, oval, suave, capsula, folha, tela, sheet, LUZ, rng } = PAPEL;
  const W = 1080, H = 1920, D = S.D, root = S.root;
  const [mainC, M] = tela(W, H), [bgC, B] = tela(W, H); root.appendChild(mainC);
  const seno = (t, hz, f) => Math.sin(2 * Math.PI * (t * hz + (f || 0)));
  // trilhos: valor entre chaves, com suavizacao
  const tr = (k, t) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const a = k[i - 1], b = k[i]; return a[1] + (b[1] - a[1]) * smooth(a[0], b[0], t); } return k[k.length - 1][1]; };
  const lin = (k, t) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const a = k[i - 1], b = k[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return k[k.length - 1][1]; };

  // ---------- luz: 0 manha, 1 dourada, 2 anoitecer, 3 noite (chaves do estilo barco-e-montanha) ----------
  let LT = 1;
  const lit = k => { const i = clamp(Math.floor(LT), 0, 2), f = LT - i; return mix(k[i], k[i + 1], f); };
  const C = {
    skyTop: [mix(P.cream, P.sage, 0.34), mix(P.rose, P.sand, 0.55), mix(P.rose, P.teal, 0.45), mix(P.teal, P.ink, 0.5)],
    skyMid: [mix(P.cream, P.sage, 0.16), mix(P.sand, P.cream, 0.3), mix(P.rose, P.sand, 0.2), mix(P.teal, P.ink, 0.36)],
    skyBot: [mix(P.cream, P.sage, 0.08), mix(P.cream, P.sand, 0.3), mix(P.cream, P.sand, 0.6), mix(P.teal, P.dsage, 0.4)],
    city: [mix(P.sage, P.cream, 0.62), mix(P.sand, P.rose, 0.26), mix(P.rose, P.teal, 0.3), mix(P.teal, P.sage, 0.3)],
    back: [mix(P.sage, P.cream, 0.3), mix(P.sage, P.sand, 0.45), mix(P.rose, P.dsage, 0.6), mix(P.teal, P.dsage, 0.35)],
    mid: [mix(P.sage, P.dsage, 0.3), mix(P.dsage, P.sand, 0.32), mix(P.dsage, P.rose, 0.2), mix(P.teal, P.dsage, 0.12)],
    grama: [mix(P.sage, P.dsage, 0.1), mix(P.sage, P.sand, 0.22), mix(P.dsage, P.sand, 0.12), mix(P.teal, P.dsage, 0.3)],
    chao: [mix(P.sand, P.cream, 0.4), mix(P.sand, P.cream, 0.15), mix(P.sand, P.teal, 0.3), mix(P.teal, P.sand, 0.2)],
    margem: [P.dsage, mix(P.dsage, P.teal, 0.4), mix(P.teal, P.ink, 0.3), mix(P.teal, P.ink, 0.6)],
    samam: [P.teal, mix(P.teal, P.ink, 0.25), mix(P.teal, P.ink, 0.55), mix(P.teal, P.ink, 0.78)],
    arvB: [mix(P.sage, P.dsage, 0.45), mix(P.dsage, P.sand, 0.25), mix(P.dsage, P.rose, 0.28), P.teal],
    arvM: [P.dsage, mix(P.dsage, P.teal, 0.3), mix(P.teal, P.rose, 0.12), mix(P.teal, P.ink, 0.3)],
    nuvem: [P.cream, mix(P.cream, P.sand, 0.4), mix(P.rose, P.cream, 0.5), mix(P.teal, P.cream, 0.4)],
    sol0: [P.sand, mix(P.sand, P.rose, 0.45), P.rose, P.rose], sol1: [mix(P.sand, P.cream, 0.5), mix(P.sand, P.rose, 0.12), mix(P.rose, P.sand, 0.45), mix(P.rose, P.sand, 0.45)],
    sol2: [P.cream, mix(P.cream, P.sand, 0.3), mix(P.cream, P.rose, 0.3), mix(P.cream, P.rose, 0.3)],
    tronco: [mix(P.ink, P.sand, 0.42), mix(P.ink, P.sand, 0.36), mix(P.ink, P.teal, 0.3), P.ink],
    rim: [P.cream, mix(P.cream, P.sand, 0.35), mix(P.rose, P.cream, 0.3), mix(P.cream, P.teal, 0.4)],
  };
  // cor propria de objetos e pessoas, banhada pela luz do momento
  const banho = c => { const g = smooth(0.5, 1.3, LT) * (1 - smooth(1.5, 2.1, LT)), d = smooth(1.3, 2.3, LT); return mix(mix(mix(c, P.sand, 0.1 * g), P.teal, 0.24 * d), P.rose, 0.1 * d); };

  // ---------- camera ----------
  const SEAT = 1170, CS = 0.8, XV = 385, XJ = 665, HEAD = SEAT - 320;
  const CORTE = { jovem1: 11.1, senhor1: 13.35, jovem2: 21.3, maos: 23.3, senhor2: 26.95, aberto: 29.7 };
  const cam = { x: 540, y: 960, z: 1 };
  function camera(t) {
    const e = (a, b) => S.seg(t, a, b - a, 'power2.inOut'), l = (a, b) => S.seg(t, a, b - a, 'sine.inOut'), set = (x, y, z) => { cam.x = x; cam.y = y; cam.z = z; };
    if (t < CORTE.jovem1) { const q = e(2.7, 4.2), r = l(4.2, 11.1); set(S.mix(540, 525, q), S.mix(960, 975, q), 1 + 0.02 * l(0, 2.7) + 0.48 * q + 0.08 * r); }
    else if (t < CORTE.senhor1) { const q = l(11.1, 13.35); set(648, 921, 2.5 + 0.1 * q); }
    else if (t < CORTE.jovem2) { const q = l(13.35, 21.3); set(S.mix(408, 400, q), 921, 2.3 + 0.55 * q); }
    else if (t < CORTE.maos) { const q = l(21.3, 23.3); set(640, 921, 2.45 + 0.1 * q); }
    else if (t < CORTE.aberto) { const q = l(26.95, 29.7); set(396, 921, 2.8 + 0.16 * q); }
    else { const q = l(31.5, 41.5), v = e(39.7, 43.0); set(S.mix(S.mix(540, 522, q), 526, v), S.mix(S.mix(960, 985, q), 1012, v), 1.0 + 0.3 * q + 0.75 * v); }
  }
  const camada = (x, par, dy) => { const k = 1 + (cam.z - 1) * par; x.setTransform(k, 0, 0, k, 540 - k * (540 + (cam.x - 540) * par), 960 - k * (960 + (cam.y - 960) * par) + (dy || 0) * k); return k; };

  // ---------- cenario ----------
  const faixa = (top, seed) => { const c = cut(top, seed, 12, 1.1, 2.4, false).concat([[top[top.length - 1][0], 2300], [top[0][0], 2300]]); return { p: toPath(c), bb: [top[0][0], bbox(c)[1], top[top.length - 1][0], 2000], top }; };
  const yOn = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const a = pts[i - 1], b = pts[i], f = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * f; } return pts[pts.length - 1][1]; };
  const onda = (x0, x1, y, amp, n, seed) => { const r = rng(seed); return suave(Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / (n - 1), y + (r() - 0.5) * 2 * amp]), 8, true); };
  const L = { back: faixa(onda(-300, 1400, 965, 26, 9, 5), 17), mid: faixa(onda(-300, 1400, 1020, 16, 10, 9), 23), grama: faixa(onda(-300, 1400, 1078, 9, 12, 13), 31), chao: faixa(onda(-300, 1400, 1285, 7, 9, 15), 37), margem: faixa(onda(-300, 1400, 1735, 26, 7, 19), 41) };
  const CIDADE = (() => { const r = rng(61), o = []; let x = -260; while (x < 1340) { const w = 60 + r() * 70, h = 70 + r() * 190 * (0.45 + 0.55 * Math.sin((x + 300) / 330) ** 2); const f = folha([[x, 1100], [x, 965 - h], [x + w, 965 - h + (r() - 0.5) * 6], [x + w, 1100]], 60 + o.length, 12, 0.6, 1.1);
    f.jan = []; for (let yy = 965 - h + 22; yy < 940; yy += 27) for (let xx = x + 14; xx < x + w - 14; xx += 22) if (r() < 0.6) f.jan.push([xx, yy, r()]); o.push(f); x += w + (r() < 0.3 ? 26 : 3); } return o; })();
  function arvore(tipo, h, seed) { const q = Math.max(4, h * 0.08), a = [cut([[-q / 2, 6], [q / 2, 6], [q / 2, -h * 0.4], [-q / 2, -h * 0.4]], seed, 6, 0.4, 0.6)];
    if (tipo === 0) for (let i = 0; i < 3; i++) { const b = -h * (0.18 + 0.24 * i), hw = h * (0.28 - 0.055 * i); a.push(cut([[-hw, b], [hw, b], [0, b - h * 0.44]], seed + i * 13, 7, 0.5, 0.8)); }
    else if (tipo === 1) a.push(cut(suave(Array.from({ length: 9 }, (_, i) => { const g = i / 9 * 6.283, e = 0.33 + (i % 2) * 0.05; return [Math.cos(g) * h * e, -h * 0.66 + Math.sin(g) * h * e]; }), 8), seed + 3, 8, 0.5, 1));
    else a.push(cut(oval(0, -h * 0.58, h * 0.17, h * 0.42), seed + 5, 7, 0.5, 0.9));
    const p = new Path2D(); a.forEach(c => toPath(c, p)); return { p, bb: [-h * 0.42, -h * 1.12, h * 0.42, 8] }; }
  const plantar = (l, top, seed) => l.map((d, i) => Object.assign(arvore(d[2], d[1], seed + i * 31), { x: d[0], y: yOn(top, d[0]) + d[1] * 0.1, h: d[1], f: (i * 0.37) % 1 }));
  const ARV = { back: plantar([[-40, 90, 1], [40, 110, 2], [130, 84, 1], [470, 92, 1], [560, 120, 0], [640, 88, 1], [800, 104, 2], [890, 96, 1], [1010, 118, 0], [1100, 90, 1]], L.back.top, 900),
    mid: plantar([[-60, 190, 1], [60, 230, 2], [160, 150, 1], [720, 140, 1], [860, 180, 2], [1040, 210, 1], [1150, 190, 0]], L.mid.top, 1200) };
  const nuvem = (s, cs, seed) => { const c = cs.map(q => [q[0] * s, -q[2] * s * 0.55 + q[1] * s, q[2] * s]), top = [], bot = []; let a = 1e9, b = -1e9; c.forEach(q => { a = Math.min(a, q[0] - q[2]); b = Math.max(b, q[0] + q[2]); });
    for (let x = a + 1; x < b - 1; x += 3) { let ty = 1e9; for (const q of c) { const dx = x - q[0]; if (Math.abs(dx) < q[2]) ty = Math.min(ty, q[1] - Math.sqrt(q[2] * q[2] - dx * dx)); } if (ty < 1e9) { top.push([x, Math.min(ty, 0)]); bot.push([x, 0]); } }
    return folha(top.concat(bot.reverse()), seed, 9, 0.8, 1.6); };
  const NUV = [Object.assign(nuvem(0.95, [[-130, 0, 58], [-55, -6, 88], [40, -2, 74], [118, 4, 52]], 700), { x: 200, y: 330, v: 5 }), Object.assign(nuvem(0.7, [[-90, 0, 50], [-20, -8, 78], [70, 0, 58]], 710), { x: 640, y: 690, v: 7 }), Object.assign(nuvem(0.6, [[-80, 0, 46], [0, -6, 70], [80, 2, 50], [140, 6, 36]], 720), { x: 60, y: 610, v: 9 })];
  const SOL = [104, 80, 57].map((r, i) => folha(oval(0, 0, r, r, 150), 800 + i, 9, 0.7, 1.4));
  const samambaia = (x0, x1, n, seed, dir) => { const r = rng(seed), p = new Path2D(); for (let j = 0; j < n; j++) { const bx = x0 + (x1 - x0) * (j + r() * 0.6) / n, hg = 150 + r() * 190, le = (r() - 0.5) * 150 + dir * 70, hw = 14 + r() * 11, a = [], b = [];
      for (let k = 0; k <= 16; k++) { const s = k / 16, cx = bx + le * s * s, cy = 1960 - s * hg, w = hw * Math.pow(1 - s, 0.85), tx = 2 * le * s, tl = Math.hypot(tx, hg); a.push([cx + hg / tl * w, cy + tx / tl * w]); b.push([cx - hg / tl * w, cy - tx / tl * w]); } toPath(cut(a.concat(b.reverse()), seed + j * 7, 8, 0.6, 1), p); } return { p, bb: [x0 - 120, 1560, x1 + 120, 1990] }; };
  const SAM = [[samambaia(-60, 300, 10, 1900, 1), 120], [samambaia(800, 1140, 10, 1950, -1), 980]];

  // poste
  const POSTE = { haste: folha([[-9, 0], [-6, -430], [6, -430], [9, 0]], 81, 10, 0.4, 0.8), pe: folha([[-24, 8], [-16, -34], [16, -34], [24, 8]], 82, 7, 0.4, 0.6), vidro: folha([[-24, -432], [-34, -500], [34, -500], [24, -432]], 83, 7, 0.4, 0.6), tampa: folha([[-46, -498], [0, -540], [46, -498]], 84, 7, 0.4, 0.6), halo: [130, 86].map((r, i) => folha(oval(0, -466, r, r, 100), 85 + i, 10, 0.7, 1.6)) };

  // banco
  const tabua = (x0, x1, y0, y1, s) => folha([[x0, y0], [x1, y0 + 2], [x1, y1], [x0, y1 - 1]], s, 14, 0.6, 1.2);
  const BANCO = { enc: [[-166, -128], [-116, -78], [-66, -28]].map((q, i) => tabua(212, 838, SEAT + q[0], SEAT + q[1], 140 + i)), ass: tabua(200, 850, SEAT + 4, SEAT + 34, 150), ass2: tabua(206, 844, SEAT - 16, SEAT + 6, 151), pes: [246, 804].map((x, i) => folha([[x - 13, SEAT - 176], [x + 13, SEAT - 176], [x + 15, SEAT + 178], [x - 15, SEAT + 178]], 160 + i, 10, 0.5, 0.9)) };

  // ---------- a arvore e as suas folhas ----------
  const galhos = [], pontas = [];
  { const r = rng(4242);
    const ramo = (x, y, a, len, w, n) => { const q = 5, pe = [], pd = []; let px = x, py = y, an = a; const cur = (r() - 0.5) * 0.5;
      for (let i = 0; i <= q; i++) { const u = i / q, ww = w * (1 - 0.55 * u) / 2; pe.push([px + Math.cos(an + 1.571) * ww, py + Math.sin(an + 1.571) * ww]); pd.push([px + Math.cos(an - 1.571) * ww, py + Math.sin(an - 1.571) * ww]);
        if (n <= 1 && i >= 1) pontas.push([px, py]); if (i < q) { an += cur / q + (r() - 0.5) * 0.12; px += Math.cos(an) * len / q; py += Math.sin(an) * len / q; } }
      galhos.push(pe.concat(pd.reverse())); if (n > 0) { const m = n > 1 ? 3 : 2; for (let i = 0; i < m; i++) ramo(px, py, an + (i - (m - 1) / 2) * (0.55 + r() * 0.3) + (r() - 0.5) * 0.25, len * (0.62 + r() * 0.18), w * 0.46, n - 1); } };
    galhos.push(suave([[888, 1130], [908, 980], [900, 820], [884, 690], [948, 690], [968, 820], [972, 980], [1004, 1130]], 8));
    ramo(905, 760, -2.62, 300, 40, 3); ramo(912, 710, -2.2, 260, 40, 3); ramo(918, 700, -1.62, 250, 40, 3); ramo(935, 720, -0.9, 210, 34, 2); }
  const TRONCO = (() => { const p = new Path2D(); const area = g => g.reduce((a, q, i) => { const n = g[(i + 1) % g.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0); galhos.forEach((g, i) => toPath(cut(area(g) < 0 ? g.slice().reverse() : g, 3000 + i, 9, 0.7, 1.3), p)); return { p, bb: [40, 60, 1300, 1140] }; })();
  const FOLHA = [0, 1, 2, 3].map(i => { const r = rng(5200 + i), w = 0.27 + r() * 0.08, a = suave([[0, -0.5], [w * 0.75, -0.24], [w, 0.04], [w * 0.62, 0.3], [0.02, 0.42], [-w * 0.62, 0.3], [-w, 0.02], [-w * 0.7, -0.26]].map(q => [q[0] * 100, q[1] * 100]), 6), c = cut(a, 5300 + i, 6, 0.8, 1.6);
    const v = new Path2D(); v.moveTo(0, -44); v.quadraticCurveTo(3, 0, 0, 60); [[-22, 12], [-4, 26], [14, 22]].forEach(q => { v.moveTo(1, q[0] + 12); v.lineTo(q[1] * w * 3.1, q[0] - 6); v.moveTo(1, q[0] + 12); v.lineTo(-q[1] * w * 3.1, q[0] - 6); });
    return { p: toPath(c), bb: bbox(c), v }; });
  const NF = 300, CHAO = SEAT + 180;
  const FOL = (() => { const r = rng(909), a = []; for (let i = 0; i < NF; i++) { const q = pontas[Math.floor(r() * pontas.length)], u = r();
      const cai = u < 0.10 ? 0.4 + 9 * r() : u < 0.72 ? 9 + 20 * r() : 29 + 9.6 * r();
      a.push({ x: q[0] + (r() - 0.5) * 66, y: q[1] + (r() - 0.5) * 58, s: 0.36 + r() * 0.24, rot: r() * 6.28, v: Math.floor(r() * 4), c: r(), cai, dur: 3.4 + r() * 2.2, vx: -60 - r() * 190, am: 26 + r() * 44, w: 0.35 + r() * 0.3, f: r(), yc: 1096 + r() * 330, giro: (r() - 0.5) * 5 }); }
    return a.sort((p, q) => p.s - q.s); })();
  const corFolha = c => c < 0.45 ? mix(P.rose, P.sand, c * 0.9) : c < 0.8 ? mix(P.rose, P.ink, (c - 0.45) * 0.5) : mix(P.sand, P.rose, 0.35);
  function pintaFolha(x, x0, y0, s, rot, f, cor, k, achata, alto) {
    x.save(); x.translate(x0, y0); if (achata !== undefined) x.scale(1, 1 - 0.55 * achata); x.rotate(rot); x.scale(s, s);
    x.globalAlpha *= 0.24; x.fillStyle = css(P.ink); x.save(); const g = alto || 1; x.rotate(-rot); x.translate(LUZ.dx * g / s, (LUZ.dy + 2) * g / s); x.rotate(rot); x.fill(f.p); x.restore(); x.globalAlpha /= 0.24;
    const c = banho(cor); x.fillStyle = css(mix(c, LUZ.rim, 0.4)); x.fill(f.p); x.save(); x.clip(f.p); x.translate(1.5, 3.5); x.fillStyle = css(c); x.fill(f.p); x.restore();
    x.strokeStyle = css(mix(c, P.ink, 0.28), 0.8); x.lineWidth = 2.6; x.lineCap = 'round'; x.stroke(f.v); x.restore();
  }
  function folhas(x, t, k, fase) { // fase 0: presas e no chao; 1: caindo
    FOL.forEach(l => { const q = (t - l.cai) / l.dur, cor = corFolha(l.c);
      if (q < 0) { if (fase === 0) { const b = 0.09 * seno(t, 0.45, l.f) + 0.05 * seno(t, 1.1, l.f * 3) + (q > -0.15 ? 0.25 * seno(t, 5, l.f) : 0); pintaFolha(x, l.x + 3 * seno(t, 0.3, l.f), l.y, l.s, l.rot + b, FOLHA[l.v], cor, k); } return; }
      const u = clamp(q, 0, 1), y = S.mix(l.y, l.yc, u * (0.72 + 0.28 * u)), sw = Math.sin(6.283 * (u * l.dur * l.w + l.f)) - Math.sin(6.283 * l.f), px = l.x + l.vx * u + l.am * sw * smooth(0, 0.15, u) * (1 - smooth(0.93, 1, u) * 0.12), rt = l.rot + l.giro * u + 0.5 * sw * (1 - u);
      if (q >= 1) { if (fase === 0 && l.yc > 1090) pintaFolha(x, px, l.yc, l.s * 0.94, rt, FOLHA[l.v], cor, k, 1); }
      else if (fase === 1) pintaFolha(x, px, y, l.s, rt, FOLHA[l.v], cor, k, smooth(0.9, 1, u), 1 + 0.5 * (1 - u)); }); }
  // a ultima folha
  const PU = pontas.reduce((a, q) => Math.hypot(q[0] - 545, q[1] - 640) < Math.hypot(a[0] - 545, a[1] - 640) ? q : a); const ULT = { x: PU[0], y: PU[1] + 20, cai: 39.9, dur: 3.1 }; const VIVA = mix([226, 118, 96], P.rose, 0.35);
  function ultima(x, t, k) { const u = clamp((t - ULT.cai) / ULT.dur, 0, 1), e = u * (0.66 + 0.34 * u), sw = Math.sin(u * 9.4) * (58 * (1 - smooth(0.12, 0.3, u)) + 15 + 14 * smooth(0.62, 0.8, u) * (1 - u) * 3), y = S.mix(ULT.y, SEAT - 34, e), rot = 0.5 + 0.12 * seno(t, 0.5) * (u ? 0 : 1) + (t > ULT.cai - 0.8 && !u ? 0.22 * seno(t, 4) : 0) + Math.sin(u * 9.4 + 0.8) * 0.75 * (1 - u) + 0.6 * u;
    pintaFolha(x, S.mix(ULT.x, 530, smooth(0, 0.32, u)) + sw * (u < 1 ? 1 : 0), y, 0.84, rot, FOLHA[1], mix(mix(P.rose, P.sand, 0.12), VIVA, smooth(33, 39, t)), k, 0.3 * smooth(0.93, 1, u), 1 + 0.8 * Math.sin(Math.PI * u)); }

  // ---------- gente passando ao fundo ----------
  const GENTE = { corpo: folha(suave([[-15, -96], [15, -96], [21, -60], [17, -34], [-17, -34], [-21, -60]], 6), 170, 7, 0.4, 0.7), cab: folha(oval(0, -114, 13, 15, 30), 171, 5, 0.3, 0.4), perna: folha(capsula(13, 44, 10), 172, 6, 0.3, 0.4), crianca: 0.62 };
  function pedestre(x, px, py, s, t, f, cor, k) { const a = 0.42 * Math.sin(6.283 * (t * 0.95 + f)); x.save(); x.translate(px, py - 2.5 * Math.abs(Math.cos(6.283 * (t * 0.95 + f))) * s); x.scale(s, s);
    [a, -a].forEach((q, i) => { x.save(); x.translate(i ? 5 : -5, -42); x.rotate(q); sheet(x, GENTE.perna, mix(cor, P.ink, 0.25), { k: k * s, ga: 0.4, rim: 1.2 }); x.restore(); });
    sheet(x, GENTE.corpo, cor, { k: k * s, rim: 1.6, ga: 0.5 }); sheet(x, GENTE.cab, mix(cor, P.ink, 0.12), { k: k * s, rim: 1.4, ga: 0.5 }); x.restore(); }
  const passaro = (s, fl) => { const w = Math.sin(fl) * s * 0.55, p = new Path2D(); p.moveTo(-s, w - s * 0.1); p.quadraticCurveTo(-s * 0.5, -s * 0.28 + w * 0.45, 0, s * 0.06); p.quadraticCurveTo(s * 0.5, -s * 0.28 + w * 0.45, s, w - s * 0.1); p.quadraticCurveTo(s * 0.5, -s * 0.06 + w * 0.5, s * 0.06, s * 0.3); p.lineTo(-s * 0.06, s * 0.3); p.quadraticCurveTo(-s * 0.5, -s * 0.06 + w * 0.5, -s, w - s * 0.1); return p; };

  // ---------- personagens (recorte articulado) ----------
  const PELE = { j: mix(mix(P.rose, P.ink, 0.44), P.sand, 0.16), s: mix(P.sand, P.rose, 0.5) };
  const ROUPA = { j: mix(P.cream, P.sand, 0.35), s: mix(P.teal, P.ink, 0.18) };
  const CALCA = { j: mix(P.teal, P.ink, 0.62), s: mix(P.sand, P.ink, 0.5) };
  const F = {
    tj: folha(suave([[-40, -300], [40, -300], [96, -272], [116, -214], [106, -110], [100, 14], [-100, 14], [-106, -110], [-116, -214], [-96, -272]], 8), 200, 10, 0.7, 1.4),
    ts: folha(suave([[-38, -296], [38, -296], [92, -262], [112, -200], [112, -90], [106, 16], [-106, 16], [-112, -90], [-112, -200], [-92, -262]], 8), 201, 10, 0.7, 1.4),
    capuz: folha(suave([[-84, -262], [-70, -316], [0, -338], [70, -316], [84, -262], [0, -238]], 8), 202, 9, 0.6, 1.2), gola: folha(suave([[-46, -304], [0, -268], [46, -304], [58, -276], [0, -232], [-58, -276]], 6), 203, 8, 0.5, 0.9),
    camisa: folha([[-34, -304], [34, -304], [0, -168]], 204, 8, 0.5, 0.9), colE: folha([[-40, -308], [-4, -274], [-30, -238], [-54, -286]], 205, 7, 0.5, 0.7), colD: folha([[40, -308], [4, -274], [30, -238], [54, -286]], 206, 7, 0.5, 0.7),
    pesc: folha([[-34, -350], [34, -350], [38, -282], [0, -262], [-38, -282]], 207, 8, 0.5, 0.8),
    braco: folha(capsula(56, 100, 48), 210, 8, 0.6, 1), ante: folha(capsula(48, 100, 40), 211, 8, 0.6, 1), coxa: folha(capsula(80, 100, 72), 212, 9, 0.6, 1), canela: folha(capsula(62, 100, 46), 213, 8, 0.6, 1),
    mao: folha(suave([[-18, -20], [6, -24], [21, -8], [22, 16], [8, 29], [-12, 27], [-22, 8]], 7), 214, 6, 0.4, 0.7), dedo: folha(capsula(12, 30, 11), 215, 5, 0.3, 0.3), sapJ: folha(suave([[-30, 0], [-26, -26], [0, -34], [26, -26], [32, 0], [28, 9], [-28, 9]], 6), 216, 7, 0.4, 0.7),
    fone: folha(suave([[-35, -60], [0, -64], [35, -60], [37, 0], [35, 60], [0, 64], [-35, 60], [-37, 0]], 5), 217, 8, 0.3, 0.4),
    cabJ: folha(suave([[0, -112], [58, -96], [90, -44], [90, 18], [68, 74], [28, 108], [-28, 108], [-68, 74], [-90, 18], [-90, -44], [-58, -96]], 8), 220, 9, 0.6, 1.1),
    cabS: folha(suave([[0, -110], [58, -94], [89, -44], [91, 20], [74, 74], [34, 106], [-34, 106], [-74, 74], [-91, 20], [-89, -44], [-58, -94]], 8), 221, 9, 0.6, 1.1),
    orelha: folha(suave([[-4, -24], [15, -20], [19, 2], [9, 24], [-6, 20]], 6), 222, 6, 0.4, 0.6),
    cabelo: folha((() => { const o = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * 1.03 - i / 26 * Math.PI * 1.06, b = i % 2 ? 1.09 : 1.0; o.push([Math.cos(a) * 99 * b, -34 - Math.sin(a) * 96 * b]); } return suave(o.concat([[84, -46], [62, -66], [30, -62], [0, -70], [-32, -62], [-62, -66], [-84, -46]]), 5); })(), 223, 7, 0.7, 0.9),
    lado: folha(suave([[-10, -30], [8, -34], [10, 8], [0, 26], [-10, 8]], 6), 224, 6, 0.4, 0.5),
    boina: folha(suave([[-104, -58], [-110, -98], [-66, -142], [4, -154], [76, -138], [112, -94], [104, -58], [50, -66], [0, -70], [-50, -66]], 8), 225, 9, 0.7, 1.3), aba: folha(suave([[-86, -64], [0, -80], [86, -64], [78, -44], [0, -56], [-78, -44]], 8), 226, 8, 0.5, 0.8),
    tufo: folha(suave([[-14, -40], [12, -38], [17, -6], [10, 28], [-8, 34], [-17, 0]], 6), 227, 6, 0.8, 1),
    barba: folha(suave([[-91, 4], [-78, 22], [-54, 34], [-30, 32], [0, 36], [30, 32], [54, 34], [78, 22], [91, 4], [90, 56], [66, 104], [24, 132], [-24, 132], [-66, 104], [-90, 56]], 7), 228, 7, 1.1, 1.4),
    bigE: folha(suave([[4, 30], [-20, 28], [-46, 44], [-62, 62], [-34, 60], [-8, 52], [4, 48]], 6), 229, 6, 0.6, 0.7), bigD: folha(suave([[-4, 30], [20, 28], [46, 44], [62, 62], [34, 60], [8, 52], [-4, 48]], 6), 230, 6, 0.6, 0.7),
    sobJ: folha(suave([[-24, 4], [-10, -7], [16, -6], [25, 3], [10, 5], [-10, 7]], 5), 231, 5, 0.4, 0.4), sobS: folha(suave([[-28, 6], [-14, -11], [14, -11], [30, 4], [14, 8], [-12, 9]], 5), 232, 5, 1, 0.8),
    narJ: folha(suave([[-6, -26], [6, -26], [13, 14], [19, 26], [0, 33], [-19, 26], [-13, 14]], 5), 233, 6, 0.4, 0.5), narS: folha(suave([[-7, -28], [7, -28], [16, 10], [25, 26], [0, 38], [-25, 26], [-16, 10]], 5), 234, 6, 0.4, 0.6),
  };
  const beng = { p: folha(suave([[-6, 0], [-6, -300], [-2, -334], [26, -352], [54, -334], [58, -306], [46, -304], [40, -326], [26, -338], [12, -326], [7, -300], [6, 0]], 5), 240, 9, 0.4, 0.6) };

  const osso = (x, f, p0, p1, cor, o) => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy); x.save(); x.translate(p0[0], p0[1]); x.rotate(Math.atan2(dy, dx) - Math.PI / 2); x.translate(0, -22); x.scale(1, (l + 44) / 100); sheet(x, f, cor, o); x.restore(); };
  const risco = (x, pts, cor, w) => { x.strokeStyle = cor; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) x.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else pts.slice(1).forEach(p => x.lineTo(p[0], p[1])); x.stroke(); };

  function cabeca(x, w, e, k) {
    const s = w === 's', pele = banho(PELE[w]), hx = e.hx, hy = e.hy, tr = css(mix(pele, P.ink, 0.42)), o = q => Object.assign({ k, blur: 9 }, q), branco = banho(mix(P.cream, P.sage, 0.1)), escuro = banho(mix(P.ink, P.teal, 0.12));
    const orelha = lado => { x.save(); x.translate(lado * (87 - 13 * Math.abs(hx)), 6 - hy * 8); x.scale(lado, 1); sheet(x, F.orelha, mix(pele, P.ink, 0.07), o({ blur: 5 })); risco(x, [[4, -12], [12, 0], [4, 12]], css(mix(pele, P.ink, 0.3)), 2.6); x.restore(); };
    const perto = hx >= 0 ? -1 : 1; orelha(-perto);
    sheet(x, s ? F.cabS : F.cabJ, pele, o({ blur: 14, gx: 40, sh: 0.3 })); orelha(perto);
    const fx = hx * 25, fy = hy * 15;
    // bochechas e rugas
    x.save(); x.clip((s ? F.cabS : F.cabJ).p); x.fillStyle = css(mix(pele, P.rose, 0.5), s ? 0.34 : 0.16); [-52, 52].forEach(q => { x.beginPath(); x.ellipse(q + fx * 1.1, 30 + fy - e.sor * 5, 21, 15, 0, 0, 7); x.fill(); });
    if (s) { const c = css(mix(pele, P.ink, 0.3), 0.75);
      [[-34, 0], [-44, 3]].forEach((q, i) => risco(x, [[-36 + fx + i * 6, q[0] - 8 + fy], [fx, q[0] - 15 + fy + i * 2], [36 + fx - i * 6, q[0] - 8 + fy]], c, 2.2));
      [-1, 1].forEach(l => { [0, 1, 2].forEach(i => risco(x, [[l * 58 + fx, -10 + i * 8 + fy], [l * 66 + fx, -11 + i * 10 + fy], [l * (74 + 3 * e.sor) + fx, -18 + i * 14 + fy]], c, 2)); risco(x, [[l * 20 + fx, 12 + fy], [l * 34 + fx, 19 + fy], [l * 50 + fx, 11 + fy]], c, 2.2); risco(x, [[l * 27 + fx, 26 + fy], [l * (45 + 3 * e.sor) + fx, 36 + fy], [l * 50 + fx, 54 + fy]], c, 2.6); }); }
    x.restore();
    // cabelo
    if (s) { [-1, 1].forEach(l => { x.save(); x.translate(l * (86 - 9 * Math.abs(hx)) + (l === perto ? 0 : hx * 2), -18); x.scale(l, 1); sheet(x, F.tufo, branco, o({ blur: 5 })); x.restore(); }); }
    else { [-1, 1].forEach(l => { x.save(); x.translate(l * 84, -28); sheet(x, F.lado, mix(escuro, pele, 0.35), o({ blur: 3, sh: 0.1 })); x.restore(); }); }
    if (s) { x.save(); x.translate(hx * 5, hy * 3); sheet(x, F.barba, branco, o({ blur: 9, gx: 90 })); x.restore(); }
    // olhos
    [-1, 1].forEach(l => { const ex = l * 34 + fx * 1.05 - (l * hx > 0 ? hx * 4 : 0), ey = -6 + fy, lid = clamp(e.lid, 0, 1), sx = l * hx > 0 ? 1 - 0.16 * Math.abs(hx) : 1;
      x.save(); x.translate(ex, ey); x.scale(sx, 1); x.beginPath(); x.ellipse(0, 0, 18, 13, 0, 0, 7); x.fillStyle = css(banho(P.cream)); x.fill(); x.save(); x.clip();
      x.fillStyle = css(P.ink); x.beginPath(); x.arc(e.gx * 7, e.gy * 5, 8.6, 0, 7); x.fill(); x.fillStyle = css(P.cream, 0.95); x.beginPath(); x.arc(e.gx * 7 - 3, e.gy * 5 - 3.4, 2.5, 0, 7); x.fill();
      const yl = -14 + 27 * lid; x.fillStyle = css(mix(pele, P.ink, 0.08)); x.beginPath(); x.moveTo(-22, -20); x.lineTo(22, -20); x.lineTo(22, yl); x.quadraticCurveTo(0, yl + 5 * (lid - 0.35), -22, yl); x.fill(); x.restore();
      const yb = -14 + 27 * lid, ab = Math.sqrt(Math.max(0, 1 - (yb / 14) ** 2)) * 18 + 2; risco(x, [[-ab, yb + 1.5], [0, yb + 5 * (lid - 0.35) * 1.2 - (lid < 0.4 ? 4 : 0)], [ab, yb + 1.5]], css(P.ink), s ? 3.2 : 4); x.restore();
      x.save(); x.translate(ex + (s ? 0 : 1) * l, ey - 27 - e.sob * 8); x.scale(l * sx, 1); x.rotate(e.ang * 0.25 + (s ? 0.08 : 0)); sheet(x, s ? F.sobS : F.sobJ, s ? branco : escuro, o({ blur: 4, rim: 1.4, sh: 0.2 })); x.restore(); });
    // boca
    { const bx = fx * 1.05, by = (s ? 62 : 62) + fy, a = clamp(e.boca, 0, 1), lw = (s ? 25 : 27) + e.sor * 6 - a * 4, up = -e.sor * 7, h = 3 + a * (s ? 21 : 23);
      if (a > 0.07) { x.beginPath(); x.moveTo(bx - lw, by + up); x.quadraticCurveTo(bx, by - 5 - a * 3 + e.sor * 4, bx + lw, by + up); x.quadraticCurveTo(bx + lw * 0.55, by + h, bx, by + h); x.quadraticCurveTo(bx - lw * 0.55, by + h, bx - lw, by + up); x.closePath(); x.fillStyle = css(mix(P.ink, P.rose, 0.22)); x.fill(); x.save(); x.clip(); x.fillStyle = css(banho(P.cream), 0.92); x.fillRect(bx - 17, by - 9, 34, 9 + a * 2); x.fillStyle = css(mix(P.rose, P.ink, 0.2)); x.beginPath(); x.ellipse(bx, by + h + 2, 15, 8, 0, 0, 7); x.fill(); x.restore();
        risco(x, [[bx - lw * 0.6, by + h + 2], [bx, by + h + 5], [bx + lw * 0.6, by + h + 2]], css(mix(pele, P.rose, 0.5)), 4); }
      else { risco(x, [[bx - lw, by + up], [bx, by + 3 + e.sor * 7], [bx + lw, by + up]], tr, 4.6); if (!s) risco(x, [[bx - 11, by + 13], [bx, by + 16], [bx + 11, by + 13]], css(mix(pele, P.ink, 0.2)), 3.4); } }
    if (s) { x.save(); x.translate(fx * 1.1, fy - e.sor * 2.4 - clamp(e.boca, 0, 1) * 2); x.save(); x.rotate(0.07 * e.sor); sheet(x, F.bigE, branco, o({ blur: 5 })); x.restore(); x.save(); x.rotate(-0.07 * e.sor); sheet(x, F.bigD, branco, o({ blur: 5 })); x.restore(); x.restore(); }
    x.save(); x.translate(hx * 35, 4 + fy); sheet(x, s ? F.narS : F.narJ, mix(pele, s ? P.rose : P.ink, s ? 0.2 : 0.1), o({ blur: 6, sh: 0.24 })); x.restore();
    // cabelo de cima / boina
    if (s) { x.save(); x.translate(hx * 7, hy * 7); sheet(x, F.boina, banho(mix(P.dsage, P.ink, 0.3)), o({ blur: 10, gx: 200 })); x.translate(hx * 9, hy * 5); sheet(x, F.aba, banho(mix(P.dsage, P.ink, 0.46)), o({ blur: 7, sh: 0.34 })); x.restore(); }
    else { x.save(); x.translate(hx * 6, hy * 9); sheet(x, F.cabelo, escuro, o({ blur: 9, rimA: 0.26 })); x.restore(); }
  }

  function pessoa(x, w, wx, e, t, z) {
    const s = w === 's', k = z * CS, pele = banho(PELE[w]), rp = banho(ROUPA[w]), cl = banho(CALCA[w]), o = q => Object.assign({ k }, q), alto = (1 - e.senta) * 128, resp = e.resp;
    x.save(); x.translate(wx, SEAT); x.scale(CS, CS);
    // sombra no chao
    x.save(); x.translate(LUZ.dx * 3, 218); x.scale(150, 17); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, css(P.ink, 0.3)); g.addColorStop(1, css(P.ink, 0)); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore();
    if (s) { x.save(); x.translate(e.beng[0], e.beng[1]); x.rotate(e.beng[2]); sheet(x, beng.p, banho(mix(P.sand, P.ink, 0.62)), o({ rim: 1.6 })); x.restore(); }
    // pernas
    [-1, 1].forEach(l => { const ps = e.passo * l, quad = [l * 44, -alto], joelho = [l * S.mix(46, 60, e.senta) + ps * 17, S.mix(46, 34, e.senta) - Math.max(0, ps) * 16], pe = [l * S.mix(44, 58, e.senta) + ps * 40, 206 - Math.max(0, e.ergue * l) * 24];
      osso(x, F.canela, joelho, pe, mix(cl, P.ink, 0.08), o({ gx: 30 })); x.save(); x.translate(pe[0] + (e.senta < 1 ? 8 * (1 - e.senta) : 0), pe[1] + 10); sheet(x, F.sapJ, s ? banho(mix(P.ink, P.sand, 0.14)) : banho(P.cream), o({ rim: 2 })); if (!s) risco(x, [[-28, 1], [0, 3], [29, 1]], css(banho(mix(P.teal, P.ink, 0.2))), 3); x.restore();
      osso(x, F.coxa, [quad[0], quad[1] - 2], [joelho[0], joelho[1]], cl, o({ gx: 70, blur: 12 })); });
    x.translate(0, -alto - e.bob); x.rotate(e.incl);
    x.save(); x.translate(0, -resp * 5); x.scale(1 + resp * 0.018, 1 + resp * 0.018);
    if (!s) sheet(x, F.capuz, mix(rp, P.ink, 0.16), o({ blur: 8 }));
    // tronco e bracos: mangas atras do tronco, antebracos na frente
    const ombro = l => [l * 92, -232 - resp * 4], cot = l => e.cot[l < 0 ? 0 : 1], mao = l => e.mao[l < 0 ? 0 : 1];
    sheet(x, s ? F.ts : F.tj, rp, o({ blur: 16, gx: 10, grad: [-300, 20] }));
    x.save(); x.translate(0, 0); sheet(x, F.pesc, mix(pele, P.ink, 0.12), o({ blur: 4, sh: 0.1 })); x.restore();
    if (s) { sheet(x, F.camisa, banho(P.cream), o({ blur: 4, sh: 0.2 })); sheet(x, F.colE, banho(P.cream), o({ blur: 5 })); sheet(x, F.colD, banho(P.cream), o({ blur: 5 })); const lc = css(mix(rp, P.ink, 0.35)); risco(x, [[0, -168], [1, -80], [0, 12]], lc, 3); x.fillStyle = css(banho(P.sand)); [-140, -92, -44].forEach(q => { x.beginPath(); x.arc(10, q, 5.4, 0, 7); x.fill(); }); }
    else { sheet(x, F.gola, mix(rp, P.ink, 0.07), o({ blur: 6 })); const c = css(mix(rp, P.ink, 0.3)); risco(x, [[-20, -244], [-24, -210], [-19, -182]], c, 3.6); risco(x, [[20, -244], [25, -206], [21, -174]], c, 3.6); risco(x, [[-62, 4], [-46, -72], [-30, -78]], css(mix(rp, P.ink, 0.22)), 3); risco(x, [[62, 4], [46, -72], [30, -78]], css(mix(rp, P.ink, 0.22)), 3); }
    [-1, 1].forEach(l => osso(x, F.braco, ombro(l), cot(l), mix(rp, P.ink, 0.05), o({ gx: 50, blur: 9 })));
    if (!s) { x.save(); x.translate(e.fone[0], e.fone[1]); x.rotate(e.fone[2]); x.scale(1, e.fone[3]); sheet(x, F.fone, banho(mix(P.ink, P.teal, 0.2)), o({ blur: 10, rimA: 0.35, ga: 0.35 })); x.fillStyle = css(P.ink); x.beginPath(); x.arc(-18, -44, 7.5, 0, 7); x.arc(-18, -25, 5, 0, 7); x.fill(); x.fillStyle = css(P.cream, 0.4); x.beginPath(); x.arc(-20, -46, 2.2, 0, 7); x.fill(); x.restore(); }
    [-1, 1].forEach(l => { const m = mao(l); osso(x, F.ante, cot(l), m, rp, o({ gx: 90, blur: 9 })); x.save(); x.translate(m[0], m[1]); x.scale(l, 1); x.rotate(e.mrot); sheet(x, F.mao, pele, o({ blur: 6, rim: 2 })); if (!s && e.fone[3] > 0.7) [0, 1, 2].forEach(i => { x.save(); x.translate(-20, -13 + i * 13); x.rotate(1.35); sheet(x, F.dedo, pele, o({ blur: 3, rim: 1.4 })); x.restore(); }); else { const c = css(mix(pele, P.ink, 0.3)); [-8, 1, 10].forEach(q => risco(x, [[q, 8], [q + 1, 16], [q, 25]], c, 2)); } x.restore(); });
    x.restore();
    x.translate(0, -400 - resp * 11 + e.hy * 5); x.rotate(e.cab); cabeca(x, w, e, k); x.restore();
  }

  const PISCA = { j: [1.9, 4.9, 7.4, 10.4, 12.7, 21.9, 31.4, 35.1, 38.2, 42.3], s: [2.4, 6.3, 9.6, 12.2, 17.9, 20.4, 28.3, 32.1, 36.2, 41.6] };
  const pisca = (w, t) => Math.max(0, ...PISCA[w].map(q => 1 - Math.abs(t - q - 0.07) / 0.09));
  const boca = (w, t) => { const a = BOCA[w], q = t * 30, i = Math.floor(q); return S.mix(a[i] || 0, a[i + 1] || 0, q - i); };
  function estadoSenhor(t) {
    const and = clamp(t / 2.55, 0, 1), senta = S.seg(t, 2.55, 0.75, 'power2.inOut'), x = S.mix(96, XV, and * (1 - 0.12 * (1 - and))), pas = Math.sin(Math.PI * t / 0.52 - 0.3) * (1 - smooth(2.3, 2.6, t)), olha = smooth(25.0, 25.6, t) * (1 - smooth(28.75, 29.5, t));
    const mv = lin([[0, 0], [2.55, 0], [3.3, 1]], t), resp = 0.16 * seno(t, 0.24) + tr([[13.8, 0], [14.7, 1.5], [15.0, 1.5], [15.9, -0.25], [16.6, 0]], t);
    const hx = tr([[0, 0.8], [2.8, 0.75], [3.5, 0.15], [4.2, 0.5], [6.6, 0.25], [8.2, 0.3], [8.7, 0.75], [11, 0.7], [13.35, 0.62], [13.8, 0.62], [14.3, 0.35], [15.4, 0.35], [16.1, 0.62], [18.0, 0.3], [18.9, 0.1], [20.2, 0.55], [23.3, 0.5], [26.9, 0.08], [28.7, 0.08], [29.5, -0.32], [38.8, -0.3], [40.2, 0.62], [44, 0.6]], t);
    const hy = tr([[0, 0.1], [3.3, 0.25], [3.8, 0], [13.9, 0], [14.6, -0.35], [15.6, 0.12], [16.2, 0], [23.2, 0], [26.9, 0.95], [28.7, 0.95], [29.5, -0.2], [39.5, -0.1], [41, 0.1]], t);
    const b = boca('s', t);
    return { x, e: { hx, hy, lid: clamp(tr([[0, 0.16], [13.9, 0.16], [14.5, 0.92], [15.2, 0.92], [15.7, 0.24], [18, 0.16], [23, 0.16], [26.9, 0.62], [28.7, 0.62], [29.4, 0.14], [44, 0.2]], t) + pisca('s', t), 0, 1), gx: tr([[0, 0.5], [3.4, 0.4], [18, 0.6], [18.8, -0.5], [20.2, 0.6], [26.9, 0], [29.3, -0.5], [39, -0.5], [40, 0.7]], t), gy: tr([[0, 0.2], [23, 0], [26.9, 0.9], [28.7, 0.9], [29.4, -0.2]], t),
      sob: tr([[0, 0], [8.6, 0], [9.0, 0.8], [10.6, 0.2], [14.6, 0.5], [15.6, 0], [18.4, 0.6], [21, 0.2], [27, -0.2], [29.4, 0.3], [44, 0.4]], t) + b * 0.25, ang: tr([[0, 0.1], [26.9, 0.1], [27.2, 0.75], [29, 0.6], [30, 0.35], [40, 0.1]], t), sor: tr([[0, 0.15], [9, 0.1], [15.2, 0], [15.95, 1], [17.2, 0.75], [20.5, 0.4], [22, 0.1], [26.9, 0], [31, 0.05], [39.6, 0.1], [40.8, 0.85]], t) * (1 - 0.35 * b), boca: b,
      senta, resp, bob: 7 * Math.abs(pas) * (1 - senta), passo: pas * (1 - senta), ergue: Math.cos(Math.PI * t / 0.52 - 0.3) * (1 - smooth(2.2, 2.5, t)), incl: 0.05 * (1 - senta) + 0.03 * pas * (1 - senta) + 0.004 * seno(t, 0.17), cab: 0.03 * hx + 0.012 * seno(t, 0.21, 0.3) + 0.02 * b * seno(t, 0.7),
      beng: [S.mix(-128 + 26 * Math.cos(Math.PI * t / 0.52), -150, mv), 214 - (1 - mv) * 8 * Math.max(0, Math.sin(Math.PI * t / 0.52)), S.mix(-0.02 + 0.07 * Math.cos(Math.PI * t / 0.52), 0.1, mv)],
      cot: [[S.mix(-136, -134, senta), S.mix(-140, -112 - resp * 5, senta)], [S.mix(126, 132, senta) - 16 * pas * (1 - senta), S.mix(-126, -112 - resp * 5, senta)]], mao: [[S.mix(-116, S.mix(-54, -40, olha), senta), S.mix(-70, S.mix(-6, -84, olha), senta)], [S.mix(118 - 40 * pas, S.mix(54, 40, olha), senta), S.mix(-28, S.mix(-6, -84, olha), senta)]], mrot: 0 } };
  }
  function estadoJovem(t) {
    const b = boca('j', t), hy = tr([[0, 0.95], [2.6, 0.95], [3.1, 0.1], [3.6, 0.1], [5.2, 0.05], [5.9, 0.85], [8.3, 0.85], [9.2, 0.1], [10.9, 0.1], [11.15, 0.3], [11.9, 0.6], [13.3, 0.95], [21.3, 0.05], [23.3, 0], [29.7, 0.75], [33.2, 0.7], [34.2, 0], [37.4, 0], [38.6, -0.25], [40.3, -0.2], [40.9, 0.5], [41.6, 0], [42.6, 0.05], [43.3, 0.62], [45, 0.62]], t), baixa = S.seg(t, 40.5, 1.1, 'power2.inOut'), meio = smooth(20.8, 21.2, t) * (1 - baixa);
    const hx = tr([[0, 0.05], [2.6, 0.05], [3.1, -0.6], [3.6, -0.6], [5.2, -0.65], [5.9, -0.05], [8.3, -0.05], [9.2, -0.7], [10.9, -0.7], [11.15, -0.45], [12.4, -0.12], [21.3, -0.62], [23.3, -0.66], [29.7, -0.1], [33.2, -0.1], [34.2, -0.7], [37.4, -0.66], [38.6, -0.35], [40.4, -0.3], [40.9, 0], [42.2, -0.6], [45, -0.6]], t), resp = 0.18 * seno(t, 0.27, 0.4) + tr([[42, 0], [42.9, 0.8], [43.8, 0]], t);
    const m0 = [[-34, -118], [34, -122]], m1 = [[-52, -6], [40, -14]], dy = 18 * meio;
    return { x: XJ, e: { hx, hy, lid: clamp(0.07 + 0.52 * Math.max(0, hy) + tr([[11, 0], [12, 0.12], [13.3, 0.12]], t) + pisca('j', t), 0, 1), gx: clamp(hx * 0.9, -1, 1), gy: clamp(hy, -0.4, 1), sob: tr([[0, 0], [3.1, 0.7], [3.9, 0.5], [6, 0], [11, 0.3], [12, 0], [21.3, 0.9], [23.3, 0.7], [30, 0.1], [35, 0.5], [44, 0.5]], t) + b * 0.3, ang: tr([[0, 0.05], [5, 0.2], [8, 0.4], [11.2, 0.5], [13.3, 0.8], [21.3, 0.25], [30, 0.5], [36, 0.55], [42, 0.35]], t), sor: tr([[0, 0], [11, -0.1], [12.8, -0.55], [21.3, 0], [30, -0.35], [41, -0.2], [42.6, 0.35]], t), boca: b,
      senta: 1, resp, bob: 0, passo: 0, ergue: 0, incl: 0.006 * seno(t, 0.19, 0.6), cab: 0.045 * hx + 0.014 * seno(t, 0.23) + 0.02 * b * seno(t, 0.9), beng: [0, 0, 0],
      cot: [[-126, S.mix(-104, -108, baixa) + dy * 0.3], [126, S.mix(-106, -108, baixa) + dy * 0.3]], mao: [0, 1].map(i => [S.mix(m0[i][0], m1[i][0], baixa), S.mix(m0[i][1], m1[i][1], baixa) + dy]), mrot: 0, fone: [S.mix(0, 34, baixa), S.mix(-146, -34, baixa) + dy + 1.5 * seno(t, 0.8), S.mix(0.03 * seno(t, 0.31), 0.25, baixa), S.mix(1, 0.42, baixa)] } };
  }

  // ---------- plano das maos ----------
  const HD = { palma: folha(suave([[-104, 150], [-118, 40], [-112, -70], [-74, -118], [0, -128], [76, -116], [110, -66], [112, 30], [84, 150]], 9), 400, 11, 0.8, 1.8), ded: [[-78, -78, 60, 200, -0.17], [-26, -98, 63, 236, -0.05], [30, -96, 61, 220, 0.06], [80, -72, 54, 172, 0.19]].map((q, i) => Object.assign(folha(capsula(q[2] * 0.86, q[3], q[2]), 410 + i, 9, 0.7, 1.4), { q })), dedao: folha(capsula(60, 200, 78), 420, 9, 0.7, 1.4), monte: folha(suave([[-104, 118], [-122, 40], [-92, -16], [-48, 0], [-22, 60], [-44, 128]], 8), 421, 10, 0.7, 1.4), punho: folha([[-92, 120], [86, 120], [92, 330], [-100, 330]], 422, 11, 0.7, 1.4), manga: folha([[-132, 236], [124, 230], [168, 900], [-190, 900]], 423, 14, 0.9, 2), barra: folha([[-138, 222], [130, 216], [136, 286], [-146, 292]], 424, 12, 0.8, 1.6), camisa: folha([[-118, 196], [112, 192], [116, 250], [-122, 254]], 425, 12, 0.8, 1.4), anel: folha([[-33, -8], [33, -8], [33, 10], [-33, 10]], 426, 7, 0.3, 0.6),
    coxas: [folha(suave([[-160, 900], [60, 780], [430, 800], [560, 960], [530, 2100], [-200, 2100]], 9), 430, 14, 1, 2.4), folha(suave([[1240, 900], [1020, 780], [650, 800], [520, 960], [550, 2100], [1280, 2100]], 9), 431, 14, 1, 2.4)] };
  const RUGAS = (() => { const r = rng(77), o = []; for (let i = 0; i < 26; i++) { const x = -88 + r() * 170, y = -92 + r() * 220, a = -0.5 + r() * 1.0 + (i % 3 ? 0 : 1.2), l = 14 + r() * 34; o.push([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 1.4 + r() * 1.3]); } return o; })();
  function mao(x, cx, cy, l, t, k, fecha) {
    const pele = banho(mix(P.sand, P.rose, 0.46)), c = a => css(mix(pele, P.ink, a)), o = q => Object.assign({ k, blur: 16, rim: 3.4 }, q), tre = 0.006 * seno(t, 6.1, l) + 0.004 * seno(t, 8.7, l * 0.3);
    x.save(); x.translate(cx, cy); x.scale(l * 1.18, 1.18); x.rotate(0.13 + tre);
    sheet(x, HD.punho, pele, o({ sh: 0.1 })); sheet(x, HD.camisa, banho(P.cream), o()); sheet(x, HD.manga, banho(ROUPA.s), o({ gx: 40 })); sheet(x, HD.barra, banho(mix(ROUPA.s, P.ink, 0.16)), o());
    HD.ded.forEach((f, i) => { const q = f.q, esc = 1 - fecha * (0.2 + 0.03 * i); x.save(); x.translate(q[0], q[1] + 24); x.rotate(q[4] + 0.012 * seno(t, 5.3, i * 0.21)); x.scale(1, esc); x.translate(0, -q[3]); sheet(x, f, mix(pele, P.ink, 0.015 * i), o({ gx: i * 60 }));
      [0.33, 0.62].forEach(u => { const y = q[3] * u, w = q[2] * 0.4; risco(x, [[-w, y], [0, y + 6], [w, y - 1]], c(0.36), 3.4); risco(x, [[-w * 0.8, y + 10], [0, y + 14], [w * 0.7, y + 8]], c(0.24), 2.2); risco(x, [[-w * 0.6, y - 9], [0, y - 5], [w * 0.7, y - 10]], c(0.2), 1.8); });
      [0.1, 0.16, 0.45, 0.5].forEach((u, j) => risco(x, [[-q[2] * 0.2 + j * 3, q[3] * u], [0, q[3] * u + 3], [q[2] * 0.22, q[3] * u]], c(0.15), 1.5));
      if (l < 0 && i === 2) { x.save(); x.translate(0, q[3] * 0.82); sheet(x, HD.anel, banho(mix(P.sand, P.cream, 0.25)), { k, blur: 5, rim: 3, rimA: 0.9, sh: 0.4 }); x.restore(); } x.restore(); });
    sheet(x, HD.palma, pele, o({ blur: 12, sh: 0.18, gx: 120 })); x.save(); x.clip(HD.palma.p); RUGAS.forEach(r => risco(x, [[r[0], r[1]], [r[2], r[3]]], c(0.17), r[4]));
    risco(x, [[104, -34], [20, 10], [-62, -84]], c(0.42), 4.4); risco(x, [[88, 34], [6, 8], [-100, -28]], c(0.4), 4.2); x.restore();
    x.save(); x.translate(-96, 66); x.rotate(-0.78 + fecha * 0.3); x.translate(0, -178); sheet(x, HD.dedao, pele, o({ gx: 300 })); [0.38, 0.44].forEach((u, i) => risco(x, [[-24, 200 * u], [0, 200 * u + 6], [25, 200 * u - 2]], c(0.34 - i * 0.12), 3 - i)); x.restore();
    sheet(x, HD.monte, mix(pele, P.rose, 0.07), o({ sh: 0.12, blur: 8 })); risco(x, [[-52, -8], [4, 40], [-34, 142]], c(0.44), 4.6); risco(x, [[-96, 40], [-76, 48], [-60, 66]], c(0.18), 2); risco(x, [[-100, 66], [-80, 74], [-66, 92]], c(0.18), 2);
    [132, 142].forEach((y, i) => risco(x, [[-84, y], [0, y + 9], [74, y - 2]], c(0.32 - i * 0.1), 3)); x.restore();
  }
  function planoMaos(x, t) {
    const u = t - CORTE.maos, z = 1 + 0.07 * S.seg(u, 0, 3.7, 'sine.inOut'), pouso = 1.95, q = clamp(u / pouso, 0, 1), bat = u > pouso ? Math.exp(-(u - pouso) * 4) * Math.sin((u - pouso) * 11) : 0, sobe = 1 - S.seg(u, -0.1, 0.9, 'power3.out');
    x.setTransform(z, 0, 0, z, 540 * (1 - z), 960 * (1 - z));
    x.fillStyle = css(lit(C.chao)); x.fillRect(-60, -60, 1200, 2040); x.grao.setTransform(new DOMMatrix([1, 0, 0, 1, 0, 0])); x.globalAlpha = 0.6; x.fillStyle = x.grao; x.fillRect(-60, -60, 1200, 2040); x.globalAlpha = 1;
    [[180, 330, 0.9, 0.7], [860, 250, 0.75, 2.4], [620, 520, 0.62, 4.1], [960, 610, 0.8, 5.2], [90, 640, 0.66, 1.2]].forEach((f, i) => pintaFolha(x, f[0], f[1], f[2], f[3], FOLHA[i % 4], corFolha(0.2 + i * 0.15), z, 0.5));
    HD.coxas.forEach((f, i) => sheet(x, f, banho(mix(CALCA.s, P.ink, 0.05 * i)), { k: z, blur: 26, gx: i * 200, grad: [780, 1700] }));
    const fecha = 0.16 * S.seg(u, 2.2, 1.0, 'sine.inOut');
    mao(x, 300, 905 + sobe * 220 + 5 * seno(t, 0.3), 1, t, z, fecha); mao(x, 782, 925 + sobe * 240 + 5 * seno(t, 0.3, 0.2) + 16 * bat, -1, t, z, fecha);
    const e = q * (0.7 + 0.3 * q), sw = Math.sin(q * 8.2 + 0.4) * 120 * (1 - q), ly = q < 1 ? S.mix(-140, 925, e) : 925 + 16 * bat; pintaFolha(x, 792 + sw, ly, 1.75, 0.35 + Math.sin(q * 8.2 + 1.2) * 0.8 * (1 - q), FOLHA[1], P.rose, z, 0.1 + 0.12 * q, 1 + 5 * (1 - q));
  }

  // ---------- legendas: tiras de papel ----------
  const f0 = id => FALAS.find(f => f.id === id).ini, f1 = id => FALAS.find(f => f.id === id).fim;
  const LEG = [['j', f0('1a'), f1('1a') + 0.1, ['Sabe o que é pior?']], ['j', f0('1b'), f0('1b') + 1.5, ['Eu tô fazendo', 'a mesma lista']], ['j', f0('1b') + 1.5, f1('1b') + 0.15, ['de metas do', 'ano passado.']], ['s', f0('2'), f1('2') + 0.2, ['E por que tá', 'fazendo outra?']], ['j', f0('3'), f1('3') + 0.15, ['Porque eu não', 'cumpri nenhuma.']],
    ['s', f0('4'), f0('4') + 2.02, ['Quando eu tinha', 'a sua idade,']], ['s', f0('4') + 2.02, f1('4') + 0.2, ['também achava que', 'tinha muito tempo.']], ['j', f0('5'), f1('5') + 0.1, ['E o senhor', 'não tinha?']], ['s', f0('6a'), f1('6a') + 0.15, ['Tinha.']], ['s', f0('6b'), f1('6b') + 0.3, ['Esse foi', 'o problema.']],
    ['s', f0('7'), f0('7') + 1.8, ['A gente desperdiça']], ['s', f0('7') + 1.8, f0('7') + 3.8, ['com mais facilidade']], ['s', f0('7') + 3.8, f0('7') + 5.1, ['aquilo que acredita']], ['s', f0('7') + 5.1, f1('7') + 0.7, ['que nunca vai acabar.']]].map((l, i) => ({ w: l[0], a: l[1], b: l[2], tx: l[3], i }));
  window.LEG = LEG;
  const FONTE = "600 74px 'EB Garamond'"; let fonteOk = '';
  function medeLegendas(x) { const chave = document.fonts.check(FONTE) + '|' + (x.font = FONTE, x.measureText('desperdiça').width); if (chave === fonteOk) return; fonteOk = chave;
    LEG.forEach(l => { x.font = FONTE; l.t = l.tx.map((s, j) => { const w = x.measureText(s).width / 2 + 40, h = 50, sk = ((l.i * 7 + j * 5) % 5 - 2) * 1.6; return folha([[-w, -h + sk], [w, -h - sk], [w - 3, h + sk * 0.5], [-w + 4, h - sk * 0.5]], 7000 + l.i * 10 + j, 12, 0.8, 1.8); }); }); }
  function legendas(x, t) { medeLegendas(x); LEG.forEach(l => { if (t < l.a - 0.08 || t > l.b + 0.16) return; const cor = l.w === 'j' ? mix(P.teal, P.ink, 0.12) : P.cream, tx = l.w === 'j' ? P.cream : P.ink;
      l.t.forEach((f, j) => { const e = S.seg(t, l.a - 0.08 + j * 0.07, 0.34, 'back.out(1.5)'), s = S.seg(t, l.b, 0.16, 'power2.in'), al = clamp(e * 2.4, 0, 1) * (1 - s), y = (l.t.length > 1 ? 1440 : 1490) + j * 98 + (1 - e) * 44 + s * 14, px = l.w === 'j' ? 560 + (j ? 14 : 0) : 510 + (j ? -14 : 0);
        x.setTransform(1, 0, 0, 1, px, y); x.rotate((1 - e) * (l.w === 'j' ? 0.05 : -0.05) + ((l.i + j) % 2 ? 0.006 : -0.006)); x.globalAlpha = al; const dx = LUZ.dx, dy = LUZ.dy; LUZ.dx = 4; LUZ.dy = 8; sheet(x, f, cor, { sh: 0.34, blur: 16, so: 1, rimA: 0.5, ga: 0.5, gx: l.i * 60 }); LUZ.dx = dx; LUZ.dy = dy;
        x.font = FONTE; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = css(tx); x.fillText(l.tx[j], 0, 24); x.globalAlpha = 1; }); }); }

  // ---------- quadro ----------
  function render(t) {
    LT = lin([[0, 0.72], [11, 1.0], [23.3, 1.3], [29.7, 1.66], [40, 2.0], [45, 2.14]], t); LUZ.rim = lit(C.rim); LUZ.rimA = 0.36 + 0.18 * smooth(0.8, 1.6, LT);
    const solY = lin([[0, 520], [29.7, 800], [40, 960], [45, 1040]], t), baixo = clamp((solY - 520) / 500, 0, 1); LUZ.dx = 5 + 5 * baixo; LUZ.dy = 6 - 2 * baixo; camera(t);
    const m = M; m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; m.filter = 'none';
    if (t >= CORTE.maos && t < CORTE.senhor2) { planoMaos(m, t); acaba(m, t); legendas(m, t); return; }
    // fundo
    const x = B; let k; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; camada(x, 0.1);
    const g = x.createLinearGradient(0, 0, 0, 1050); g.addColorStop(0, css(lit(C.skyTop))); g.addColorStop(0.6, css(lit(C.skyMid))); g.addColorStop(1, css(lit(C.skyBot))); x.fillStyle = g; x.fillRect(-500, -500, 2100, 2900);
    x.setTransform(1, 0, 0, 1, 0, 0); x.grao.setTransform(new DOMMatrix([1, 0, 0, 1, 0, 0])); x.globalAlpha = 0.42; x.fillStyle = x.grao; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    SOL.forEach((s, i) => { k = camada(x, 0.15); x.translate(292, solY); x.rotate(0.06 * seno(t, 0.05, i * 0.3) * (i % 2 ? -1 : 1)); sheet(x, s, lit([C.sol0, C.sol1, C.sol2][i]), { k, blur: 18, sh: 0.2, gx: i * 200, rim: 2 }); });
    NUV.forEach((n, i) => { k = camada(x, 0.2); x.translate(n.x + n.v * t, n.y + 4 * seno(t, 0.1, i * 0.3)); sheet(x, n, lit(C.nuvem), { k, blur: 16, sh: 0.2, gx: n.x }); });
    [[-1.2, 0, 9.5, 260], [30.4, 1, 9.5, 420]].forEach(b => { const u = (t - b[0]) / b[2]; if (u > 0 && u < 1) [[0, 0, 20], [-58, 26, 16], [-104, -8, 14], [-150, 30, 13]].forEach((q, i) => { camada(x, 0.3); x.translate((b[1] ? S.mix(-120, 1300, u) : S.mix(-60, 1300, u)) + q[0], b[3] + q[1] - 130 * u + 10 * seno(t, 0.4, i * 0.2)); x.fillStyle = css(mix(P.ink, lit(C.skyMid), 0.18)); x.fill(passaro(q[2], 6.283 * (t * 2.1 + i * 0.27))); }); });
    k = camada(x, 0.3); CIDADE.forEach((c, i) => { const cor = mix(lit(C.city), P.ink, (i % 3) * 0.025); sheet(x, c, cor, { k, blur: 7, sh: 0.14, gx: i * 50, ga: 0.5, rim: 2 }); const ac = smooth(1.6, 2.05, LT); c.jan.forEach(j => { x.fillStyle = css(mix(mix(cor, P.ink, 0.12), P.sand, ac > j[2] * 0.95 ? 0.85 : 0)); x.fillRect(j[0], j[1], 8, 11); }); });
    ARV.back.forEach(a => { k = camada(x, 0.42); x.translate(a.x, a.y); sheet(x, a, lit(C.arvB), { k, blur: 9, sh: 0.2 }); });
    k = camada(x, 0.42); sheet(x, L.back, lit(C.back), { k, blur: 18, sh: 0.2, grad: [940, 1200] });
    ARV.mid.forEach(a => { k = camada(x, 0.6); x.translate(a.x, a.y); x.rotate(0.008 * seno(t, 0.2, a.f)); sheet(x, a, lit(C.arvM), { k, blur: 11, sh: 0.26 }); });
    k = camada(x, 0.6); sheet(x, L.mid, lit(C.mid), { k, blur: 18, sh: 0.22, grad: [1000, 1260] });
    [[1180, -44, 4, 1.02, 0], [1236, -44, 4, 0.66, 0.4], [-140, 47, 12, 1.0, 0.2], [1180, -60, 20.5, 0.98, 0.7], [1240, -26, 28.5, 1.04, 0.1], [1296, -26, 28.5, 0.95, 0.55]].forEach((q, i) => { const px = q[0] + q[1] * (t - q[2]) * 1.6; if (px < -200 || px > 1300 || t < q[2] - 3) return; k = camada(x, 0.75); pedestre(x, px, 1096, q[3], t, q[4], mix(lit(C.arvM), lit(C.chao), 0.12 + 0.1 * (i % 3)), k); });
    const borra = 2.6 * smooth(1.05, 1.5, cam.z) + 4.4 * smooth(1.6, 2.6, cam.z); if (borra > 0.2) m.filter = `blur(${borra.toFixed(2)}px)`; m.drawImage(bgC, 0, 0); m.filter = 'none';

    // plano principal
    k = camada(m, 1); const z = cam.z; sheet(m, L.grama, lit(C.grama), { k, blur: 16, sh: 0.2, grad: [1070, 1330] });
    // poste
    { const ac = S.seg(t, 34.6, 0.5, 'power2.out'); k = camada(m, 0.94); m.translate(112, 1120); if (ac > 0) POSTE.halo.forEach((h, i) => { m.globalAlpha = ac * (0.3 + 0.18 * i); sheet(m, h, mix(P.sand, P.cream, 0.3 * i), { k, sh: 0, rim: 1.4, ga: 0.5 }); m.globalAlpha = 1; });
      const f = banho(mix(P.ink, P.teal, 0.25)); sheet(m, POSTE.haste, f, { k }); sheet(m, POSTE.pe, f, { k }); sheet(m, POSTE.vidro, mix(banho(mix(P.sand, P.sage, 0.45)), P.cream, 0.9 * ac), { k }); sheet(m, POSTE.tampa, f, { k }); }
    // arvore
    k = camada(m, 1); m.save(); m.translate(940, 1120); m.rotate(0.0022 * seno(t, 0.16)); m.translate(-940, -1120); sheet(m, TRONCO, lit(C.tronco), { k, blur: 14, sh: 0.3, gx: 80 }); m.restore();
    k = camada(m, 1); sheet(m, L.chao, lit(C.chao), { k, blur: 14, sh: 0.18, gx: 60, grad: [1280, 1700] });
    k = camada(m, 1); folhas(m, t, k, 0); folhas(m, t, k, 1);
    if (t < ULT.cai || t < 29.7) { camada(m, 1); ultima(m, t, k); }
    // banco e pessoas
    camada(m, 1); const mad = banho(mix(P.sand, P.ink, 0.42)), fer = banho(mix(P.ink, P.teal, 0.3));
    m.save(); m.translate(525, CHAO - 2); m.scale(360, 20); const sg = m.createRadialGradient(0, 0, 0, 0, 0, 1); sg.addColorStop(0, css(P.ink, 0.26)); sg.addColorStop(1, css(P.ink, 0)); m.fillStyle = sg; m.fillRect(-1, -1, 2, 2); m.restore();
    BANCO.pes.forEach(f => sheet(m, f, fer, { k })); BANCO.enc.forEach((f, i) => sheet(m, f, mix(mad, P.sand, 0.05 * i), { k, gx: i * 120 })); sheet(m, BANCO.ass2, mix(mad, P.ink, 0.14), { k }); sheet(m, BANCO.ass, mix(mad, P.sand, 0.1), { k, sh: 0.34 });
    const j = estadoJovem(t), s = estadoSenhor(t); pessoa(m, 'j', j.x, j.e, t, z); camada(m, 1); pessoa(m, 's', s.x, s.e, t, z); camada(m, 1);
    if (t >= ULT.cai) ultima(m, t, k);
    // frente
    if (z < 2) { const dx = 0; k = camada(m, 1.25); sheet(m, L.margem, lit(C.margem), { k, blur: 24, sh: 0.32, grad: [1700, 1960] }); SAM.forEach(([f, c], i) => { k = camada(m, 1.4); m.translate(c, 1960); m.rotate(0.02 * seno(t, 0.18, i * 0.4)); m.translate(-c, -1960); sheet(m, f, lit(C.samam), { k, blur: 20, sh: 0.34 }); }); }
    acaba(m, t); legendas(m, t);
  }
  function acaba(m, t) { m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; const gl = smooth(0.7, 1.7, LT);
    m.globalCompositeOperation = 'soft-light'; let r = m.createRadialGradient(290, 760, 0, 290, 760, 1500); r.addColorStop(0, css(P.sand, 0.5 * gl)); r.addColorStop(0.5, css(P.rose, 0.26 * gl)); r.addColorStop(1, css(P.teal, 0.3 * gl)); m.fillStyle = r; m.fillRect(0, 0, W, H);
    m.globalCompositeOperation = 'multiply'; r = m.createRadialGradient(W / 2, H * 0.46, H * 0.34, W / 2, H * 0.46, H * 0.78); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, css(mix(mix(P.cream, P.rose, 0.3 * gl), P.ink, 0.16 + 0.1 * smooth(1.5, 2.1, LT)))); m.fillStyle = r; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'source-over'; }

  window.CENA = render;
  window.__timelines = window.__timelines || {}; window.__timelines['main'] = S.play(render, { loop: false });
})();
