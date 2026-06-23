# Project History — Medi Depot Order Management System

## 2026-06-23 — Proje Başlangıcı & Tam Çalışan MVP

### Karar: Ne İnşa Ediyoruz?

Medi Depot (Palmyra 1 Trading LLC) için dahili bir Order Management Portal.

**Problem:**
- Shopify'dan order gelince PO formu elle dolduruluyor → markaya Outlook'tan gönderiliyor
- Tracking takibi manuel yapılıyor, ClickUp'ta task elle açılıyor
- Her şey ayrı araçlarda, her adım tekrar tekrar insan eli gerektiriyor

**Çözüm:**
- Shopify webhook ile order anında sisteme düşer ve PO formu otomatik oluşur
- Sales person 7 adımlı iş akışını takip ederek durumu ilerletir
- PO onaylanınca PDF indirilir, Outlook'tan manuel gönderilir (gelecekte: otomatik Graph API)
- ClickUp'ta task otomatik açılır (gelecekte: API entegrasyonu)

---

## Gerçek İş Akışı (7 Adım)

```
1. pending              → Shopify order düştü, işlem bekliyor
2. vendor_contacted     → Markaya cost / stok / kargo soruldu
3. customer_confirmed   → Müşteri adresini teyit etti
4. po_ready             → PO hazır, onay bekleniyor
5. po_sent              → PO Outlook'tan markaya gönderildi
6. tracking_requested   → 5 gün sonra aynı mail thread'den tracking soruldu
7. completed            → Tracking alındı, ClickUp task comment'e eklendi
```

### Detaylı Akış

1. Shopify'dan order gelince portal'a düşer, `pending` durumunda bekler.
2. Sales person markaya (vendor) cost, stok ve kargo maliyetini sorar → `vendor_contacted`.
3. Stok varsa müşteriye adres teyit emaili atılır.
   - Olumsuzsa: müşteriye alternatif ürün önerilir veya cancel + refund başlatılır.
4. Müşteri adresi teyit edince PO hazırlanır → `customer_confirmed`.
5. PO, Microsoft Outlook üzerinden markaya gönderilir (PDF eki) → `po_sent`.
   - Aynı anda ClickUp'ta task açılır: adı `EE-{MMDD}-{order_number}`, status: "PO REVIEW"
6. PO gönderiminden 5 gün sonra, aynı email thread üzerinden tracking sorulur → `tracking_requested`.
7. Markanın tracking yanıtı, ClickUp task'ın comment bölümüne kaydedilir → `completed`.

---

## Teknik Mimari

### Stack

| Katman | Teknoloji |
|--------|-----------|
| Framework | Next.js 14 — App Router, TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Veritabanı | Supabase (PostgreSQL + RLS + Auth) |
| Auth | Supabase Auth — 2 kullanıcı, email/şifre |
| PDF | @react-pdf/renderer |
| E-posta | Microsoft Outlook / Graph API (planlanıyor) |
| Görev | ClickUp API (planlanıyor) |
| Deploy | Vercel (webhook serverless function) |

### PO Numarası Formatı

```
EE-{MMDD}-{shopify_order_number}
Örnek: EE-0622-2166
```

### Veritabanı Şeması

| Tablo | Açıklama |
|-------|----------|
| `vendors` | Tedarikçi/marka kayıtları |
| `orders` | Shopify orderları + 7 adımlı status |
| `order_items` | Order kalemleri (sku, cost_price, vendor_id) |
| `po_forms` | PO formu (draft/approved/sent), ücretler, yorumlar |

**Not:** `quote_forms` tablosu kullanılmayacak ve sistemden tamamen çıkarıldı.

### Supabase orders tablosu — ek kolonlar

```sql
clickup_task_id text    -- ClickUp task ID (entegrasyon sonrası dolar)
po_sent_at      timestamptz -- PO'nun gönderildiği zaman
```

---

## Planlanan Entegrasyonlar

### Microsoft Outlook / Graph API

- PO PDF'ini Outlook'tan markaya göndermek
- Aynı mail thread'den 5 gün sonra tracking sormak
- Markanın yanıtını parse etmek

### ClickUp API

- PO onaylanınca task otomatik oluşturulur
- Task adı: `EE-{MMDD}-{order_number}`
- Task status: "PO REVIEW"
- Description: müşteri adı + ürün listesi
- Tracking yanıtı task'a comment olarak eklenir

---

## Tamamlanan İş

- [x] Next.js 14 + Supabase + TypeScript altyapısı
- [x] Shopify webhook endpoint (HMAC doğrulama)
- [x] 7 adımlı order status akışı
- [x] Supabase Auth (login korumalı portal)
- [x] Orders listesi + filtre sayfası
- [x] Order detay sayfası
- [x] OrderActions bileşeni — stepper UI ile iş akışı
- [x] PO PDF oluşturma (@react-pdf/renderer)
- [x] PO PDF görsel tasarım revizyonu (branded header, panel layout, tablo)
- [x] Quote sistemi tamamen kaldırıldı
- [x] Dashboard (bekleyen / PO gönderildi / tamamlanan)
- [x] Build doğrulaması — TypeScript sıfır hata

## Bekleyen İş

- [ ] Microsoft Graph API entegrasyonu (Outlook PO gönderimi)
- [ ] 5 günlük tracking email otomasyonu (aynı thread)
- [ ] ClickUp API entegrasyonu (task otomatik oluşturma)
- [ ] ClickUp'a tracking comment yazma
- [ ] Supabase migration — `quote_forms` tablosunu kaldır, yeni kolonları ekle
- [ ] Vendor yönetim sayfası (`/settings/vendors`)
- [ ] Cost price düzenleme (order detay sayfasında inline edit)
- [ ] Shopify prod webhook kaydı
