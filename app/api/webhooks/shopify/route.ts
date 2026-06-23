import { NextRequest, NextResponse } from 'next/server'
import { verifyShopifyWebhook, generatePONumber } from '@/lib/shopify'
import { createServiceClient } from '@/lib/supabase-server'
import type { ShopifyOrderPayload } from '@/types'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const hmac = req.headers.get('x-shopify-hmac-sha256') ?? ''
  const topic = req.headers.get('x-shopify-topic') ?? ''

  if (!verifyShopifyWebhook(body, hmac)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (topic !== 'orders/create') {
    return NextResponse.json({ ok: true })
  }

  const payload: ShopifyOrderPayload = JSON.parse(body)
  const supabase = createServiceClient()

  const poNumber = generatePONumber(
    String(payload.order_number),
    payload.created_at
  )

  const shippingAddress = payload.shipping_address
    ? {
        name: payload.shipping_address.name,
        address1: payload.shipping_address.address1,
        address2: payload.shipping_address.address2 ?? '',
        city: payload.shipping_address.city,
        province: payload.shipping_address.province,
        zip: payload.shipping_address.zip,
        country: payload.shipping_address.country,
        phone: payload.shipping_address.phone ?? '',
      }
    : {}

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      shopify_order_id: String(payload.id),
      shopify_order_number: String(payload.order_number),
      po_number: poNumber,
      customer_name: payload.shipping_address?.name ?? 'Unknown',
      customer_email: payload.email,
      customer_phone: payload.phone ?? payload.shipping_address?.phone,
      shipping_address: shippingAddress,
      subtotal_price: parseFloat(payload.subtotal_price),
      shipping_price: parseFloat(
        payload.total_shipping_price_set?.shop_money?.amount ?? '0'
      ),
      total_price: parseFloat(payload.total_price),
      shopify_created_at: payload.created_at,
    })
    .select()
    .single()

  if (orderError) {
    console.error('Order insert error:', orderError)
    return NextResponse.json({ error: 'DB error' }, { status: 500 })
  }

  const items = payload.line_items.map((item) => ({
    order_id: order.id,
    shopify_line_item_id: String(item.id),
    sku: item.sku ?? '',
    name: item.name,
    variant_title: item.variant_title,
    quantity: item.quantity,
    unit_price: parseFloat(item.price),
    cost_price: 0,
  }))

  await supabase.from('order_items').insert(items)

  await supabase.from('po_forms').insert({ order_id: order.id })

  return NextResponse.json({ ok: true })
}
