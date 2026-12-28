// node cekim/test.js        fizik ve kural testleri
// node cekim/test.js denge  botla zorluk ölçümü
const assert = require('assert'), M = require('./motor.js'), DT = 1 / 60;
const kos = (S, sn) => { const o = []; for (let i = 0; i < sn * 60; i++) o.push(...M.adim(S, DT)); return o; };
{ const S = M.yeni(1); M.ekle(S, 0, 60, 0); M.ekle(S, 0, -60, 0); const o = kos(S, 3); assert.equal(o[0].tur, 'birlesme'); assert.equal(S.c.length, 1); assert.equal(S.c[0].t, 1); assert(Math.hypot(S.c[0].x, S.c[0].y) < 1, 'merkeze oturur'); }
{ const S = M.yeni(1); M.ekle(S, 3, 50, 0); M.ekle(S, 5, -50, 3); M.ekle(S, 4, 0, 60); kos(S, 6); assert.equal(S.c.length, 3);
  for (const p of S.c) { assert(Math.hypot(p.u, p.w) < 3, 'durulur ' + Math.hypot(p.u, p.w)); for (const q of S.c) if (p !== q) assert(Math.hypot(p.x - q.x, p.y - q.y) > M.yc(p) + M.yc(q) - .8, 'iç içe geçmez'); } }
{ const S = M.yeni(1); M.ekle(S, 0, 60, 0); M.ekle(S, 0, -60, 0); M.ekle(S, 1, 0, 40); const o = kos(S, 3).filter(e => e.tur === 'birlesme'); assert.equal(o.length, 2); assert.equal(o[1].zincir, 2); }
{ const S = M.yeni(1); M.ekle(S, M.SON, 60, 0); M.ekle(S, M.SON, -60, 0); M.ekle(S, 2, 0, 90); const o = kos(S, 2); assert(o.some(e => e.tur === 'nova')); assert.equal(S.c.length, 0); assert.equal(S.puan, 10000); }
{ const S = M.yeni(1); M.ekle(S, 9, 0, 0); M.ekle(S, 8, 60, 0); assert(kos(S, 12).some(e => e.tur === 'bitti'), 'taşınca biter'); }
{ const S = M.yeni(1); for (let i = 0; i < 4; i++) M.ekle(S, i, i * 25, 0); assert.equal(M.nabizAt(S), null); S.nabiz = 99; assert.equal(M.nabizAt(S).length, 2); assert.equal(S.c.length, 2); }
console.log('testler geçti');
if (process.argv[2] === 'denge') for (const [ad, usta] of [['özenli', 1], ['acemi', .5], ['rastgele', 0]]) {
  const R = [];
  for (let s = 1; s <= 12; s++) {
    const S = M.yeni(s * 77); let t = 0;
    while (!S.bitti && S.atis < 600) {
      let en = -1e9, a = Math.random() * 6.28;
      if (Math.random() < usta) for (let i = 0; i < 48; i++) {
        const f = i / 48 * 6.283, c = M.carpma(S, f);
        const v = (c.b?.t === S.eldeki ? 100 : 0) - c.d * .8 - (c.b ? Math.abs(c.b.t - S.eldeki) * 5 : 0);
        if (v > en) { en = v; a = f; }
      }
      M.firlat(S, a); kos(S, .9); if (S.nabiz >= 12 && S.c.some(b => b.dis > .3)) M.nabizAt(S);
    }
    R.push(S);
  }
  const o = f => R.map(f).sort((a, b) => a - b); const at = o(S => S.atis);
  console.log(ad, 'atış', at.join(' '), '| en büyük', o(S => S.enBuyuk).join(' '), '| puan', o(S => S.puan)[6], '| zincir', o(S => S.zincirMax)[6]);
}
