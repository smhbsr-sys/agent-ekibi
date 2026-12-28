// Çekim: fizik ve kurallar. Ekrandan bağımsız; tarayıcıda window.Motor, Node'da require.
// Birim: sınır halkasının yarıçapı 100. Merkez (0,0). Durum düz JSON'dur.
(function (root) {
  const SINIR = 100, ATIS = 113;
  const AYAR = {
    yaricap: [6.5, 9, 12, 15, 18.5, 22.5, 27, 32, 37.5, 43, 49], // toz ... Güneş
    olasilik: [0.32, 0.6, 0.83, 1],  // atılabilecek ilk 4 cismin birikimli olasılığı
    cekim: 190, hiz: 130, sonum: 1.3, tasma: 1.8, zincirSure: 1, nabizDolu: 12,
  };
  const SON = AYAR.yaricap.length - 1;
  function rnd(S) {
    S.r = (S.r + 0x6d2b79f5) | 0;
    let t = Math.imul(S.r ^ (S.r >>> 15), 1 | S.r);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const sec = S => { const r = rnd(S); return AYAR.olasilik.findIndex(o => r < o); };
  function yeni(tohum) {
    const S = { r: tohum | 0, id: 0, c: [], puan: 0, atis: 0, enBuyuk: 0, zincir: 0, zincirT: 0, zincirMax: 0, nabiz: 0, nova: 0, bitti: false };
    S.eldeki = sec(S); S.sonraki = sec(S);
    return S;
  }
  const yc = b => AYAR.yaricap[b.t] * Math.min(1, 0.6 + b.o * 2.4); // birleşen cisim kısa sürede büyür
  function ekle(S, t, x, y, u = 0, w = 0) {
    const b = { id: ++S.id, t, x, y, u, w, o: 1, a: rnd(S) * 6.28, s: 0, d: 0, dis: 0 };
    S.c.push(b); return b;
  }
  function firlat(S, aci) {
    const x = Math.cos(aci), y = Math.sin(aci);
    const b = ekle(S, S.eldeki, x * ATIS, y * ATIS, -x * AYAR.hiz, -y * AYAR.hiz);
    S.eldeki = S.sonraki; S.sonraki = sec(S); S.atis++;
    return b;
  }
  function itki(S, x, y, R, guc) {
    for (const b of S.c) {
      const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1, k = guc * Math.max(0, 1 - d / R);
      b.u += dx / d * k; b.w += dy / d * k;
    }
  }
  function nabizAt(S) { // en küçük iki türü yutar, kalanları sarsar
    if (S.nabiz < AYAR.nabizDolu || S.bitti) return null;
    S.nabiz = 0;
    const g = S.c.filter(b => b.t < 2);
    S.c = S.c.filter(b => b.t >= 2);
    for (const b of S.c) { const f = rnd(S) * 6.28; b.u += Math.cos(f) * 55; b.w += Math.sin(f) * 55; }
    return g;
  }
  function birlestir(S, p, q, olay) {
    const i = S.c.indexOf(p), j = S.c.indexOf(q), x = (p.x + q.x) / 2, y = (p.y + q.y) / 2;
    S.c.splice(Math.max(i, j), 1); S.c.splice(Math.min(i, j), 1);
    S.zincir = S.zincirT > 0 ? S.zincir + 1 : 1; S.zincirT = AYAR.zincirSure;
    S.zincirMax = Math.max(S.zincirMax, S.zincir);
    S.nabiz = Math.min(AYAR.nabizDolu, S.nabiz + (S.zincir > 1 ? 2 : 1));
    const t = p.t + 1; let puan = t * (t + 1) * 5 * S.zincir;
    if (p.t === SON) { // iki Güneş: süpernova, bütün sistemi temizler
      puan = 10000; S.nova++;
      olay.push({ tur: 'nova', x, y, puan, giden: S.c }); S.c = [];
    } else {
      const b = ekle(S, t, x, y, (p.u + q.u) / 2, (p.w + q.w) / 2); b.o = 0; b.d = 1; b.a = p.a; b.s = p.s;
      itki(S, x, y, AYAR.yaricap[t] * 2.6, 22);
      const ilk = t > S.enBuyuk; if (ilk) S.enBuyuk = t;
      olay.push({ tur: 'birlesme', t, x, y, puan, zincir: S.zincir, ilk });
    }
    S.puan += puan;
  }
  const ALT = 4;
  function adim(S, dt) { // dt saniye, sabit 1/60 verilmeli
    const olay = [], h = dt / ALT, sn = Math.exp(-AYAR.sonum * h);
    if (S.bitti) return olay;
    if (S.zincirT > 0) S.zincirT -= dt;
    for (let n = 0; n < ALT; n++) {
      for (const b of S.c) {
        const d = Math.hypot(b.x, b.y) || 1e-6, g = AYAR.cekim * Math.min(1, d / 8) * h;
        b.u = (b.u - b.x / d * g) * sn; b.w = (b.w - b.y / d * g) * sn;
        b.o += h; b.ex = b.x; b.ey = b.y; b.x += b.u * h; b.y += b.w * h;
      }
      const cift = [];
      for (let it = 0; it < 3; it++) for (let i = 0; i < S.c.length; i++) for (let j = i + 1; j < S.c.length; j++) {
        const p = S.c[i], q = S.c[j], dx = q.x - p.x, dy = q.y - p.y, m = yc(p) + yc(q), d2 = dx * dx + dy * dy;
        if (d2 > (m + .2) * (m + .2)) continue;
        p.d = q.d = 1;
        if (p.t === q.t) { if (!it) cift.push([p, q]); }
        const d = Math.sqrt(d2) || 1e-6, o = m - d; if (o <= 0) continue;
        const A = yc(p) ** 2, B = yc(q) ** 2, k = o / d / (A + B) * .8;
        p.x -= dx * k * B; p.y -= dy * k * B; q.x += dx * k * A; q.y += dy * k * A;
      }
      for (const b of S.c) {
        let u = (b.x - b.ex) / h, w = (b.y - b.ey) / h; const v = Math.hypot(u, w);
        if (v > 220) { u *= 220 / v; w *= 220 / v; } // iç içe geçme patlamalarını sınırla
        b.u = u; b.w = w;
      }
      for (const [p, q] of cift) if (S.c.includes(p) && S.c.includes(q)) birlestir(S, p, q, olay);
    }
    for (const b of S.c) {
      delete b.ex; delete b.ey;
      const d = Math.hypot(b.x, b.y), r = yc(b), v = d > 1 ? (b.x * b.w - b.y * b.u) / d / r : 0;
      b.s += (v - b.s) * .15; b.a += b.s * dt;
      b.dis = b.d && d + r > SINIR + 1 ? b.dis + dt : Math.max(0, b.dis - dt * 2);
      if (b.dis > AYAR.tasma) { S.bitti = true; olay.push({ tur: 'bitti', id: b.id }); break; }
    }
    return olay;
  }
  // Işının ilk değeceği yer: nişan çizgisi için
  function carpma(S, aci) {
    const x = Math.cos(aci), y = Math.sin(aci), r = AYAR.yaricap[S.eldeki]; let en = { d: 0, b: null };
    for (const b of S.c) {
      const s = b.x * x + b.y * y, dik = Math.abs(b.x * y - b.y * x), m = r + yc(b);
      if (dik < m) { const d = s + Math.sqrt(m * m - dik * dik); if (d > en.d && s < ATIS) en = { d, b }; }
    }
    return en;
  }
  const API = { SINIR, ATIS, AYAR, SON, yeni, ekle, firlat, adim, nabizAt, carpma, yc };
  if (typeof module !== 'undefined') module.exports = API; else root.Motor = API;
})(this);
