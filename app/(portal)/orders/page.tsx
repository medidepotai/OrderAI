import { createServerSupabaseClient } from '@/lib/supabase-server'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'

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
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  vendor_contacted: 'bg-orange-100 text-orange-800 border-orange-200',
  customer_confirmed: 'bg-purple-100 text-purple-800 border-purple-200',
  po_ready: 'bg-blue-100 text-blue-800 border-blue-200',
  po_sent: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  tracking_requested: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const supabase = await createServerSupabaseClient()
  const { status } = await searchParams

  let query = supabase
    .from('orders')
    .select('id, po_number, customer_name, customer_email, total_price, status, shopify_created_at, order_items(name)')
    .order('shopify_created_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const { data: orders } = await query
  const all = orders ?? []

  const filters = [
    { label: 'All', value: '' },
    { label: 'Pending', value: 'pending' },
    { label: 'Vendor Contacted', value: 'vendor_contacted' },
    { label: 'PO Sent', value: 'po_sent' },
    { label: 'Completed', value: 'completed' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">Orders</h1>
        <span className="text-sm text-slate-400">{all.length} orders</span>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/orders?status=${f.value}` : '/orders'}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors border ${
              status === f.value || (!status && !f.value)
                ? 'bg-[#1a2744] text-white border-[#1a2744]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50">
              <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">PO #</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">Customer</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">Products</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">Amount</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">Date</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {all.map((order) => (
              <tr key={order.id} className="border-b last:border-0 hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <span className="font-mono text-xs font-semibold text-slate-700">{order.po_number}</span>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{order.customer_name}</p>
                  {order.customer_email && (
                    <p className="text-xs text-slate-400">{order.customer_email}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600 max-w-[200px]">
                  <p className="truncate text-xs">
                    {(order.order_items as { name: string }[])?.map((i) => i.name).join(', ') ?? '—'}
                  </p>
                </td>
                <td className="px-4 py-3 font-medium text-slate-800">
                  ${Number(order.total_price).toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${STATUS_COLOR[order.status] ?? 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                    {STATUS_LABEL[order.status] ?? order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-400">
                  {new Date(order.shopify_created_at).toLocaleDateString('en-US')}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/orders/${order.id}`}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View <ExternalLink size={12} />
                  </Link>
                </td>
              </tr>
            ))}
            {all.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                  {status ? `No orders with status "${STATUS_LABEL[status] ?? status}"` : 'No orders yet'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
