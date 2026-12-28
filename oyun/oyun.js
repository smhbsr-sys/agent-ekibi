// Lokumcu: çizim, girdi, ses. Kurallar kurallar.js içinde.
{
const K = Kurallar, { W, H, TAS } = K, $ = i => document.getElementById(i);
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAT = [0, // ad, ana renk, gölge, ışık
  ['gül', '#ff5f93', '#c92a62', '#ffa3c1'], ['fıstık', '#8ccb3f', '#568f1a', '#c3ec86'], ['limon', '#ffd93b', '#d79e00', '#fff09a'],
  ['nane', '#3fcfc4', '#128f8b', '#a0f0e6'], ['portakal', '#ff8a2b', '#c95400', '#ffc07f'], ['dut', '#9a63ea', '#6231ad', '#cda9ff'],
  ['taş şeker', '#d9cfd6', '#9c8c98', '#fff']];
const tv = $('tahta'), cx = tv.getContext('2d');
let S, faz = 'bekle', cs = 40, zincir = 0, takastan = false, sayac = 0, dusus = 0, yerde = 0, sarsinti = 0, son = 0, saat = 0;
let vis = new Map(), giden = [], isin = [], toz = [], yazi = [], tut = null, basili = {}, rekor = 0, sesli = true;
try { rekor = +localStorage.getItem('lokumcu.rekor') || 0; sesli = localStorage.getItem('lokumcu.ses') !== '0'; } catch {}

// ---- Lokum çizimi: her tat ayrı siluet, renk körlüğünde de ayrışır ----
function yol(c, k, s) {
  const r = s * .43; k.beginPath();
  if (c === 1) { for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, q = r * (.93 + .1 * Math.cos(a * 6)); k.lineTo(Math.cos(a) * q, Math.sin(a) * q); } }
  else if (c === 2) k.roundRect(-r * .92, -r * .92, r * 1.84, r * 1.84, s * .13);
  else if (c === 3) { k.moveTo(-r * 1.12, 0); k.quadraticCurveTo(-r * .75, -r * .2, -r * .6, -r * .62); k.quadraticCurveTo(0, -r * 1.2, r * .6, -r * .62); k.quadraticCurveTo(r * .75, -r * .2, r * 1.12, 0); k.quadraticCurveTo(r * .75, r * .2, r * .6, r * .62); k.quadraticCurveTo(0, r * 1.2, -r * .6, r * .62); k.quadraticCurveTo(-r * .75, r * .2, -r * 1.12, 0); }
  else if (c === 4) { k.moveTo(0, -r * 1.12); k.quadraticCurveTo(r * .35, -r * .35, r * 1.1, 0); k.quadraticCurveTo(r * .8, r * .8, 0, r * 1.05); k.quadraticCurveTo(-r * .8, r * .8, -r * 1.1, 0); k.quadraticCurveTo(-r * .35, -r * .35, 0, -r * 1.12); }
  else if (c === 5) k.arc(0, 0, r * .98, 0, 7);
  else if (c === 6) { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.lineTo(Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06); } }
  else [[-.9, .5], [-.95, -.4], [-.3, -.95], [.5, -.85], [.97, -.2], [.85, .7], [.1, .97]].forEach(([x, y]) => k.lineTo(x * r, y * r));
  k.closePath();
}
let onbellek = {};
function sprite(c, s, yuz, b) {
  const ad = c + s + yuz + '|' + b;
  if (onbellek[ad]) return onbellek[ad];
  const t = document.createElement('canvas'), k = t.getContext('2d'), T = TAT[c]; t.width = t.height = Math.ceil(b);
  k.translate(b / 2, b * .48); k.lineJoin = 'round';
  k.save(); k.translate(0, b * .06); yol(c, k, b); k.fillStyle = k.strokeStyle = T[2]; k.lineWidth = b * .06; k.fill(); k.stroke(); k.restore();
  yol(c, k, b); k.strokeStyle = T[1]; k.lineWidth = b * .06;
  const g = k.createLinearGradient(0, -b * .45, 0, b * .4); g.addColorStop(0, T[3]); g.addColorStop(.45, T[1]); g.addColorStop(1, T[1]);
  k.fillStyle = g; k.stroke(); k.fill();
  k.save(); yol(c, k, b); k.clip();
  if (s === 'h' || s === 'v') { k.save(); if (s === 'v') k.rotate(Math.PI / 2); k.fillStyle = 'rgba(255,255,255,.88)'; for (const y of [-.36, .22]) k.fillRect(-b, y * b, 2 * b, b * .12); k.restore(); }
  k.fillStyle = 'rgba(255,255,255,.75)'; // pudra şekeri
  for (let i = 0; i < 9; i++) { k.beginPath(); k.arc(Math.sin(i * 7.3 + c) * b * .34, -b * .3 + Math.cos(i * 4.1) * b * .09, b * (.014 + i % 3 * .009), 0, 7); k.fill(); }
  k.restore();
  if (s === 'b') { k.strokeStyle = '#fff'; k.lineWidth = b * .07; yol(c, k, b * .92); k.stroke(); k.fillStyle = '#ffd23f'; k.strokeStyle = '#a86a00'; k.lineWidth = b * .025; k.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = b * (i % 2 ? .08 : .18); k.lineTo(Math.cos(a) * q, -b * .31 + Math.sin(a) * q); } k.closePath(); k.fill(); k.stroke(); }
  // yüz
  const m = '#3b0a26', e = b * .13, y = b * .02; k.fillStyle = k.strokeStyle = m; k.lineWidth = b * .045; k.lineCap = 'round';
  for (const i of [-1, 1]) {
    k.beginPath();
    if (yuz === 'kirp' || c === TAS) { k.moveTo(i * e - b * .045, y); k.lineTo(i * e + b * .045, y); k.stroke(); }
    else { k.ellipse(i * e, y, b * .045, b * .06, 0, 0, 7); k.fill(); k.fillStyle = '#fff'; k.beginPath(); k.arc(i * e + b * .015, y - b * .022, b * .017, 0, 7); k.fill(); k.fillStyle = m; }
    if (c !== TAS) { k.fillStyle = 'rgba(200,20,80,.28)'; k.beginPath(); k.ellipse(i * b * .23, y + b * .1, b * .05, b * .032, 0, 0, 7); k.fill(); k.fillStyle = m; }
  }
  k.beginPath();
  if (yuz === 'korku' && c !== TAS) { k.ellipse(0, y + b * .14, b * .045, b * .055, 0, 0, 7); k.fill(); }
  else if (c === TAS) { k.arc(0, y + b * .19, b * .07, Math.PI * 1.15, Math.PI * 1.85); k.stroke(); }
  else { k.arc(0, y + b * .07, b * .075, .25, Math.PI - .25); k.stroke(); }
  return onbellek[ad] = t;
}
const DPR = () => Math.min(devicePixelRatio || 1, 3);
function ciz(k, c, s, x, y, yuz, olcek = 1, b = cs) { const p = sprite(c, s, yuz, Math.round(b * DPR())), d = b * olcek; k.drawImage(p, x + (b - d) / 2, y + (b - d) / 2, d, d); }

// ---- Müşteriler ----
const M = [['#f29a3f', '#fff1dc', 'Mırnav Hanım', 'kedi'], ['#9a6238', '#e9c79c', 'Ayı Rıfkı', 'ayi'], ['#f4eef2', '#ffc2d2', 'Pamuk Teyze', 'tavsan'], ['#e4572e', '#fff', 'Tilki Suat', 'tilki'], ['#7d6bb5', '#e6dcff', 'Baykuş Hoca', 'baykus']];
function musteri(mod) {
  const [r, a, , t] = M[S.musteri], c = '#3b0a26';
  const kulak = { kedi: `<path d="M26 50L28 10 56 30zM94 50L92 10 64 30z" fill="${r}"/><path d="M33 34l1-14 12 11zM87 34l-1-14-12 11z" fill="#ffb3b3"/>`, tilki: `<path d="M22 54L22 8 58 32zM98 54L98 8 62 32z" fill="${r}"/><path d="M27 22l-5-14 14 9zM93 22l5-14-14 9z" fill="${c}"/>`, ayi: `<circle cx="30" cy="28" r="15" fill="${r}"/><circle cx="90" cy="28" r="15" fill="${r}"/><circle cx="30" cy="28" r="8" fill="${a}"/><circle cx="90" cy="28" r="8" fill="${a}"/>`, tavsan: `<ellipse cx="43" cy="24" rx="11" ry="24" fill="${r}"/><ellipse cx="77" cy="24" rx="11" ry="24" fill="${r}"/><ellipse cx="43" cy="26" rx="5" ry="16" fill="${a}"/><ellipse cx="77" cy="26" rx="5" ry="16" fill="${a}"/>`, baykus: `<path d="M24 46L22 14 60 28 98 14 96 46z" fill="${r}"/>` }[t];
  const goz = mod === 'mutlu' ? `<path d="M36 58q7-10 14 0M70 58q7-10 14 0" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` : `<circle cx="43" cy="56" r="6" fill="${c}"/><circle cx="77" cy="56" r="6" fill="${c}"/><circle cx="45" cy="54" r="2" fill="#fff"/><circle cx="79" cy="54" r="2" fill="#fff"/>${mod === 'kizgin' ? `<path d="M32 43l17 6M88 43l-17 6" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` : ''}`;
  const agiz = t === 'baykus' ? '<path d="M53 62h14l-7 12z" fill="#ffb52e"/>' : `<ellipse cx="60" cy="65" rx="6" ry="4" fill="${c}"/>` + (mod === 'mutlu' ? `<path d="M48 72h24q-3 14-12 14t-12-14z" fill="#8f1138"/>` : mod === 'kizgin' ? `<path d="M50 82q10-9 20 0" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>` : `<path d="M49 74q5.5 6 11 0q5.5 6 11 0" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`);
  $('musteri').innerHTML = `<path d="M14 114q4-26 46-26t46 26z" fill="#c81e55"/><path d="M44 90q16 14 32 0l-4 24H48z" fill="#fff"/>${kulak}<ellipse cx="60" cy="60" rx="42" ry="37" fill="${r}"/>${t === 'baykus' ? `<circle cx="43" cy="56" r="17" fill="${a}"/><circle cx="77" cy="56" r="17" fill="${a}"/>` : `<ellipse cx="60" cy="74" rx="23" ry="18" fill="${a}"/>`}${t === 'kedi' ? `<path d="M34 72L10 68M34 78L11 82M86 72l24-4M86 78l23 4" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/><path d="M52 25l2 11M60 23v13M68 25l-2 11" stroke="#b85f12" stroke-width="5" stroke-linecap="round"/>` : ''}${goz}${agiz}`;
}

// ---- Gösterge ----
let modBit = 0, eskiMod = '';
function gosterge() {
  $('puan').textContent = S.puan.toLocaleString('tr'); $('seviye').textContent = S.seviye; $('rekor').textContent = Math.max(rekor, S.puan).toLocaleString('tr');
  $('takas').innerHTML = Array.from({ length: K.AYAR.takasMax }, (_, i) => `<i class="${i < S.takas ? 'd' : ''}"></i>`).join('');
  $('takas').setAttribute('aria-label', S.takas + ' takas hakkı');
  $('soz').textContent = `${M[S.musteri][2]}, ${S.sabir} parça bekler`;
  $('sabir').style.width = S.sabir / S.sabirMax * 100 + '%';
  $('istek').innerHTML = S.siparis.map(o => `<span class="${o.kalan ? '' : 'ok'}" aria-label="${o.kalan} ${TAT[o.c][0]}"><canvas data-c="${o.c}"></canvas>${o.kalan}</span>`).join('');
  $('istek').querySelectorAll('canvas').forEach(t => ufak(t, k => ciz(k, +t.dataset.c, '', 0, 0, '', 1, 40), 40, 40));
  ufak($('sonraki'), k => {
    const h = S.sonraki.h, x0 = Math.min(...h.map(q => q.x)), x1 = Math.max(...h.map(q => q.x)), y0 = Math.min(...h.map(q => q.y)), y1 = Math.max(...h.map(q => q.y)), b = 25;
    h.forEach(q => ciz(k, q.c, '', (78 - (x1 - x0 + 1) * b) / 2 + (q.x - x0) * b, (62 - (y1 - y0 + 1) * b) / 2 + (q.y - y0) * b, '', 1, b));
  }, 78, 62);
  modla();
}
function modla() {
  const mod = saat < modBit ? 'mutlu' : S.sabir < 7 ? 'kizgin' : 'normal';
  if (mod + S.musteri !== eskiMod) { eskiMod = mod + S.musteri; musteri(mod); }
}
function ufak(t, f, w, h) { const d = DPR(); t.width = w * d; t.height = h * d; const k = t.getContext('2d'); k.scale(d, d); f(k); }

// ---- Ses ----
let ac;
function nota(f, t = 0, sure = .16, tip = 'triangle', g = .14) {
  if (!sesli || !ac) return;
  const o = ac.createOscillator(), v = ac.createGain(), z = ac.currentTime + t; o.type = tip; o.frequency.setValueAtTime(f, z);
  v.gain.setValueAtTime(g, z); v.gain.exponentialRampToValueAtTime(.001, z + sure); o.connect(v).connect(ac.destination); o.start(z); o.stop(z + sure);
}
const GAM = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
function sesAc() { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch {} }

// ---- Akış ----
function basla() { S = K.yeniOyun((Math.random() * 2 ** 31) | 0); vis.clear(); giden = []; isin = []; toz = []; yazi = []; tut = null; basili = {}; dusus = yerde = zincir = 0; takastan = false; modBit = 0; faz = 'dus'; gosterge(); }
function koy(x, y, metin, boy = .6) { yazi.push({ x, y, metin, boy, t: 0 }); }
function birak(sert) {
  const yer = K.kilitle(S); for (const q of yer) vis.set(q.id, { x: q.x, y: q.y0, v: sert ? 34 : 8 });
  nota(150, 0, .09, 'sine', .25); if (sert) sarsinti = 4;
  if (S.bitti) return bit(); // tepsi doldu
  zincir = 0; takastan = false; faz = 'otur';
}
function patlat() {
  const r = K.adim(S, zincir + 1);
  if (!r) return tur();
  zincir++; giden = r.giden; isin = r.isin; sayac = 0; faz = 'patla'; modBit = saat + 900;
  let mx = 0, my = 0; r.giden.forEach((q, i) => {
    mx += q.x; my += q.y;
    for (let j = 0; j < (az ? 2 : 7); j++) toz.push({ x: q.x + .5, y: q.y + .5, u: (Math.random() - .5) * 9, w: -Math.random() * 7, t: 0, c: j % 3 ? TAT[q.c][1] : '#fff', r: .05 + Math.random() * .08 });
  });
  mx /= r.giden.length; my /= r.giden.length;
  koy(mx, my, '+' + r.puan); if (zincir > 1) koy(3, Math.max(1.5, my - 1.3), zincir + 'x zincir', 1);
  if (r.isin.length || zincir > 2) sarsinti = 9;
  GAM.slice(Math.min(zincir - 1, 5)).slice(0, 4).forEach((f, i) => nota(f, i * .055));
  if (r.isin.length) nota(90, 0, .35, 'sawtooth', .12);
  gosterge();
}
function tur() {
  const e = K.turSonu(S, takastan);
  if (e === 'bitti') return bit();
  if (e === 'teslim') { koy(3, 4, 'Afiyet olsun!', .95); koy(3, 5.2, '+' + S.odul, .8); [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .1, .3)); modBit = 0; }
  if (e === 'gitti') { koy(3, 5, 'Müşteri gitti!', .85); sarsinti = 12; nota(180, 0, .4, 'sawtooth', .1); nota(120, .15, .5, 'sawtooth', .1); }
  if (!takastan) { K.cikar(S); dusus = yerde = 0; if (S.bitti) { gosterge(); return bit(); } }
  faz = 'dus'; gosterge();
}
function bit() {
  faz = 'bitti'; const yeni = S.puan > rekor; if (yeni) { rekor = S.puan; try { localStorage.setItem('lokumcu.rekor', rekor); } catch {} }
  [440, 370, 311, 220].forEach((f, i) => nota(f, i * .16, .35)); gosterge();
  perde('Tepsi doldu', [`${S.puan.toLocaleString('tr')} puan${yeni ? ', yeni rekor!' : ''}`, `${S.teslim} sipariş teslim ettin`, `En uzun zincir: ${S.zincirMax}`], 'Yeniden oyna');
}
function perde(b, L, d, not = '') { $('pbas').textContent = b; $('pic').innerHTML = L.map(t => `<li>${t}</li>`).join(''); $('basla').textContent = d; $('pnot').textContent = not; $('perde').hidden = false; $('basla').focus({ preventScroll: true }); }
const KURAL = ['<b>Diz:</b> Aynı tattan 3 lokum yan yana ya da üst üste gelince siparişe gider.', '<b>Takas et:</b> Tepsideki bir lokumu komşusuna sürükle. Eşleşme yapmıyorsa geri döner.', '<b>Doldur:</b> Tam dolan satır da paketlenir.', '<b>Yetiştir:</b> Müşterinin sabrı biterse alttan taş şeker gelir. Taşı, yanında eşleşme yaparak kır.', '<b>Büyüt:</b> 4\'lü şerit, 5\'li yıldız lokum verir.'];
const YARDIM = matchMedia('(hover: hover)').matches ? 'Ok tuşları: taşı ve döndür. Boşluk: bırak. P: duraklat.' : 'Boş yerde kaydır: taşı. Dokun: döndür. Hızla aşağı çek: bırak.';
let onceki = '';
function duraklat() { if (faz === 'mola' || faz === 'bitti' || faz === 'bekle') return; onceki = faz; faz = 'mola'; basili = {}; tut = null; perde('Mola', KURAL, 'Devam et', YARDIM); }
function devam() {
  sesAc(); $('perde').hidden = true; document.activeElement?.blur();
  if (faz === 'mola') faz = onceki; else basla();
}

function hareket(t) {
  if (faz !== 'dus') return false;
  if (t === 'sol' || t === 'sag') { const o = K.oynat(S, t === 'sol' ? -1 : 1, 0); if (o) { yerde = Math.min(yerde, 150); nota(330, 0, .03, 'square', .025); } return o; }
  if (t === 'don') { if (K.dondur(S)) { yerde = Math.min(yerde, 150); nota(440, 0, .05, 'triangle', .08); } }
  if (t === 'in') { if (K.oynat(S, 0, 1)) { dusus = 0; S.puan++; $('puan').textContent = S.puan.toLocaleString('tr'); return true; } return false; }
  if (t === 'at') { while (K.oynat(S, 0, 1)) S.puan += 2; birak(true); }
}
function takasDene(x, y, a, b) {
  const p = S.g[y][x], q = S.g[b]?.[a]; if (!q) return;
  if (K.takasla(S, x, y, a, b)) { vis.set(p.id, { x, y, v: 0 }); vis.set(q.id, { x: a, y: b, v: 0 }); zincir = 0; takastan = true; faz = 'otur'; nota(600, 0, .08); nota(800, .05, .08); gosterge(); }
  else { vis.set(p.id, { x: x + (a - x) * .45, y: y + (b - y) * .45, v: 0 }); nota(140, 0, .12, 'square', .05); if (!S.takas) koy(3, 3, 'Takas hakkın yok', .55); }
}

// ---- Girdi ----
const hucrede = e => { const r = tv.getBoundingClientRect(); return [(e.clientX - r.left - PAY) / cs, (e.clientY - r.top - PAY) / cs]; };
tv.addEventListener('pointerdown', e => {
  if (faz !== 'dus' || tut) return;
  e.preventDefault(); try { tv.setPointerCapture(e.pointerId); } catch {}
  const [x, y] = hucrede(e), q = S.g[Math.floor(y)]?.[Math.floor(x)];
  tut = { id: e.pointerId, x, y, ax: x, ay: y, y0: y, t: performance.now(), tk: !!q && q.c !== TAS, oynadi: false, parca: S.parca };
});
tv.addEventListener('pointermove', e => {
  if (!tut || e.pointerId !== tut.id) return;
  const [x, y] = hucrede(e), dx = x - tut.ax, dy = y - tut.ay; tut.sy = y;
  if (tut.tk) { if (Math.max(Math.abs(dx), Math.abs(dy)) > .45) { const a = Math.floor(tut.x), b = Math.floor(tut.y); tut.oynadi = true; if (faz === 'dus') { const yat = Math.abs(dx) > Math.abs(dy); takasDene(a, b, a + (yat ? Math.sign(dx) : 0), b + (yat ? 0 : Math.sign(dy))); } tut = null; } return; }
  if (S.parca !== tut.parca && !S.parca) return;
  if (Math.abs(dx) > .7) { tut.oynadi = true; hareket(dx < 0 ? 'sol' : 'sag'); tut.ax += Math.sign(dx) * .8; tut.ay = y; }
  else if (dy > .8) { tut.oynadi = true; if (performance.now() - tut.t > 200) hareket('in'); tut.ay += .8; }
});
const kalk = e => {
  if (!tut || e.pointerId !== tut.id) return; const t = tut; tut = null; if (e.type === 'pointercancel') return;
  const dy = (t.sy ?? t.y) - t.y0;
  if (!t.oynadi) hareket('don'); else if (!t.tk && dy > 1.6 && performance.now() - t.t < 260) hareket('at');
};
tv.addEventListener('pointerup', kalk); tv.addEventListener('pointercancel', kalk);
const TUS = { ArrowLeft: 'sol', ArrowRight: 'sag', ArrowDown: 'in', ArrowUp: 'don', a: 'sol', d: 'sag', s: 'in', w: 'don', x: 'don', ' ': 'at' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === 'p' || k === 'Escape') { if (faz === 'mola') devam(); else duraklat(); return; }
  const t = TUS[k]; if (!t || !$('perde').hidden || (e.target.closest('button') && k === ' ')) return;
  e.preventDefault(); if (e.repeat) return;
  hareket(t); if (t === 'sol' || t === 'sag' || t === 'in') basili[t] = t === 'in' ? 60 : 170;
});
addEventListener('keyup', e => { delete basili[TUS[e.key.length === 1 ? e.key.toLowerCase() : e.key]]; });
document.querySelectorAll('#tus button').forEach(b => {
  const t = b.dataset.t;
  b.addEventListener('pointerdown', e => { if (e.button) return; hareket(t); if (t === 'sol' || t === 'sag') basili[t] = 200; });
  for (const o of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(o, () => delete basili[t]);
  b.addEventListener('click', e => { if (!e.detail) hareket(t); else b.blur(); }); // klavyeden basış
  b.addEventListener('contextmenu', e => e.preventDefault());
});
$('basla').onclick = devam; $('dur').onclick = () => faz === 'mola' ? devam() : duraklat();
function sesGoster() { $('dalga').style.display = sesli ? '' : 'none'; $('ses').setAttribute('aria-label', sesli ? 'Sesi kapat' : 'Sesi aç'); }
$('ses').onclick = () => { sesli = !sesli; sesAc(); sesGoster(); $('ses').blur(); try { localStorage.setItem('lokumcu.ses', sesli ? '1' : '0'); } catch {} };
document.addEventListener('visibilitychange', () => document.hidden && duraklat());
addEventListener('blur', () => { basili = {}; });

// ---- Kare döngüsü ----
function guncelle(dt) {
  if (faz === 'mola' || faz === 'bekle' || faz === 'bitti') return;
  let durgun = true;
  const canli = new Set();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = S.g[y][x]; if (!q) continue; canli.add(q.id);
    let p = vis.get(q.id); if (!p) { vis.set(q.id, p = { x, y: y, v: 0 }); }
    if (faz === 'patla') continue;
    if (p.x !== x) { const d = x - p.x, a = dt * .012; p.x = Math.abs(d) <= a ? x : p.x + Math.sign(d) * a; durgun = false; }
    if (p.y < y) { p.v += dt * .075; p.y = Math.min(y, p.y + p.v * dt / 1000); if (p.y === y) { p.v = 0; p.ez = 1; } durgun = false; }
    else if (p.y > y) { p.y = Math.max(y, p.y - dt * .012); durgun = false; } else p.v = 0;
    if (p.ez) p.ez = Math.max(0, p.ez - dt / 140);
  }
  for (const id of vis.keys()) if (!canli.has(id)) vis.delete(id);
  if (faz === 'patla') { sayac += dt; if (sayac > 250) { giden = []; isin = []; K.yercekimi(S); faz = 'otur'; } }
  else if (faz === 'otur') { if (durgun) patlat(); }
  else if (faz === 'dus') {
    for (const t in basili) if ((basili[t] -= dt) <= 0) { hareket(t); if (t in basili) basili[t] = 45; if (faz !== 'dus') return; }
    if (tut?.tk) return; // takas için basılıyken parça bekler
    if (K.sigar(S, { ...S.parca, y: S.parca.y + 1 })) { yerde = 0; dusus += dt; if (dusus > K.AYAR.dusme(S.seviye)) { dusus = 0; K.oynat(S, 0, 1); } }
    else if ((yerde += dt) > 420) birak(false);
  }
}
const PAY = 12;
function cizim(dt) {
  const d = DPR(); cx.setTransform(d, 0, 0, d, 0, 0); const w = W * cs, h = H * cs;
  cx.clearRect(0, 0, w + PAY * 2, h + PAY * 2);
  // bakır tepsi
  const g = cx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ffcf9a'); g.addColorStop(.5, '#d9813f'); g.addColorStop(1, '#a8501f');
  cx.fillStyle = g; cx.beginPath(); cx.roundRect(0, 0, w + PAY * 2, h + PAY * 2, 20); cx.fill();
  cx.strokeStyle = 'rgba(255,240,220,.65)'; cx.lineWidth = 2; cx.beginPath(); cx.roundRect(3, 3, w + PAY * 2 - 6, h + PAY * 2 - 6, 17); cx.stroke();
  cx.save(); cx.translate(PAY, PAY);
  cx.beginPath(); cx.roundRect(-3, -3, w + 6, h + 6, 11); cx.fillStyle = '#571a41'; cx.fill(); cx.clip();
  cx.fillStyle = '#64214c'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { cx.beginPath(); cx.roundRect(x * cs + 2, y * cs + 2, cs - 4, cs - 4, cs * .2); cx.fill(); }
  if (sarsinti > .2) { if (!az) cx.translate((Math.random() - .5) * sarsinti, (Math.random() - .5) * sarsinti); sarsinti *= Math.exp(-dt / 90); }
  const dolu = S.g[2].some(Boolean) || S.g[3].some(Boolean);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = S.g[y][x]; if (!q) continue; const p = vis.get(q.id) || { x, y };
    const ez = az ? 0 : Math.sin((p.ez || 0) * Math.PI) * .16, kirp = (saat + q.id * 733) % 4200 < 130;
    const X = p.x * cs, Y = p.y * cs; cx.save(); cx.translate(X + cs / 2, Y + cs); cx.scale(1 + ez, 1 - ez);
    if (tut?.tk && Math.floor(tut.x) === x && Math.floor(tut.y) === y) { cx.fillStyle = 'rgba(255,255,255,.35)'; cx.beginPath(); cx.roundRect(-cs / 2, -cs, cs, cs, cs * .2); cx.fill(); }
    ciz(cx, q.c, q.s, -cs / 2, -cs, kirp ? 'kirp' : dolu ? 'korku' : ''); cx.restore();
  }
  if (S.parca && faz !== 'patla' && faz !== 'otur' || S.parca && takastan) {
    if (faz !== 'bitti') for (const q of K.golge(S)) { cx.strokeStyle = TAT[q.c][3]; cx.lineWidth = 2.5; cx.setLineDash([5, 4]); cx.beginPath(); cx.roundRect(q.x * cs + 4, q.y * cs + 4, cs - 8, cs - 8, cs * .2); cx.stroke(); } cx.setLineDash([]);
    for (const q of S.parca.h) ciz(cx, q.c, '', (S.parca.x + q.x) * cs, (S.parca.y + q.y) * cs, '');
  }
  const f = Math.min(1, sayac / 250);
  if (faz === 'patla') {
    cx.fillStyle = `rgba(255,255,255,${.85 * (1 - f)})`;
    for (const i of isin) { if (i.s === 'h') cx.fillRect(0, (i.y + .2 + f * .3) * cs, w, cs * .6 * (1 - f)); if (i.s === 'v') cx.fillRect((i.x + .2 + f * .3) * cs, 0, cs * .6 * (1 - f), h); if (i.s === 'b') { cx.beginPath(); cx.arc((i.x + .5) * cs, (i.y + .5) * cs, cs * 2 * f, 0, 7); cx.fill(); } }
    for (const q of giden) ciz(cx, q.c, q.s, q.x * cs, q.y * cs, 'kirp', f < .3 ? 1 + f * .6 : Math.max(0, 1.18 * (1 - (f - .3) / .7)));
  }
  if (faz !== 'mola') { toz = toz.filter(p => (p.t += dt) < 600); for (const p of toz) { p.w += dt * .025; p.x += p.u * dt / 1000; p.y += p.w * dt / 1000; } }
  for (const p of toz) { cx.globalAlpha = 1 - p.t / 600; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x * cs, p.y * cs, p.r * cs, 0, 7); cx.fill(); }
  yazi = yazi.filter(y => (y.t += dt) < 1100); cx.textAlign = 'center'; cx.lineJoin = 'round';
  for (const y of yazi) {
    cx.globalAlpha = Math.min(1, (1100 - y.t) / 350); cx.font = `800 ${y.boy * cs}px "Baloo 2",Nunito,sans-serif`; const yw = cx.measureText(y.metin).width / 2 + 4;
    const X = Math.max(yw, Math.min(w - yw, (y.x + .5) * cs)), Y = (y.y + .7 - (az ? 0 : y.t / 1100)) * cs;
    cx.strokeStyle = '#a01243'; cx.lineWidth = cs * .16; cx.strokeText(y.metin, X, Y); cx.fillStyle = '#fff'; cx.fillText(y.metin, X, Y);
  }
  cx.globalAlpha = 1; cx.restore();
}
function kare(z) { const dt = Math.min(50, z - son); son = z; if (faz !== 'mola') saat += dt; guncelle(dt); modla(); cizim(dt); requestAnimationFrame(kare); }
function boyutla() {
  const r = $('kutu').getBoundingClientRect(); cs = Math.max(16, Math.floor(Math.min((r.width - PAY * 2) / W, (r.height - PAY * 2) / H, 60)));
  const w = W * cs + PAY * 2, h = H * cs + PAY * 2, d = DPR(); tv.width = w * d; tv.height = h * d; tv.style.width = w + 'px'; tv.style.height = h + 'px'; onbellek = {};
}
// arka plan: kavanoz rafları
{ let s = ''; for (let r = 0; r < 4; r++) { const y = 230 + r * 215; s += `<rect y="${y}" width="1200" height="14" fill="var(--raf)"/>`; for (let i = 0; i < 9; i++) { const x = 20 + i * 134, h = 100 + (i * 37 + r * 53) % 50; s += `<rect x="${x + 14}" y="${y - h - 16}" width="66" height="18" rx="6" fill="var(--raf)"/><rect x="${x}" y="${y - h}" width="94" height="${h}" rx="20" fill="var(--kav)"/>`; for (let j = 0; j < 8; j++) s += `<circle cx="${x + 19 + j % 4 * 19}" cy="${y - 14 - (j >> 2) * 21}" r="9" fill="var(--raf)"/>`; } } $('arka').innerHTML = s; }

function ilk(d) {
  sesGoster();
  if (d?.S) { S = d.S; if (S.bitti) { faz = 'dus'; bit(); } else { faz = 'dus'; if (!S.parca) { K.yercekimi(S); faz = 'otur'; } duraklat(); } }
  else { // açılış: yarı dolu örnek tepsi
    S = K.yeniOyun(7); S.parca.y = 1;
    ['.......', '5.....2', '14..3.1', '3214.42', '1132543', '4251134'].forEach((r, i) => [...r].forEach((c, x) => { if (c !== '.') S.g[H - 6 + i][x] = { c: +c, s: i === 4 && x === 3 ? 'h' : i === 5 && x === 2 ? 'b' : '', id: ++S.id }; }));
    perde('Tepsiyi hazırla', KURAL, 'Başla', YARDIM);
  }
  const boy = new ResizeObserver(boyutla); boy.observe($('kutu')); boyutla(); gosterge(); requestAnimationFrame(z => { son = z; kare(z); });
}
const hot = window.claude?.hot; hot?.snapshot?.(() => faz === 'bekle' ? {} : { S });
if (hot?.ready) hot.ready(ilk); else ilk(hot?.data);
}
