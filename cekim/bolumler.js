// Çekim: görevli bölümler. Yeni bölüm eklemek için listeye satır ekle, sonra: node cekim/test.js bolum
// hedef: {tur:'cisim', t, n} birleşerek t türünden n tane | {tur:'zincir', n} | {tur:'puan', n}
// atis: sınır. yildiz: [3 yıldız, 2 yıldız] için en çok kullanılabilecek atış.
// kural: uydu [{R, r, hiz, a}] | merkez [[x,y]..], mdon (dönüş) | daral (atış başına), enaz | girdap | bas [[t,x,y]..]
(function (root) {
  const cift = [[-40, 0], [40, 0]];
  const L = [
    { ad: 'İlk ışık', not: 'Aynı cisimleri birleştir', atis: 12, yildiz: [6, 9], hedef: [{ tur: 'cisim', t: 4, n: 1 }] },
    { ad: 'Zincirleme', not: 'Bir saniye içinde art arda birleştir', atis: 22, yildiz: [9, 15], hedef: [{ tur: 'zincir', n: 4 }] },
    { ad: 'Kızıl ikizler', not: 'İkizler birbirine değerse Venüs olur', atis: 18, yildiz: [10, 14], hedef: [{ tur: 'cisim', t: 4, n: 2 }] },
    { ad: 'Uydu', not: 'Uydu önüne geleni iter', atis: 20, yildiz: [11, 15], hedef: [{ tur: 'cisim', t: 5, n: 1 }], kural: { uydu: [{ R: 62, r: 8, hiz: .7, a: 0 }] } },
    { ad: 'Daralan halka', not: 'Halka her atışta küçülür', atis: 36, yildiz: [23, 29], hedef: [{ tur: 'cisim', t: 5, n: 2 }], kural: { daral: 1, enaz: 62 } },
    { ad: 'Enkaz alanı', not: 'Dağınık bir sistem devraldın', atis: 40, yildiz: [24, 31], hedef: [{ tur: 'cisim', t: 6, n: 2 }], kural: { bas: [[5, -8, 4], [4, 30, 20], [3, 28, -22], [1, -40, -20], [4, -38, 26], [2, 2, -38], [0, 6, 44], [3, 58, 0]] } },
    { ad: 'Girdap', not: 'Çekim cisimleri döndürür', atis: 42, yildiz: [28, 35], hedef: [{ tur: 'cisim', t: 5, n: 2 }, { tur: 'zincir', n: 4 }], kural: { girdap: 110 } },
    { ad: 'Çift çekirdek', not: 'Cisim yakın olan merkeze düşer', atis: 36, yildiz: [23, 29], hedef: [{ tur: 'cisim', t: 5, n: 2 }], kural: { merkez: cift } },
    { ad: 'Uydu kuşağı', not: 'Üç uydunun arasından geçir', atis: 36, yildiz: [25, 30], hedef: [{ tur: 'cisim', t: 6, n: 1 }], kural: { uydu: [0, 1, 2].map(i => ({ R: 72, r: 7, hiz: .55, a: i * 2.094 })) } },
    { ad: 'Son nefes', not: 'Halka daralıyor, Neptün bekliyor', atis: 72, yildiz: [48, 60], hedef: [{ tur: 'cisim', t: 7, n: 1 }], kural: { daral: .5, enaz: 72 } },
    { ad: 'Dans', not: 'İki çekirdek birbirinin çevresinde döner', atis: 54, yildiz: [37, 45], hedef: [{ tur: 'cisim', t: 6, n: 1 }, { tur: 'puan', n: 3000 }], kural: { merkez: cift, mdon: .25 } },
    { ad: 'Satürn’ün doğuşu', not: 'Uzun yol: Satürn’ü oluştur', atis: 145, yildiz: [108, 125], hedef: [{ tur: 'cisim', t: 8, n: 1 }], kural: { uydu: [{ R: 84, r: 6, hiz: -.4, a: 1 }] } },
  ];
  if (typeof module !== 'undefined') module.exports = L; else root.Bolumler = L;
})(this);
