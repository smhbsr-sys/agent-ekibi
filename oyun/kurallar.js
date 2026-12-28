// Lokumcu: oyun kuralları. Ekrandan bağımsız; tarayıcıda window.Kurallar, Node'da require ile kullanılır.
// Durum (S) düz JSON'dur: S.g[y][x] = 0 | {c: tat 1-6 (7 = taş şeker), s: '' | 'h' | 'v' | 'b', id}
(function (root) {
  const W = 7, H = 12, TAS = 7;
  const AYAR = {
    takasBas: 3, takasMax: 5,
    tatSayisi: l => (l < 3 ? 4 : l < 7 ? 5 : 6),
    siparisTatlari: l => (l < 2 ? 1 : l < 5 ? 2 : 3),
    siparisAdedi: l => Math.min(8 + l, 15),            // tat başına
    sabir: l => Math.max(24, 29 - l),                 // parça sayısı
    dusme: l => Math.max(110, Math.round(820 * Math.pow(0.88, l - 1))), // satır başına ms
    istekPayi: 0.25,                                   // yeni lokumun siparişten gelme olasılığı
  };
  const SEKIL = [
    { a: 0.5, h: [[0, 0], [1, 0], [0, -1]] },   // köşe
    { a: 0.8, h: [[-1, 0], [0, 0], [1, 0]] },   // üçlü çubuk
    { a: 1, h: [[0, 0], [1, 0]] },              // ikili
  ];

  function rnd(S) { // mulberry32; tohum durumda saklanır
    S.r = (S.r + 0x6d2b79f5) | 0;
    let t = Math.imul(S.r ^ (S.r >>> 15), 1 | S.r);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const kac = (S, n) => Math.floor(rnd(S) * n);
  const hucre = (S, c, s) => ({ c, s: s || '', id: ++S.id });

  function yeniSiparis(S) {
    const l = S.seviye, tat = [];
    while (tat.length < AYAR.siparisTatlari(l)) {
      const c = 1 + kac(S, AYAR.tatSayisi(l));
      if (!tat.includes(c)) tat.push(c);
    }
    S.siparis = tat.map(c => ({ c, kalan: AYAR.siparisAdedi(l), top: AYAR.siparisAdedi(l) }));
    S.sabir = S.sabirMax = AYAR.sabir(l);
    S.musteri = (S.musteri + 1 + kac(S, 3)) % 5;
  }
  function yeniParca(S) {
    const r = rnd(S), hs = SEKIL.find(s => r < s.a).h;
    const ist = S.siparis.filter(o => o.kalan > 0);
    const renk = () => ist.length && rnd(S) < AYAR.istekPayi
      ? ist[kac(S, ist.length)].c : 1 + kac(S, AYAR.tatSayisi(S.seviye));
    const h = hs.map(([x, y]) => ({ x, y, c: renk() }));
    if (h.length === 3 && h[0].c === h[1].c && h[1].c === h[2].c) h[2].c = h[2].c % AYAR.tatSayisi(S.seviye) + 1;
    return { x: 3, y: 0, h };
  }
  function yeniOyun(tohum) {
    const S = {
      r: tohum | 0, id: 0, g: Array.from({ length: H }, () => Array(W).fill(0)),
      puan: 0, seviye: 1, takas: AYAR.takasBas, musteri: 0, zincirMax: 0, teslim: 0, bitti: false, son: [],
    };
    yeniSiparis(S);
    S.sonraki = yeniParca(S);
    cikar(S);
    return S;
  }
  function sigar(S, p) {
    return p.h.every(h => {
      const x = p.x + h.x, y = p.y + h.y;
      return x >= 0 && x < W && y < H && (y < 0 || !S.g[y][x]);
    });
  }
  function cikar(S) { // sıradaki parçayı tepsiye al
    S.parca = S.sonraki;
    S.sonraki = yeniParca(S);
    if (!sigar(S, S.parca)) S.bitti = true;
  }
  function oynat(S, dx, dy) {
    const p = { ...S.parca, x: S.parca.x + dx, y: S.parca.y + dy };
    if (!sigar(S, p)) return false;
    S.parca = p; return true;
  }
  function dondur(S) {
    const h = S.parca.h.map(q => ({ ...q, x: -q.y, y: q.x }));
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]]) {
      const p = { x: S.parca.x + dx, y: S.parca.y + dy, h };
      if (sigar(S, p)) { S.parca = p; return true; }
    }
    return false;
  }
  function golge(S) { // parça şimdi bırakılsa her lokumun duracağı yer
    const p = S.parca, ust = {};
    return p.h.slice().sort((a, b) => b.y - a.y).map(h => {
      const x = p.x + h.x;
      if (!(x in ust)) { let y = p.y + h.y; while (y + 1 < H && (y + 1 < 0 || !S.g[y + 1][x])) y++; ust[x] = y; }
      return { x, y: ust[x]--, c: h.c };
    });
  }
  function kilitle(S) {
    // Lokumlar birbirine yapışmaz: her biri kendi sütununda düşer.
    const yer = [];
    S.son = [];
    for (const h of S.parca.h.slice().sort((a, b) => b.y - a.y)) {
      const x = S.parca.x + h.x, y0 = S.parca.y + h.y;
      let y = y0;
      while (y + 1 < H && (y + 1 < 0 || !S.g[y + 1][x])) y++;
      if (y < 0) { S.bitti = true; continue; }
      const q = hucre(S, h.c);
      S.g[y][x] = q; S.son.push(q.id); yer.push({ id: q.id, x, y0 });
    }
    S.parca = null;
    return yer;
  }
  function yercekimi(S) {
    for (let x = 0; x < W; x++) {
      let d = H - 1;
      for (let y = H - 1; y >= 0; y--) if (S.g[y][x]) {
        const q = S.g[y][x]; S.g[y][x] = 0; S.g[d--][x] = q;
      }
    }
  }
  function sirala(S) { // 3 ve üzeri düz diziler
    const D = [], tara = (n, m, al, yon) => {
      for (let a = 0; a < n; a++) for (let b = 0; b < m;) {
        const q = al(a, b); let e = b + 1;
        if (!q || q.c === TAS) { b = e; continue; }
        while (e < m && al(a, e) && al(a, e).c === q.c) e++;
        if (e - b >= 3) D.push({ c: q.c, yon, n: e - b, k: Array.from({ length: e - b }, (_, i) => yon === 'h' ? [b + i, a] : [a, b + i]) });
        b = e;
      }
    };
    tara(H, W, (y, x) => S.g[y][x], 'h');
    tara(W, H, (x, y) => S.g[y][x], 'v');
    return D;
  }
  // Bir patlama adımı: eşleşen ve dolu satırdaki lokumları kaldırır, özel lokum üretir. Yoksa null döner.
  function adim(S, zincir) {
    const D = sirala(S), K = (x, y) => y * W + x, git = new Set(), kume = [];
    for (const d of D) { // kesişen dizileri birleştir
      let u = { ks: new Set(d.k.map(([x, y]) => K(x, y))), n: d.n, yon: d.yon };
      for (let i = kume.length - 1; i >= 0; i--) if ([...kume[i].ks].some(k => u.ks.has(k))) {
        const v = kume.splice(i, 1)[0];
        u = { ks: new Set([...v.ks, ...u.ks]), n: Math.max(v.n, u.n), yon: v.n >= u.n ? v.yon : u.yon };
      }
      kume.push(u);
    }
    const yeni = [];
    for (const u of kume) {
      const ks = [...u.ks]; ks.forEach(k => git.add(k));
      if (ks.length < 4) continue;
      const k = ks.find(k => S.son.includes(S.g[(k / W) | 0][k % W].id)) ?? ks[ks.length >> 1];
      yeni.push({ k, c: S.g[(k / W) | 0][k % W].c, s: ks.length >= 5 ? 'b' : u.yon });
    }
    for (const k of [...git]) { // yanındaki taş şekerler kırılır
      const x = k % W, y = (k / W) | 0;
      for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]])
        if (a >= 0 && a < W && b >= 0 && b < H && S.g[b][a] && S.g[b][a].c === TAS) git.add(K(a, b));
    }
    const satir = [];
    for (let y = 0; y < H; y++) if (S.g[y].every(q => q && q.c !== TAS)) { satir.push(y); for (let x = 0; x < W; x++) git.add(K(x, y)); }
    if (!git.size) return null;
    const isin = [], kuyruk = [...git];
    while (kuyruk.length) { // özel lokumlar birbirini tetikler
      const k = kuyruk.pop(), x = k % W, y = (k / W) | 0, q = S.g[y][x];
      if (!q || !q.s) continue;
      isin.push({ x, y, s: q.s });
      const vur = (a, b) => { if (a >= 0 && a < W && b >= 0 && b < H && S.g[b][a] && !git.has(K(a, b))) { git.add(K(a, b)); kuyruk.push(K(a, b)); } };
      if (q.s === 'h') for (let a = 0; a < W; a++) vur(a, y);
      if (q.s === 'v') for (let b = 0; b < H; b++) vur(x, b);
      if (q.s === 'b') for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) vur(x + a, y + b);
    }
    const giden = [];
    for (const k of git) {
      const x = k % W, y = (k / W) | 0, q = S.g[y][x];
      giden.push({ x, y, c: q.c, s: q.s });
      const o = S.siparis.find(o => o.c === q.c); if (o && o.kalan) o.kalan--;
      S.g[y][x] = 0;
    }
    for (const n of yeni) S.g[(n.k / W) | 0][n.k % W] = hucre(S, n.c, n.s);
    const puan = (giden.length * 10 + yeni.length * 50 + satir.length * 80) * zincir;
    S.puan += puan;
    S.zincirMax = Math.max(S.zincirMax, zincir);
    if (zincir === 2 || yeni.some(n => n.s === 'b')) S.takas = Math.min(AYAR.takasMax, S.takas + 1);
    return { giden, yeni: yeni.length, satir, isin, puan };
  }
  function takasla(S, x, y, a, b) {
    const p = S.g[y]?.[x], q = S.g[b]?.[a];
    if (!S.takas || !p || !q || p.c === TAS || q.c === TAS || Math.abs(x - a) + Math.abs(y - b) !== 1) return false;
    S.g[y][x] = q; S.g[b][a] = p;
    if (!sirala(S).length) { S.g[y][x] = p; S.g[b][a] = q; return false; }
    S.son = [p.id, q.id]; S.takas--;
    return true;
  }
  function tasSatiri(S) {
    if (S.g[0].some(Boolean)) { S.bitti = true; return; }
    S.g.shift();
    const bos = kac(S, W);
    S.g.push(Array.from({ length: W }, (_, x) => x === bos ? hucre(S, 1 + kac(S, AYAR.tatSayisi(S.seviye))) : hucre(S, TAS)));
  }
  // Patlamalar bitince: sipariş ve sabır. Takastan sonra sabır azalmaz.
  function turSonu(S, takastan) {
    if (S.bitti) return 'bitti';
    if (S.siparis.every(o => !o.kalan)) {
      S.odul = 300 * S.seviye + S.sabir * 20;
      S.puan += S.odul; S.teslim++; S.seviye++;
      S.takas = Math.min(AYAR.takasMax, S.takas + 1);
      yeniSiparis(S);
      return 'teslim';
    }
    if (!takastan && --S.sabir <= 0) {
      tasSatiri(S);
      if (S.bitti) return 'bitti';
      yeniSiparis(S);
      return 'gitti';
    }
    return null;
  }
  const API = { W, H, TAS, AYAR, yeniOyun, sigar, cikar, oynat, dondur, golge, kilitle, yercekimi, sirala, adim, takasla, turSonu };
  if (typeof module !== 'undefined') module.exports = API; else root.Kurallar = API;
})(this);
