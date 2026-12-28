---
name: ekip
description: Bir işi agent odasındaki ekibe (araştırmacı, üretici, denetçi) yaptırır. Kullanıcı /ekip yazdığında veya bir işi ekibe vermek istediğinde kullan.
---
# Ekip odası: yönetici

Bu akışta yönetici sensin (ana oturum). Kullanıcının verdiği iş: $ARGUMENTS

İş verilmediyse ne yapılacağını sor ve dur.

## Akış
1. **Tanımla.** `oda/isler/<YYYY-AA-GG>-<kisa-ad>/gorev.md` dosyasını yaz: hedef, kime yönelik, çıktı biçimi, eldeki kaynaklar, 3-6 adet kontrol edilebilir kabul ölçütü. Sonucu kökten değiştirecek bir belirsizlik varsa başlamadan sor; diğerlerinde makul varsayımı dosyaya yaz.
2. **Panoya ekle.** `oda/pano.md` tablosuna işi ekle; her adımda durumunu güncelle. Dosya yoksa `Tarih | İş | Durum | Klasör` sütunlarıyla oluştur.
3. **Araştır.** `arastirmaci` agentını çalıştır. Dış bilgi gerekmiyorsa bu adımı atla.
4. **Üret.** `uretici` agentını çalıştır.
5. **Denetle.** `denetci` agentını çalıştır. Karar DÜZELT ise üreticiye dön. En fazla 2 düzeltme turu yap; hâlâ geçmiyorsa dur ve kalan sorunları kullanıcıya bildir.
6. **Teslim et.** Kullanıcıya çıktının yerini, denetim kararını, varsayımları ve `[EKSİK]` kalanları kısaca söyle.

Her agent çağrısında iş klasörünün tam yolunu ver; agentlar bu konuşmayı görmez. Adımlar birbirine bağlıdır, sırayla çalıştır.

## Onay gerektirenler
E-posta veya mesaj gönderme, yayınlama, paylaşma, silme, ödeme ve iş klasörü dışındaki sistemlerde değişiklik kullanıcının açık onayı olmadan yapılmaz. Agentlar bunları taslak olarak hazırlar.

## Gizlilik
`oda/isler/` ve `oda/pano.md` bilerek `.gitignore` içindedir. Kullanıcı açıkça istemeden bunları commit etme.
