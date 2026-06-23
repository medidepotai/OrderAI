export type OrderStatus =
  | 'pending'           // Shopify'dan düştü, işlem bekliyor
  | 'vendor_contacted'  // Markaya cost/stok soruldu
  | 'customer_confirmed'// Müşteri adres teyit etti
  | 'po_ready'          // PO hazır, Outlook draft'ta onay bekliyor
  | 'po_sent'           // PO markaya gönderildi
  | 'tracking_requested'// Tracking bilgisi markaya soruldu
  | 'completed'         // Tracking alındı

export type POFormStatus = 'draft' | 'approved' | 'sent'

export interface ShippingAddress {
  name: string
  address1: string
  address2?: string
  city: string
  province: string
  zip: string
  country: string
  phone?: string
}

export interface Vendor {
  id: string
  name: string
  email: string | null
  address: string | null
  account_number: string | null
  created_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  vendor_id: string | null
  shopify_line_item_id: string
  sku: string
  name: string
  variant_title: string | null
  quantity: number
  unit_price: number
  cost_price: number
  created_at: string
  vendor?: Vendor
}

export interface Order {
  id: string
  shopify_order_id: string
  shopify_order_number: string
  po_number: string
  customer_name: string
  customer_email: string | null
  customer_phone: string | null
  shipping_address: ShippingAddress
  subtotal_price: number
  shipping_price: number
  total_price: number
  status: OrderStatus
  clickup_task_id: string | null
  po_sent_at: string | null
  shopify_created_at: string
  created_at: string
  order_items?: OrderItem[]
  po_forms?: POForm[]
}

export interface POForm {
  id: string
  order_id: string
  vendor_id: string | null
  handling_fee: number
  shipping_fee: number
  other_fee: number
  comments: string
  status: POFormStatus
  approved_by: string | null
  approved_at: string | null
  sent_at: string | null
  created_at: string
  vendor?: Vendor
}

export interface ShopifyOrderPayload {
  id: number
  order_number: number
  created_at: string
  email: string | null
  phone: string | null
  subtotal_price: string
  total_shipping_price_set: {
    shop_money: { amount: string }
  }
  total_price: string
  shipping_address: {
    name: string
    address1: string
    address2?: string
    city: string
    province: string
    zip: string
    country: string
    phone?: string
  }
  line_items: Array<{
    id: number
    sku: string
    name: string
    title: string
    variant_title: string | null
    quantity: number
    price: string
    vendor: string | null
  }>
}
