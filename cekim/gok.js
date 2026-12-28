// Çekim: gökcisimlerinin yüzeyleri. Her cisim bir kez, piksel piksel küre olarak üretilir.
// Gok.ciz(ctx, tür, x, y, yarıçap, açı, dpr): yüzey döner, ışık yönü sabit kalır.
(function (root) {
  const AD = ['Toz', 'Göktaşı', 'Ay', 'Merkür', 'Mars', 'Venüs', 'Dünya', 'Neptün', 'Satürn', 'Jüpiter', 'Güneş'];
  const VURGU = ['#b8a894', '#a98668', '#d9d9d4', '#b9a08a', '#e06a3c', '#f0cf8a', '#5fa8e8', '#4f7df0', '#ecd49a', '#e0a878', '#ffc24a'];
  const rn = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const y3 = t => t * t * (3 - 2 * t), kar = (a, b, t) => a + (b - a) * t;
  function gur(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = y3(x - i), v = y3(y - j), w = y3(z - k);
    const c = d => kar(kar(rn(i, j, k + d), rn(i + 1, j, k + d), u), kar(rn(i, j + 1, k + d), rn(i + 1, j + 1, k + d), u), v);
    return kar(c(0), c(1), w);
  }
  const fbm = (x, y, z, n = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { s += a * gur(x, y, z); t += a; a *= .5; x = x * 2.03 + 7; y = y * 2.03 + 3; z = z * 2.03 + 5; } return s / t; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const gecis = L => { const R = L.map(([d, h]) => [d, hex(h)]); return t => { let i = 0; while (i < R.length - 2 && t > R[i + 1][0]) i++; const [a, p] = R[i], [b, q] = R[i + 1], f = y3(Math.max(0, Math.min(1, (t - a) / (b - a)))); return [0, 1, 2].map(k => kar(p[k], q[k], f)); }; };
  // kraterler: küre üzerinde sabit noktalar
  const krater = (n, s) => Array.from({ length: n }, (_, i) => { const z = rn(i, s, 1) * 2 - 1, a = rn(i, s, 2) * 6.28, q = Math.sqrt(1 - z * z); return [Math.cos(a) * q, Math.sin(a) * q, z, .07 + rn(i, s, 3) ** 3 * .3]; });
  const KR = [krater(6, 1), krater(16, 2), krater(34, 3), krater(48, 4), krater(10, 5)];
  const cukur = (L, x, y, z) => { let e = 0; for (const [a, b, c, r] of L) { const d = Math.hypot(x - a, y - b, z - c) / r; if (d < 1.25) e += d < .85 ? -.26 : d < 1.05 ? .26 : .07; } return e; };
  const P = {
    toz: gecis([[.25, '#5a4c44'], [.5, '#a08c78'], [.75, '#d6c4aa']]), tas: gecis([[.25, '#3f2f28'], [.5, '#86664e'], [.75, '#b8957a']]),
    ay: gecis([[.32, '#77777a'], [.5, '#b9b8b4'], [.68, '#efeee8']]), mer: gecis([[.3, '#6d5a4e'], [.5, '#a68c78'], [.7, '#d8c2a8']]),
    mars: gecis([[.3, '#6e2a18'], [.48, '#c4532b'], [.62, '#e88a54'], [.75, '#f3b483']]), ven: gecis([[.25, '#b57834'], [.45, '#e6b768'], [.6, '#f7e2ac'], [.8, '#fff6dc']]),
    nep: gecis([[.2, '#1e3aa8'], [.5, '#3767e8'], [.8, '#8fc0ff']]), sat: gecis([[.2, '#b08a54'], [.45, '#e2c488'], [.7, '#f7e8bf']]),
    jup: gecis([[.22, '#8a4a2c'], [.4, '#c98658'], [.55, '#f0dcc0'], [.8, '#fbf3e4']]), gun: gecis([[.25, '#d84a08'], [.45, '#ff9417'], [.62, '#ffd047'], [.8, '#fff6c4']]),
  };
  const kat = (c, e) => c.map(v => v * (1 + e));
  const YUZEY = [
    (x, y, z) => kat(P.toz(fbm(x * 3, y * 3, z * 3)), cukur(KR[0], x, y, z)),
    (x, y, z) => kat(P.tas(fbm(x * 4, y * 4, z * 4)), cukur(KR[1], x, y, z)),
    (x, y, z) => kat(P.ay(fbm(x * 1.8 + 4, y * 1.8, z * 1.8, 5)), cukur(KR[2], x, y, z) * .7),
    (x, y, z) => kat(P.mer(fbm(x * 3 + 9, y * 3, z * 3, 5)), cukur(KR[3], x, y, z)),
    (x, y, z) => { const n = fbm(x * 2.2 + 2, y * 2.2 + 8, z * 2.2, 5); return Math.abs(y) + n * .22 > .98 ? [246, 238, 230] : kat(P.mars(n), cukur(KR[4], x, y, z) * .5); },
    (x, y, z) => { const q = fbm(x * 1.6, y * 1.6, z * 1.6, 3); return P.ven(fbm(x * 1.3 + q * 2, y * 4.5 + q * 3 + x * .8, z * 1.3, 4)); },
    (x, y, z) => {
      const n = fbm(x * 1.7 + 3.4, y * 1.7 + 1.2, z * 1.7 + 6, 6), b = fbm(x * 2.6 + 20, y * 4.6, z * 2.6 + 9, 5);
      let c = n > .52 ? (n < .535 ? [222, 205, 150] : Math.abs(y) < .3 && n < .6 ? [196, 170, 104] : [kar(52, 128, (n - .53) * 6), 128 - (n - .53) * 60, 62]) : n > .48 ? [44, 132, 190] : [18, 70, 146];
      if (Math.abs(y) + n * .2 > 1.0) c = [240, 246, 250];
      const f = Math.max(0, Math.min(1, (b - .52) * 7)) * .92; return c.map(v => kar(v, 252, f));
    },
    (x, y, z) => { const q = fbm(x * 2, y * 2, z * 2, 3); let c = P.nep(.5 + Math.sin(y * 7 + q * 3) * .16 + (q - .5) * .5); const d = Math.hypot((x - .25) / .3, (y + .25) / .14); if (d < 1) c = c.map(v => v * kar(.5, 1, d * d)); const b = gur(x * 3, y * 26, z * 3); return b > .84 ? c.map(v => kar(v, 255, .55)) : c; },
    (x, y, z) => P.sat(.5 + Math.sin(y * 17 + Math.sin(y * 43) * .5) * .17 + (fbm(x * 2, y * 14, z * 2, 3) - .5) * .5),
    (x, y, z) => {
      const q = fbm(x * 3, y * 7, z * 3, 5), l = Math.hypot((x - .3) / .27, (y - .34) / .15);
      if (l < 1) { const a = Math.sin(l * 13 + q * 3) * 16; return [200 + a, 84 + a, 52 + a]; }
      return P.jup(.47 + Math.sin(y * 13 + (q - .5) * 5.5 + Math.sin(y * 29) * .7) * .2 + (q - .5) * .35);
    },
    (x, y, z) => { const q = fbm(x * 3, y * 3, z * 3, 3); return P.gun(.3 + fbm(x * 7 + q * 4, y * 7, z * 7 + q * 4, 4) * .5 + z * .12); },
  ];
  const HAVA = { 4: '#ffb48a', 5: '#fff0c0', 6: '#7cc8ff', 7: '#8fb8ff', 8: '#fff0c8', 9: '#ffe6c8' };
  const depo = {};
  function uret(t, n) {
    const ad = t + '|' + n; if (depo[ad]) return depo[ad];
    const yz = document.createElement('canvas'), k = yz.getContext('2d'); yz.width = yz.height = n;
    const im = k.createImageData(n, n), f = YUZEY[t], R = n / 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i + .5 - R) / (R - .5), y = (j + .5 - R) / (R - .5), d = x * x + y * y; if (d > 1.03) continue;
      const z = Math.sqrt(Math.max(0, 1 - d)), c = f(x, y, z), o = (j * n + i) * 4;
      im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(d)) * R + .5));
    }
    k.putImageData(im, 0, 0);
    // ışık ve gölge katmanı: dönmez
    const is = document.createElement('canvas'), g = is.getContext('2d'); is.width = is.height = n;
    g.beginPath(); g.arc(R, R, R - .3, 0, 7); g.clip();
    const rg = (x, y, r, L) => { const q = g.createRadialGradient(x * n, y * n, 0, x * n, y * n, r * n); L.forEach(([d, c]) => q.addColorStop(d, c)); g.fillStyle = q; g.fillRect(0, 0, n, n); };
    if (t === 10) rg(.5, .5, .5, [[0, 'rgba(255,255,230,.35)'], [.6, 'rgba(255,220,120,0)'], [1, 'rgba(190,40,0,.55)']]);
    else {
      rg(.3, .26, .86, [[0, 'rgba(2,10,14,0)'], [.42, 'rgba(2,10,14,.08)'], [.68, 'rgba(2,10,14,.55)'], [.88, 'rgba(2,10,14,.9)']]);
      rg(.3, .26, .42, [[0, 'rgba(255,250,235,.3)'], [1, 'rgba(255,250,235,0)']]);
      if (HAVA[t]) { g.globalAlpha = .8; g.lineWidth = n * .035; const q = g.createLinearGradient(n * .1, n * .1, n * .75, n * .75); q.addColorStop(0, HAVA[t]); q.addColorStop(1, HAVA[t] + '00'); g.strokeStyle = q; g.beginPath(); g.arc(R, R, R - n * .012, 0, 7); g.stroke(); }
    }
    return depo[ad] = { yz, is };
  }
  function halka(k, r, on) { // Satürn: önce arka, sonra ön yarı
    k.save(); k.rotate(-.38); k.scale(1, .3);
    for (const [q, c, w] of [[.98, 'rgba(150,124,88,.75)', .07], [1.075, 'rgba(238,214,164,.95)', .11], [1.2, 'rgba(204,174,126,.85)', .09]]) { k.strokeStyle = c; k.lineWidth = r * w; k.beginPath(); k.arc(0, 0, r * q, on ? 0 : Math.PI, on ? Math.PI : Math.PI * 2); k.stroke(); }
    k.restore();
  }
  function ciz(k, t, x, y, r, aci, dpr) {
    // Boyutu kademelendir: büyüme sırasında her karede yeniden üretilmesin
    const n = Math.min(420, Math.max(24, Math.ceil(r * 2 * dpr / 24) * 24)), s = uret(t, n);
    k.save(); k.translate(x, y);
    if (t === 10) { const g = k.createRadialGradient(0, 0, r * .8, 0, 0, r * 1.5); g.addColorStop(0, 'rgba(255,170,50,.65)'); g.addColorStop(1, 'rgba(255,110,20,0)'); k.fillStyle = g; k.beginPath(); k.arc(0, 0, r * 1.5, 0, 7); k.fill(); }
    const R = t === 8 ? r * .86 : r; if (t === 8) halka(k, r, false);
    k.save(); k.rotate(aci); k.drawImage(s.yz, -R, -R, R * 2, R * 2); k.restore();
    k.drawImage(s.is, -R, -R, R * 2, R * 2);
    if (t === 8) halka(k, r, true);
    k.restore();
  }
  root.Gok = { AD, VURGU, ciz, uret };
})(this);
