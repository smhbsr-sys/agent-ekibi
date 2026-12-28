// node cekim/test.js        fizik ve kural testleri
// node cekim/test.js denge  serbest oyunun botla zorluk ölçümü
// node cekim/test.js bolum  her bölümün botla geçilme oranı ve atış sayısı
const assert = require('assert'), M = require('./motor.js'), B = require('./bolumler.js'), DT = 1 / 60;
const kos = (S, sn) => { const o = []; for (let i = 0; i < sn * 60; i++) o.push(...M.adim(S, DT)); return o; };
{ const S = M.yeni(1); M.ekle(S, 0, 60, 0); M.ekle(S, 0, -60, 0); const o = kos(S, 3); assert.equal(o[0].tur, 'birlesme'); assert.equal(S.c.length, 1); assert.equal(S.c[0].t, 1); assert(Math.hypot(S.c[0].x, S.c[0].y) < 1, 'merkeze oturur'); }
{ const S = M.yeni(1); M.ekle(S, 3, 50, 0); M.ekle(S, 5, -50, 3); M.ekle(S, 4, 0, 60); kos(S, 6); assert.equal(S.c.length, 3);
  for (const p of S.c) { assert(Math.hypot(p.u, p.w) < 3, 'durulur ' + Math.hypot(p.u, p.w)); for (const q of S.c) if (p !== q) assert(Math.hypot(p.x - q.x, p.y - q.y) > M.yc(p) + M.yc(q) - .8, 'iç içe geçmez'); } }
{ const S = M.yeni(1); M.ekle(S, 0, 60, 0); M.ekle(S, 0, -60, 0); M.ekle(S, 1, 0, 40); const o = kos(S, 3).filter(e => e.tur === 'birlesme'); assert.equal(o.length, 2); assert.equal(o[1].zincir, 2); }
{ const S = M.yeni(1); M.ekle(S, M.SON, 60, 0); M.ekle(S, M.SON, -60, 0); M.ekle(S, 2, 0, 90); const o = kos(S, 2); assert(o.some(e => e.tur === 'nova')); assert.equal(S.c.length, 0); assert.equal(S.puan, 10000); }
{ const S = M.yeni(1); M.ekle(S, 9, 0, 0); M.ekle(S, 8, 60, 0); assert(kos(S, 12).some(e => e.tur === 'bitti'), 'taşınca biter'); }
{ const S = M.yeni(1); for (let i = 0; i < 4; i++) M.ekle(S, i, i * 25, 0); assert.equal(M.nabizAt(S), null); S.nabiz = 99; assert.equal(M.nabizAt(S).length, 2); assert.equal(S.c.length, 2); }
{ const S = M.yeni(1, { hedef: [{ tur: 'cisim', t: 1, n: 1 }], atis: 5 }); M.ekle(S, 0, 30, 0); M.ekle(S, 0, -30, 0); const o = kos(S, 2); assert.equal(o.at(-1).sonuc, 'gecti'); }
{ const S = M.yeni(1, { hedef: [{ tur: 'zincir', n: 9 }], atis: 1 }); assert(M.firlat(S, 0)); assert.equal(M.firlat(S, 1), null, 'atış sınırı'); assert.equal(kos(S, 6).at(-1).sonuc, 'atis'); }
{ const S = M.yeni(1, { kural: { merkez: [[-40, 0], [40, 0]] } }); M.ekle(S, 2, 70, 5); M.ekle(S, 3, -60, 5); kos(S, 6); assert(Math.abs(S.c[0].x - 40) < 1 && Math.abs(S.c[1].x + 40) < 1, 'yakın merkeze düşer'); }
{ const S = M.yeni(1, { kural: { daral: 30, enaz: 60 } }); M.firlat(S, 0); M.firlat(S, 2); assert.equal(S.sinir, 60); }
{ const S = M.yeni(1, { kural: { uydu: [{ R: 0, r: 20, hiz: 0, a: 0 }] } }); M.ekle(S, 2, 60, 0); kos(S, 6); assert(Math.hypot(S.c[0].x, S.c[0].y) > 31, 'uydu iter'); }
for (const k of [{}, { merkez: [[-40, 0], [40, 0]], mdon: .25 }, { girdap: 110 }]) { // nişan çizgisi gerçek yolla aynı
  const S = M.yeni(4, { kural: k }), y = M.yol(S, 1), b = M.firlat(S, 1); for (let i = 0; i < 30; i++) M.adim(S, DT); assert(Math.hypot(b.x - y.N[29][0], b.y - y.N[29][1]) < 3); }
{ const S = M.yeni(2, B[5]); assert.deepEqual(JSON.parse(JSON.stringify(S)), S, 'durum düz JSON'); }
console.log('testler geçti');

function oyna(S, usta, ust) {
  let r = 9; const rast = () => (r = r * 16807 % 2147483647) / 2147483647;
  while (!S.bitti && S.atis < ust) {
    let en = -1e9, a = rast() * 6.28;
    if (rast() < usta) for (let i = 0; i < 24; i++) {
      const f = i / 24 * 6.283, c = M.yol(S, f), v = (c.b?.t === S.eldeki ? 100 : 0) - Math.hypot(c.x, c.y) * .8 - (c.b ? Math.abs(c.b.t - S.eldeki) * 5 : 0);
      if (v > en) { en = v; a = f; }
    }
    M.firlat(S, a); kos(S, .9); if (S.nabiz >= 12 && S.c.some(b => b.dis > .3)) M.nabizAt(S);
  }
  return S;
}
const kip = process.argv[2], sirali = L => L.sort((a, b) => a - b);
if (kip === 'denge') for (const [ad, usta] of [['özenli', 1], ['acemi', .5], ['rastgele', 0]]) {
  const R = Array.from({ length: 8 }, (_, i) => oyna(M.yeni((i + 1) * 77), usta, 600));
  console.log(ad, 'atış', sirali(R.map(S => S.atis)).join(' '), '| en büyük', sirali(R.map(S => S.enBuyuk)).join(' '), '| puan', sirali(R.map(S => S.puan))[4]);
}
if (kip === 'bolum') B.forEach((b, i) => { // sınırsız atışla oynat: kaç atışta geçiliyor?
  const f = usta => { const R = Array.from({ length: 16 }, (_, s) => oyna(M.yeni(s * 131 + 5, { ...b, atis: 400 }), usta, 400)), g = sirali(R.filter(S => S.sonuc === 'gecti').map(S => S.atis)); return `geçen ${g.length}/16, sınırda ${g.filter(n => n <= b.atis).length}/16, çeyrekler ${[.25, .5, .75].map(q => g[Math.floor(g.length * q)]).join('/')}`; };
  console.log(String(i + 1).padStart(2), b.ad.padEnd(18), 'sınır', b.atis, '| özenli', f(1), '| acemi', f(.4));
});
