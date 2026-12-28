// node oyun/test.js        kural testleri
// node oyun/test.js denge  botla denge ölçümü
const assert = require('assert'), K = require('./kurallar.js');
const { W, H, TAS } = K;
function tahta(satirlar) { // alttan hizalı; '.' boş, rakam tat, 'h/v/b' ekleri için nesne kullan
  const S = K.yeniOyun(1); S.siparis = [{ c: 1, kalan: 9, top: 9 }];
  const n = satirlar.length;
  satirlar.forEach((r, i) => [...r].forEach((ch, x) => { if (ch !== '.') S.g[H - n + i][x] = { c: +ch, s: '', id: ++S.id }; }));
  return S;
}
const say = S => S.g.flat().filter(Boolean).length;
{ const S = tahta(['111....']); const r = K.adim(S, 1); assert.equal(r.giden.length, 3); assert.equal(say(S), 0); assert.equal(S.siparis[0].kalan, 6); }
{ const S = tahta(['112....']); assert.equal(K.adim(S, 1), null); }
{ const S = tahta(['1111...']); K.adim(S, 1); assert.equal(S.g.flat().find(Boolean).s, 'h'); }
{ const S = tahta(['1......', '1......', '111....']); K.adim(S, 1); assert.equal(S.g.flat().find(Boolean).s, 'b'); }
{ const S = tahta(['1223344']); const r = K.adim(S, 1); assert.deepEqual(r.satir, [H - 1]); assert.equal(say(S), 0); }
{ const S = tahta(['1723344']); assert.equal(K.adim(S, 1), null, 'taşlı satır paketlenmez'); }
{ const S = tahta(['1117...']); K.adim(S, 1); assert.equal(say(S), 0, 'komşu taş kırılır'); }
{ const S = tahta(['2......', '3......', '111.44.']); S.g[H - 1][1].s = 'v'; S.g[H - 1][0].s = 'h'; const r = K.adim(S, 1); assert.equal(r.isin.length, 2); assert.equal(say(S), 2, 'şerit satırı siler'); }
{ const S = tahta(['..1....', '112....']); assert(K.takasla(S, 2, H - 2, 2, H - 1)); assert.equal(S.takas, 2); assert(K.adim(S, 1)); }
{ const S = tahta(['12.....']); assert(!K.takasla(S, 0, H - 1, 1, H - 1)); assert.equal(S.takas, 3, 'boşa takas bedava'); assert.equal(S.g[H - 1][0].c, 1); }
{ const S = tahta(['2222...'].slice(1)); S.sabir = 1; assert.equal(K.turSonu(S), 'gitti'); assert.equal(S.g[H - 1].filter(q => q.c === TAS).length, W - 1); }
{ const S = tahta([]); S.siparis[0].kalan = 0; assert.equal(K.turSonu(S), 'teslim'); assert.equal(S.seviye, 2); }
{ const S = tahta([]); K.yercekimi(S); const g = K.golge(S).map(q => q.x + ',' + q.y).sort(); const y = K.kilitle(S); // gölge = gerçek
  const v = []; S.g.forEach((r, j) => r.forEach((q, x) => q && v.push(x + ',' + j))); assert.deepEqual(v.sort(), g); assert(y.length >= 2); }

const coz = S => { K.yercekimi(S); let z = 0; while (K.adim(S, ++z)) K.yercekimi(S); return z - 1; };
function bot(tohum, beceri, sinir) {
  const S = K.yeniOyun(tohum); let n = 0, gitti = 0; const sure = [];
  let bas = 0, rs = tohum; const rast = () => (rs = (rs * 16807 + 11) % 2147483647) / 2147483647;
  while (!S.bitti && n < sinir) {
    n++;
    let en = -1e9, iyi = null;
    for (let d = 0; d < 4; d++) for (let x = 0; x < W; x++) {
      const T = structuredClone(S); let ok = true;
      for (let i = 0; i < d; i++) ok = K.dondur(T) && ok;
      if (!ok || !K.oynat(T, x - T.parca.x, 0)) continue;
      const P = T.parca; K.kilitle(T); coz(T);
      if (T.bitti) continue;
      let yuk = 0, komsu = 0;
      for (let i = 0; i < W; i++) { let h = 0; for (let y = 0; y < H; y++) if (T.g[y][i]) { h = H - y; break; } yuk += h * h; }
      T.g.forEach((r, y) => r.forEach((q, i) => { if (q && r[i + 1] && r[i + 1].c === q.c) komsu++; if (q && T.g[y + 1]?.[i]?.c === q.c) komsu++; }));
      const v = -yuk * 0.25 + komsu * 1.5 - T.siparis.reduce((a, o) => a + o.kalan, 0) * 2 + rast() * (1 - beceri) * 40;
      if (v > en) { en = v; iyi = P; }
    }
    if (!iyi) break;
    S.parca = iyi; K.kilitle(S); coz(S);
    const e = K.turSonu(S);
    if (e === 'teslim') { sure.push(n - bas); bas = n; }
    if (e === 'gitti') { gitti++; bas = n; }
    if (!S.bitti) K.cikar(S);
    const id = S.g.flat().filter(Boolean).map(q => q.id); assert.equal(new Set(id).size, id.length);
  }
  return { n, sev: S.seviye, gitti, puan: S.puan, sure };
}
bot(5, 1, 120);
console.log('testler geçti');
if (process.argv[2] === 'denge') for (const b of [1, 0, -4]) {
  const R = Array.from({ length: 16 }, (_, i) => bot(i + 1, b, 500));
  const o = f => { const a = R.map(f).sort((x, y) => x - y); return a[8]; };
  console.log('beceri', b, 'ortanca parça', o(r => r.n), 'seviye', o(r => r.sev), 'kaçan', o(r => r.gitti), 'puan', o(r => r.puan));
  const s = []; for (let i = 0; i < 10; i++) { const a = R.map(r => r.sure[i]).filter(Boolean); s.push(a.length ? Math.round(a.reduce((x, y) => x + y) / a.length) : '-'); }
  console.log('  teslim başına parça (sıra):', s.join(' '));
}
