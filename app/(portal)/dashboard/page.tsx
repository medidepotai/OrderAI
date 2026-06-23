import { createServerSupabaseClient } from '@/lib/supabase-server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Clock, Send, PackageCheck, TrendingUp } from 'lucide-react'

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

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()

  const { data: orders } = await supabase
    .from('orders')
    .select('id, po_number, customer_name, status, total_price, created_at')
    .order('created_at', { ascending: false })
    .limit(10)

  const all = orders ?? []
  const pending   = all.filter((o) => o.status === 'pending').length
  const poSent    = all.filter((o) => o.status === 'po_sent').length
  const completed = all.filter((o) => o.status === 'completed').length

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Pending</CardTitle>
            <Clock size={18} className="text-yellow-500" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-800">{pending}</p>
            <p className="text-xs text-slate-400 mt-1">Awaiting action</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">PO Sent</CardTitle>
            <Send size={18} className="text-blue-500" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-800">{poSent}</p>
            <p className="text-xs text-slate-400 mt-1">Awaiting tracking</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Completed</CardTitle>
            <PackageCheck size={18} className="text-green-500" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-800">{completed}</p>
            <p className="text-xs text-slate-400 mt-1">Out of last 10 orders</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <TrendingUp size={16} />
            Recent Orders
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="text-left px-4 py-2 font-medium text-slate-500 text-xs">PO #</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500 text-xs">Customer</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500 text-xs">Amount</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500 text-xs">Status</th>
              </tr>
            </thead>
            <tbody>
              {all.map((order) => (
                <tr key={order.id} className="border-b hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5">
                    <Link href={`/orders/${order.id}`} className="font-mono text-blue-600 hover:underline text-xs">
                      {order.po_number}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-slate-700">{order.customer_name}</td>
                  <td className="px-4 py-2.5 text-slate-700">${Number(order.total_price).toFixed(2)}</td>
                  <td className="px-4 py-2.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[order.status] ?? 'bg-slate-100 text-slate-600'}`}>
                      {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                  </td>
                </tr>
              ))}
              {all.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-400 text-sm">
                    No orders yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
