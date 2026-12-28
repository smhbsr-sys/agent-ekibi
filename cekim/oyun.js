// Çekim: ekran, girdi, ses. Fizik motor.js, gezegen yüzeyleri gok.js içinde.
{
const M = Motor, { SINIR, ATIS, AYAR, SON } = M, $ = i => document.getElementById(i);
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tv = $('uzay'), k = tv.getContext('2d'), arka = document.createElement('canvas');
let S, w, h, d, ox, oy, o, aci = -Math.PI / 2, bekle = 0, basili = {}, tutulan = null, son = 0, birikim = 0, saat = 0, sars = 0, parla = 0;
let dalga = [], toz = [], yazi = [], afis = null, rekor = 0, kesif = 0, sesli = true, ilkler = 0;
try { rekor = +localStorage.getItem('cekim.rekor') || 0; kesif = +localStorage.getItem('cekim.kesif') || 0; sesli = localStorage.getItem('cekim.ses') !== '0'; ilkler = +localStorage.getItem('cekim.atis') || 0; } catch {}
const yaz = (a, v) => { try { localStorage.setItem('cekim.' + a, v); } catch {} };
const say = n => n.toLocaleString('tr');

// ---- Yıldız haritası zemini (bir kez çizilir) ----
function boyutla() {
  w = innerWidth; h = innerHeight; d = Math.min(devicePixelRatio || 1, 3); tv.width = w * d; tv.height = h * d;
  const yatay = h < 560 && w > h, ust = yatay ? 10 : 108, alt = yatay ? 10 : 122;
  o = Math.min((w - 16) / 2, (h - ust - alt) / 2) / (ATIS + 12); o = Math.min(o, 3); ox = w / 2; oy = ust + (h - ust - alt) / 2;
  arka.width = tv.width; arka.height = tv.height; const a = arka.getContext('2d'); a.scale(d, d);
  let g = a.createRadialGradient(ox, oy, 0, ox, oy, Math.max(w, h) * .75); g.addColorStop(0, '#174640'); g.addColorStop(.45, '#0d2c29'); g.addColorStop(1, '#061513'); a.fillStyle = g; a.fillRect(0, 0, w, h);
  let t = 9; const r = () => (t = t * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const f = i * .14, q = Math.max(w, h) * (.18 + i * .012), x = ox + Math.cos(f + 2) * q + (r() - .5) * 120, y = oy + Math.sin(f + 2) * q * .8 + (r() - .5) * 120, R = 60 + r() * 130; g = a.createRadialGradient(x, y, 0, x, y, R); const c = i % 3 ? '120,190,165' : '236,130,95'; g.addColorStop(0, `rgba(${c},.05)`); g.addColorStop(1, `rgba(${c},0)`); a.fillStyle = g; a.fillRect(x - R, y - R, R * 2, R * 2); }
  for (let i = 0; i < w * h / 1500; i++) { const p = r() ** 6; a.fillStyle = `rgba(${r() < .2 ? '255,205,170' : '235,245,235'},${.2 + r() * .6})`; a.beginPath(); a.arc(r() * w, r() * h, .4 + p * 1.6, 0, 7); a.fill(); }
  a.strokeStyle = 'rgba(239,233,218,.1)'; a.lineWidth = 1; // takımyıldızlar
  for (let c = 0; c < 9; c++) { let x = r() * w, y = r() * h; a.beginPath(); a.moveTo(x, y); const N = []; for (let i = 0; i < 4; i++) { N.push([x, y]); x += (r() - .5) * 170; y += (r() - .5) * 130; a.lineTo(x, y); } a.stroke(); a.fillStyle = 'rgba(239,233,218,.55)'; for (const [x, y] of N) { a.beginPath(); a.arc(x, y, 1.8, 0, 7); a.fill(); } }
  g = a.createRadialGradient(ox, oy, 0, ox, oy, SINIR * o); g.addColorStop(0, 'rgba(3,12,12,.85)'); g.addColorStop(1, 'rgba(3,14,13,.5)'); a.fillStyle = g; a.beginPath(); a.arc(ox, oy, SINIR * o, 0, 7); a.fill();
  a.strokeStyle = 'rgba(239,233,218,.09)'; for (const q of [25, 50, 75]) { a.beginPath(); a.arc(ox, oy, q * o, 0, 7); a.stroke(); }
  for (let i = 0; i < 12; i++) { const f = i * Math.PI / 6; a.beginPath(); a.moveTo(ox + Math.cos(f) * 25 * o, oy + Math.sin(f) * 25 * o); a.lineTo(ox + Math.cos(f) * SINIR * o, oy + Math.sin(f) * SINIR * o); a.stroke(); }
}

// ---- Gösterge ----
function gosterge() {
  $('puan').textContent = say(S.puan); $('rekor').textContent = 'Rekor ' + say(Math.max(rekor, S.puan));
  const n = $('nabiz'), dolu = S.nabiz >= AYAR.nabizDolu; n.classList.toggle('hazir', dolu); n.firstChild.style.width = S.nabiz / AYAR.nabizDolu * 100 + '%';
  n.lastChild.textContent = dolu ? 'Nabız hazır: küçükleri yut' : 'Nabız'; n.setAttribute('aria-disabled', !dolu);
  const c = $('sonraki').getContext('2d'); c.clearRect(0, 0, 132, 132); Gok.ciz(c, S.sonraki, 66, 66, 24 + S.sonraki * 8, .4, 1);
}
function dizi() {
  $('dizi').innerHTML = Gok.AD.map((a, i) => `<li title="${i <= kesif ? a : 'Henüz keşfedilmedi'}"><canvas width="132" height="132" role="img" aria-label="${i <= kesif ? a : 'Keşfedilmedi'}"></canvas></li>`).join('');
  $('dizi').querySelectorAll('canvas').forEach((t, i) => {
    const c = t.getContext('2d'), r = 32 + i * 2.6;
    if (i <= kesif) Gok.ciz(c, i, 66, 66, i === 10 ? 44 : r, .4, 1);
    else { c.strokeStyle = 'rgba(239,233,218,.5)'; c.lineWidth = 3; c.setLineDash([8, 7]); c.beginPath(); c.arc(66, 66, r, 0, 7); c.stroke(); }
  });
}

// ---- Ses: cisim büyüdükçe kalınlaşan çan ----
let ac;
function sesAc() { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch {} }
function can(f, g = .16, sure = 1.1, t = 0) {
  if (!sesli || !ac) return;
  for (const [kt, gg, s] of [[1, 1, 1], [2.01, .45, .6], [3.02, .2, .35]]) { const q = ac.createOscillator(), v = ac.createGain(), z = ac.currentTime + t; q.frequency.value = f * kt; v.gain.setValueAtTime(0, z); v.gain.linearRampToValueAtTime(g * gg, z + .008); v.gain.exponentialRampToValueAtTime(.0008, z + sure * s); q.connect(v).connect(ac.destination); q.start(z); q.stop(z + sure * s); }
}
const PERDE = [1046, 880, 784, 659, 587, 523, 440, 392, 330, 294, 262];

// ---- Oyun ----
function basla() { S = M.yeni(Math.random() * 2 ** 31); dalga = []; toz = []; yazi = []; afis = null; bekle = 0; parla = sars = 0; $('panel').hidden = true; gosterge(); }
function firlat() {
  if (bekle > 0 || S.bitti) return;
  M.firlat(S, aci); bekle = .42; can(180, .07, .18); if (ilkler < 4) yaz('atis', ++ilkler); gosterge();
}
function nabiz() {
  sesAc(); const g = M.nabizAt(S); if (!g) return;
  for (const b of g) sac(b.x, b.y, Gok.VURGU[b.t], 10); dalga.push({ x: 0, y: 0, t: 0, R: 120, c: '#ff6a4d' }); sars = 10; can(98, .3, 1.6); can(147, .2, 1.4, .06); gosterge();
}
function sac(x, y, c, n) { for (let i = 0; i < (az ? n / 3 : n); i++) { const f = Math.random() * 6.28, v = 15 + Math.random() * 70; toz.push({ x, y, u: Math.cos(f) * v, w: Math.sin(f) * v, t: 0, s: .5 + Math.random() * .5, c, r: .4 + Math.random() * 1.1 }); } }
function olaylar(L) {
  for (const e of L) {
    if (e.tur === 'birlesme') {
      const r = AYAR.yaricap[e.t], c = Gok.VURGU[e.t];
      dalga.push({ x: e.x, y: e.y, t: 0, R: r * 1.9, c }); sac(e.x, e.y, c, 8 + e.t * 4);
      yazi.push({ x: e.x, y: e.y, t: 0, m: '+' + say(e.puan) + (e.zincir > 1 ? '  ×' + e.zincir : ''), b: 13 + Math.min(12, e.t + e.zincir) });
      sars = Math.max(sars, e.t * .8); can(PERDE[e.t] * (1 + Math.min(e.zincir - 1, 7) * .1225), .13 + e.t * .008, .8 + e.t * .12);
      if (e.t > kesif) { kesif = e.t; yaz('kesif', kesif); dizi(); if (e.t > 3) { afis = { t: 0, tur: e.t }; [0, 4, 7, 12].forEach((n, i) => can(392 * 2 ** (n / 12), .1, 1, .12 + i * .09)); } }
    } else if (e.tur === 'nova') {
      parla = 1; sars = 26; dalga.push({ x: e.x, y: e.y, t: 0, R: 240, c: '#fff3c4' }); for (const b of e.giden) sac(b.x, b.y, Gok.VURGU[b.t], 14); sac(e.x, e.y, '#ffd98a', 90);
      yazi.push({ x: 0, y: 0, t: -.6, m: 'Süpernova +10.000', b: 30 }); [65, 98, 131, 196].forEach((f, i) => can(f, .22, 3, i * .05));
    } else if (e.tur === 'bitti') bit();
  }
  if (L.length) gosterge();
}
function bit() {
  const yeni = S.puan > rekor; if (yeni) { rekor = S.puan; yaz('rekor', rekor); } can(110, .25, 2); can(104, .2, 2, .15); sars = 8;
  const t = S.enBuyuk, c = $('pgok').getContext('2d'); c.clearRect(0, 0, 450, 450); Gok.ciz(c, t, 225, 225, 145, .3, 1);
  $('pbas').textContent = yeni ? `${say(S.puan)}, yeni rekor` : `${say(S.puan)} puan`;
  $('pmet').textContent = `Sistem sınırı aştı. En büyük cismin ${Gok.AD[t]}` + (t < SON ? `, sıradaki hedef ${Gok.AD[t + 1]}.` : '.') + (S.zincirMax > 1 ? ` En uzun zincir ×${S.zincirMax}.` : '');
  setTimeout(() => { if (S.bitti) { $('panel').hidden = false; $('tekrar').focus({ preventScroll: true }); } }, 900); gosterge();
}

// ---- Girdi ----
const nisan = e => { const x = e.clientX - ox, y = e.clientY - oy; if (Math.hypot(x, y) > 12) aci = Math.atan2(y, x); };
tv.addEventListener('pointerdown', e => { if (e.button || tutulan !== null) return; sesAc(); tutulan = e.pointerId; try { tv.setPointerCapture(e.pointerId); } catch {} nisan(e); });
tv.addEventListener('pointermove', e => { if (tutulan === null ? e.pointerType === 'mouse' : e.pointerId === tutulan) nisan(e); });
tv.addEventListener('pointerup', e => { if (e.pointerId !== tutulan) return; tutulan = null; nisan(e); firlat(); });
tv.addEventListener('pointercancel', () => { tutulan = null; });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !$('panel').hidden) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { basili[e.key] = 1; e.preventDefault(); }
  else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); sesAc(); if (!e.repeat) firlat(); }
  else if (e.key.toLowerCase() === 'n') nabiz();
});
addEventListener('keyup', e => { delete basili[e.key]; }); addEventListener('blur', () => { basili = {}; });
$('nabiz').onclick = () => { nabiz(); $('nabiz').blur(); };
let emin = 0; $('bastan').onclick = () => { if (S.atis < 5 || performance.now() - emin < 2500) { emin = 0; if (S.puan > rekor) { rekor = S.puan; yaz('rekor', rekor); } basla(); } else { emin = performance.now(); yazi.push({ x: 0, y: -60, t: -1.4, m: 'Baştan başlamak için bir daha bas', b: 18 }); } $('bastan').blur(); };
$('tekrar').onclick = () => { sesAc(); basla(); tv.focus({ preventScroll: true }); };
const sesGoster = () => { $('dalga').style.display = sesli ? '' : 'none'; $('ses').setAttribute('aria-label', sesli ? 'Sesi kapat' : 'Sesi aç'); };
$('ses').onclick = () => { sesli = !sesli; sesAc(); sesGoster(); yaz('ses', sesli ? 1 : 0); $('ses').blur(); };

// ---- Çizim ----
function ciz(dt) {
  k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(arka, 0, 0); k.setTransform(d, 0, 0, d, 0, 0); k.translate(ox, oy);
  if (sars > .3 && !az) k.translate((Math.random() - .5) * sars, (Math.random() - .5) * sars); sars *= Math.exp(-dt * 9);
  const tehlike = S.c.reduce((m, b) => Math.max(m, b.dis / AYAR.tasma), 0), renk = tehlike > .12;
  k.strokeStyle = renk ? '#ff6a4d' : 'rgba(239,233,218,.75)'; k.lineWidth = renk ? 3 : 1.5; k.beginPath(); k.arc(0, 0, SINIR * o, 0, 7); k.stroke();
  k.lineWidth = 1; k.beginPath(); for (let i = 0; i < 120; i++) { const f = i * Math.PI / 60, u = i % 10 ? 2.4 : 5; k.moveTo(Math.cos(f) * (SINIR + 1.5) * o, Math.sin(f) * (SINIR + 1.5) * o); k.lineTo(Math.cos(f) * (SINIR + 1.5 + u) * o, Math.sin(f) * (SINIR + 1.5 + u) * o); } k.stroke();
  // çekim merkezi: içe akan halkalar
  for (let i = 0; i < 3; i++) { const f = az ? i / 3 : 1 - (saat * .35 + i / 3) % 1; k.strokeStyle = `rgba(255,106,77,${.5 * (1 - f)})`; k.lineWidth = 1.5; k.beginPath(); k.arc(0, 0, (2 + f * 14) * o, 0, 7); k.stroke(); }
  if (!S.bitti) {
    const c = M.carpma(S, aci), X = Math.cos(aci), Y = Math.sin(aci), r = AYAR.yaricap[S.eldeki], es = c.b?.t === S.eldeki;
    k.strokeStyle = es ? '#ff6a4d' : 'rgba(239,233,218,.55)'; k.lineWidth = 1.5; k.setLineDash([3, 6]); k.beginPath(); k.moveTo(X * (ATIS - r) * o, Y * (ATIS - r) * o); k.lineTo(X * c.d * o, Y * c.d * o); k.stroke();
    k.beginPath(); k.arc(X * c.d * o, Y * c.d * o, r * o, 0, 7); k.stroke(); k.setLineDash([]);
    const b = 1 - Math.max(0, bekle) / .42; Gok.ciz(k, S.eldeki, X * ATIS * o, Y * ATIS * o, r * o * (.3 + .7 * b), aci, d);
  }
  for (const b of S.c) Gok.ciz(k, b.t, b.x * o, b.y * o, M.yc(b) * o, b.a, d);
  for (const b of S.c) if (b.dis > .25) { k.strokeStyle = '#ff6a4d'; k.lineWidth = 3; k.beginPath(); k.arc(b.x * o, b.y * o, M.yc(b) * o + 3, -1.57, -1.57 + 6.283 * (1 - b.dis / AYAR.tasma)); k.stroke(); }
  dalga = dalga.filter(q => (q.t += dt * 1.9) < 1); for (const q of dalga) { const f = 1 - (1 - q.t) ** 3; k.globalAlpha = 1 - q.t; k.strokeStyle = q.c; k.lineWidth = 7 * (1 - q.t) + 1; k.beginPath(); k.arc(q.x * o, q.y * o, q.R * f * o, 0, 7); k.stroke(); }
  toz = toz.filter(p => (p.t += dt) < p.s); for (const p of toz) { p.x += p.u * dt; p.y += p.w * dt; p.u *= .97; p.w *= .97; k.globalAlpha = 1 - p.t / p.s; k.fillStyle = p.c; k.beginPath(); k.arc(p.x * o, p.y * o, p.r * o, 0, 7); k.fill(); }
  k.textAlign = 'center'; k.lineJoin = 'round'; yazi = yazi.filter(y => (y.t += dt) < 1.1);
  const metin = (m, b, x, y) => { k.font = `600 ${b}px Jost,Futura,sans-serif`; const g = k.measureText(m).width / 2 + 8; x = Math.max(g - ox, Math.min(w - ox - g, x)); k.strokeStyle = 'rgba(4,18,17,.85)'; k.lineWidth = 5; k.strokeText(m, x, y); k.fillStyle = '#fff8e8'; k.fillText(m, x, y); };
  for (const y of yazi) { const f = Math.max(0, y.t); k.globalAlpha = Math.min(1, (1.1 - f) * 3); metin(y.m, y.b, y.x * o, y.y * o - f * 26); }
  k.globalAlpha = 1;
  if (afis) { afis.t += dt; k.globalAlpha = Math.max(0, Math.min(1, afis.t * 5, (2.4 - afis.t) * 3)); metin(Gok.AD[afis.tur] + ' keşfedildi', 34, 0, -SINIR * .62 * o); k.globalAlpha = 1; if (afis.t > 2.4) afis = null; }
  if (ilkler < 3 && !S.bitti) { metin(S.atis ? 'Aynı iki cisim birleşip büyür' : 'Halkada bir yere nişan al, bırak', 19, 0, SINIR * .52 * o); if (S.atis) metin('Küme halkanın dışına taşmasın', 17, 0, SINIR * .52 * o + 26); }
  if (parla > .01) { k.fillStyle = `rgba(255,248,225,${parla * (az ? .4 : .95)})`; k.fillRect(-ox, -oy, w, h); parla *= Math.exp(-dt * 2.2); }
}
function kare(z) {
  const dt = Math.min(.05, (z - son) / 1000); son = z; saat += dt; bekle -= dt;
  if (basili.ArrowLeft) aci -= dt * 2.4; if (basili.ArrowRight) aci += dt * 2.4;
  birikim += dt; while (birikim >= 1 / 60) { birikim -= 1 / 60; olaylar(M.adim(S, 1 / 60)); }
  ciz(dt); requestAnimationFrame(kare);
}
function ilk(v) {
  basla(); if (v?.S && !v.S.bitti) { S = v.S; aci = v.aci; gosterge(); }
  kesif = Math.max(kesif, S.enBuyuk, 3); boyutla(); dizi(); sesGoster(); addEventListener('resize', boyutla);
  // büyük yüzeyleri boş anlarda önceden üret ki ilk birleşmede takılmasın
  let t = 0; const hazir = () => { if (t > SON) return; const c = document.createElement('canvas').getContext('2d'); Gok.ciz(c, t, 0, 0, AYAR.yaricap[t] * o, 0, d); t++; setTimeout(hazir, 60); }; setTimeout(hazir, 300);
  requestAnimationFrame(z => { son = z; kare(z); });
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S, aci }));
if (hot?.ready) hot.ready(ilk); else ilk(hot?.data);
}
