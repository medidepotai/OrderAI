'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, Download, Eye, FileText, Send, ClipboardList, Truck } from 'lucide-react'
import type { Order, POForm } from '@/types'

interface Props {
  order: Order
  poForm: POForm | null
}

const STATUS_STEPS: { key: Order['status']; label: string }[] = [
  { key: 'pending',            label: 'Pending' },
  { key: 'vendor_contacted',   label: 'Vendor Contacted' },
  { key: 'customer_confirmed', label: 'Customer Confirmed' },
  { key: 'po_ready',           label: 'PO Ready' },
  { key: 'po_sent',            label: 'PO Sent' },
  { key: 'tracking_requested', label: 'Tracking Requested' },
  { key: 'completed',          label: 'Completed' },
]

const STEP_INDEX: Record<string, number> = Object.fromEntries(
  STATUS_STEPS.map((s, i) => [s.key, i])
)

export default function OrderActions({ order, poForm }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function updateStatus(status: Order['status'], extra?: Record<string, unknown>) {
    setLoading(status)
    await fetch(`/api/orders/${order.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, ...extra }),
    })
    setLoading(null)
    router.refresh()
  }

  async function approvePO() {
    setLoading('po-approve')
    await fetch(`/api/forms/po/${order.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved' }),
    })
    setLoading(null)
    router.refresh()
  }

  function downloadPDF() {
    window.open(`/api/forms/po/${order.id}`, '_blank')
  }

  const currentStep = STEP_INDEX[order.status] ?? 0
  const poStatus = poForm?.status ?? 'draft'

  return (
    <div className="space-y-4">
      {/* Progress Stepper */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-600">Workflow</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5">
          {STATUS_STEPS.map((step, i) => (
            <div key={step.key} className="flex items-center gap-2">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                i < currentStep
                  ? 'bg-green-500 text-white'
                  : i === currentStep
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 text-slate-400'
              }`}>
                {i < currentStep ? '✓' : i + 1}
              </div>
              <span className={`text-xs ${
                i === currentStep ? 'font-semibold text-blue-700' :
                i < currentStep ? 'text-green-600' : 'text-slate-400'
              }`}>
                {step.label}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-600">Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">

          {/* Step 1 → 2: Vendor contacted */}
          {order.status === 'pending' && (
            <Button
              size="sm"
              className="w-full text-xs gap-1.5 bg-orange-500 hover:bg-orange-600"
              onClick={() => updateStatus('vendor_contacted')}
              disabled={!!loading}
            >
              <ClipboardList size={13} />
              {loading === 'vendor_contacted' ? 'Saving...' : 'Vendor Contacted'}
            </Button>
          )}

          {/* Step 2 → 3: Customer confirmed address */}
          {order.status === 'vendor_contacted' && (
            <Button
              size="sm"
              className="w-full text-xs gap-1.5 bg-purple-600 hover:bg-purple-700"
              onClick={() => updateStatus('customer_confirmed')}
              disabled={!!loading}
            >
              <CheckCircle size={13} />
              {loading === 'customer_confirmed' ? 'Saving...' : 'Customer Confirmed Address'}
            </Button>
          )}

          {/* Step 3 → 4: Approve PO */}
          {order.status === 'customer_confirmed' && poStatus === 'draft' && (
            <>
              <Button
                size="sm"
                variant="outline"
                className="w-full text-xs gap-1.5"
                onClick={downloadPDF}
              >
                <Eye size={13} /> Preview PO
              </Button>
              <Button
                size="sm"
                className="w-full text-xs gap-1.5 bg-blue-600 hover:bg-blue-700"
                onClick={approvePO}
                disabled={!!loading}
              >
                <FileText size={13} />
                {loading === 'po-approve' ? 'Approving...' : 'Approve PO'}
              </Button>
            </>
          )}

          {/* Step 4 → 5: Download + mark sent */}
          {(order.status === 'customer_confirmed' && poStatus === 'approved') || order.status === 'po_ready' ? (
            <>
              <Button
                size="sm"
                variant="outline"
                className="w-full text-xs gap-1.5"
                onClick={downloadPDF}
              >
                <Download size={13} /> Download PO (for Outlook)
              </Button>
              <Button
                size="sm"
                className="w-full text-xs gap-1.5 bg-blue-700 hover:bg-blue-800"
                onClick={() => updateStatus('po_sent', { po_sent_at: new Date().toISOString() })}
                disabled={!!loading}
              >
                <Send size={13} />
                {loading === 'po_sent' ? 'Saving...' : 'PO Sent via Outlook'}
              </Button>
            </>
          ) : null}

          {/* Step 5 → 6: Tracking requested */}
          {order.status === 'po_sent' && (
            <>
              <div className="text-xs text-slate-400 text-center py-1">
                PO sent — follow up in 5 days for tracking
              </div>
              <Button
                size="sm"
                variant="outline"
                className="w-full text-xs gap-1.5"
                onClick={() => updateStatus('tracking_requested')}
                disabled={!!loading}
              >
                <Truck size={13} />
                {loading === 'tracking_requested' ? 'Saving...' : 'Tracking Requested'}
              </Button>
            </>
          )}

          {/* Step 6 → 7: Completed */}
          {order.status === 'tracking_requested' && (
            <Button
              size="sm"
              className="w-full text-xs gap-1.5 bg-green-600 hover:bg-green-700"
              onClick={() => updateStatus('completed')}
              disabled={!!loading}
            >
              <CheckCircle size={13} />
              {loading === 'completed' ? 'Saving...' : 'Mark Completed'}
            </Button>
          )}

          {order.status === 'completed' && (
            <div className="text-xs text-green-600 font-medium text-center py-2 flex items-center justify-center gap-1.5">
              <CheckCircle size={14} /> Order Completed
            </div>
          )}

          {/* Always show: view PO */}
          {currentStep >= 2 && order.status !== 'customer_confirmed' && (
            <Button
              size="sm"
              variant="outline"
              className="w-full text-xs gap-1.5 border-slate-200"
              onClick={downloadPDF}
            >
              <Eye size={13} /> View PO
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Order Meta */}
      <div className="text-xs text-slate-400 space-y-1 px-1">
        <p>Order date: {new Date(order.shopify_created_at).toLocaleDateString('en-US')}</p>
        <p>Shopify: #{order.shopify_order_number}</p>
        {order.po_sent_at && (
          <p>PO sent: {new Date(order.po_sent_at).toLocaleDateString('en-US')}</p>
        )}
        {order.clickup_task_id && (
          <p className="text-blue-500">ClickUp: {order.clickup_task_id}</p>
        )}
      </div>
    </div>
  )
}
