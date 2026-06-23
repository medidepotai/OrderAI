import { createServerSupabaseClient } from '@/lib/supabase-server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import OrderActions from '@/components/orders/OrderActions'
import type { Order } from '@/types'

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  vendor_contacted: 'Vendor Contacted',
  customer_confirmed: 'Customer Confirmed',
  po_ready: 'PO Ready',
  po_sent: 'PO Sent',
  tracking_requested: 'Tracking Requested',
  completed: 'Completed',
}
const STATUS_COLOR: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  vendor_contacted: 'bg-orange-100 text-orange-800',
  customer_confirmed: 'bg-purple-100 text-purple-800',
  po_ready: 'bg-blue-100 text-blue-800',
  po_sent: 'bg-indigo-100 text-indigo-800',
  tracking_requested: 'bg-cyan-100 text-cyan-800',
  completed: 'bg-green-100 text-green-800',
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createServerSupabaseClient()
  const { id } = await params

  const { data: order } = await supabase
    .from('orders')
    .select('*, order_items(*, vendor:vendors(*)), po_forms(*)')
    .eq('id', id)
    .single()

  if (!order) notFound()

  const o = order as Order
  const poForm = o.po_forms?.[0] ?? null
  const addr = o.shipping_address

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center gap-3">
        <Link href="/orders" className="text-slate-400 hover:text-slate-700 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-xl font-bold text-slate-800 font-mono">{o.po_number}</h1>
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLOR[o.status]}`}>
          {STATUS_LABEL[o.status]}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Left: Order Info */}
        <div className="col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-600">Customer Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-semibold text-slate-800">{o.customer_name}</p>
              {o.customer_email && <p className="text-slate-500">{o.customer_email}</p>}
              {o.customer_phone && <p className="text-slate-500">{o.customer_phone}</p>}
              <div className="pt-2 border-t mt-2">
                <p className="text-xs text-slate-400 mb-1 font-medium uppercase tracking-wide">Ship To</p>
                <p className="text-slate-700">{addr.address1}</p>
                {addr.address2 && <p className="text-slate-700">{addr.address2}</p>}
                <p className="text-slate-700">{addr.city}, {addr.province} {addr.zip}</p>
                <p className="text-slate-700">{addr.country}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-600">Line Items</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="text-left px-4 py-2 text-xs font-medium text-slate-400">SKU</th>
                    <th className="text-left px-4 py-2 text-xs font-medium text-slate-400">Product</th>
                    <th className="text-left px-4 py-2 text-xs font-medium text-slate-400">Vendor</th>
                    <th className="text-right px-4 py-2 text-xs font-medium text-slate-400">Qty</th>
                    <th className="text-right px-4 py-2 text-xs font-medium text-slate-400">Sale</th>
                    <th className="text-right px-4 py-2 text-xs font-medium text-slate-400">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {o.order_items?.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{item.sku || '—'}</td>
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-slate-800">{item.name}</p>
                        {item.variant_title && <p className="text-xs text-slate-400">{item.variant_title}</p>}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500 text-xs">
                        {item.vendor?.name ?? <span className="text-orange-500">Unassigned</span>}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{item.quantity}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">${Number(item.unit_price).toFixed(2)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">${Number(item.cost_price).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t px-4 py-3 flex justify-end gap-6 text-sm">
                <span className="text-slate-400">Total: <span className="font-bold text-slate-900">${Number(o.total_price).toFixed(2)}</span></span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Actions */}
        <div className="space-y-4">
          <OrderActions order={o} poForm={poForm} />
        </div>
      </div>
    </div>
  )
}
