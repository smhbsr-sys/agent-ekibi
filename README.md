# agent-ekibi

Claude Code içinde birlikte çalışan küçük bir agent ekibi.

| Rol | Görevi | Dosya |
|---|---|---|
| Yönetici | İşi tanımlar, dağıtır, teslim eder | `.claude/skills/ekip/SKILL.md` |
| Araştırmacı | Kaynaklı bilgi toplar | `.claude/agents/arastirmaci.md` |
| Üretici | Çıktıyı hazırlar | `.claude/agents/uretici.md` |
| Denetçi | Kontrol eder, ONAY veya DÜZELT der | `.claude/agents/denetci.md` |

## Kullanım
Bu depoyu Claude Code'da aç ve işi anlat:

```
/ekip Şu üç ürünü karşılaştıran bir sayfalık rapor hazırla: ...
```

İşler `oda/isler/` altında, durumları `oda/pano.md` içinde tutulur. Örnek bir iş: `oda/ornek/toplanti-notu/` (veriler kurgusal).

## Gizlilik
`oda/isler/` ve `oda/pano.md` git'e eklenmez, yani yalnızca çalıştığın makinede kalır. Bulut oturumunda kalıcı olmaları için çıktıları ayrıca kaydet.

## Yeni rol eklemek
`.claude/agents/` altına yeni bir `.md` dosyası koy ve `SKILL.md` içindeki akışa ekle.
