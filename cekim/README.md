# Çekim

Merkezdeki çekime gökcismi fırlatılan fizik bulmacası. Aynı iki cisim birleşip bir büyüğüne dönüşür; küme halkanın dışına taşarsa oyun biter. `index.html` tarayıcıda doğrudan açılır, derleme adımı yok.

- `motor.js`: fizik ve kurallar. Zorluk ayarları baştaki `AYAR` nesnesinde.
- `bolumler.js`: görevli bölümler; yeni bölüm eklemek için listeye satır ekle, `node test.js bolum` ile ölç.
- `gok.js`: gezegen yüzeyleri (görsel dosyası yok, hepsi kodla üretilir).
- `oyun.js`: ekran, girdi, ses.
- `node test.js`: testler. `node test.js denge`: botla zorluk ölçümü.
