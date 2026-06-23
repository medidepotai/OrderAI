# Medi Depot — Order Management Portal

## Proje Özeti

**Müşteri:** Palmyra 1 Trading LLC (dba Medi Depot)
**Hedef:** Shopify dropship order'larını PO iş akışıyla yöneten dahili portal.

## Stack

- Next.js 14 App Router + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (PostgreSQL + RLS + Auth)
- @react-pdf/renderer (PO PDF üretimi)
- Microsoft Graph API — Outlook email (planlanıyor)
- ClickUp API — task yönetimi (planlanıyor)

## İş Akışı (7 Adım)

```
pending → vendor_contacted → customer_confirmed → po_ready → po_sent → tracking_requested → completed
```

1. Shopify order düşer → `pending`
2. Markaya cost/stok sorulur → `vendor_contacted`
3. Müşteri adres teyit eder → `customer_confirmed`
4. PO onaylanır, PDF indirilir → `po_ready`
5. PO Outlook'tan markaya gönderilir; ClickUp task açılır → `po_sent`
6. 5 gün sonra aynı thread'den tracking sorulur → `tracking_requested`
7. Tracking yanıtı ClickUp comment'e kaydedilir → `completed`

## PO Numarası

`EE-{MMDD}-{shopify_order_number}` → örn. `EE-0622-2166`

## Önemli Dosyalar

| Dosya | Amaç |
|-------|------|
| `types/index.ts` | Tip tanımları — Order, POForm, OrderStatus |
| `lib/supabase.ts` | Browser Supabase client |
| `lib/supabase-server.ts` | Server Supabase client (next/headers) |
| `lib/shopify.ts` | HMAC doğrulama + PO numarası üretimi |
| `lib/pdf/po-form.tsx` | PO PDF şablonu (@react-pdf/renderer) |
| `app/api/webhooks/shopify/route.ts` | Shopify webhook endpoint |
| `app/api/forms/po/[orderId]/route.ts` | PO PDF stream + durum güncelleme |
| `app/api/orders/[id]/route.ts` | Order status güncelleme PATCH |
| `components/orders/OrderActions.tsx` | 7 adımlı stepper UI + eylem butonları |
| `supabase/migrations/001_initial_schema.sql` | Veritabanı şeması |

## Kurallar

- `'use client'` gerektiren bileşenler `lib/supabase.ts` kullanır (browser client)
- Server components ve route handler'lar `lib/supabase-server.ts` kullanır
- Quote ile ilgili HİÇBİR kod eklenmez — sistem tamamen PO odaklı
- Status enum: `pending | vendor_contacted | customer_confirmed | po_ready | po_sent | tracking_requested | completed`
- `quote_forms` tablosuna hiçbir şey yazılmaz

## Env Variables

```
SHOPIFY_SHOP_DOMAIN=
SHOPIFY_ADMIN_ACCESS_TOKEN=
SHOPIFY_WEBHOOK_SECRET=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=
```

## Geliştirme

```bash
npm run dev     # localhost:3000
npm run build   # production build
npx tsc --noEmit  # tip kontrolü
```

## Sonraki Entegrasyonlar

- **Microsoft Graph API:** PO'yu Outlook'tan otomatik gönder, 5 gün sonra aynı thread'den tracking sor
- **ClickUp API:** PO onaylanınca `EE-{MMDD}-{order_number}` adlı task oluştur, tracking yanıtını comment'e ekle
