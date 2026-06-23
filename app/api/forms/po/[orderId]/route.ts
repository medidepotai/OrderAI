import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { renderToBuffer, Document } from '@react-pdf/renderer'
import React from 'react'
import { POFormPDF } from '@/lib/pdf/po-form'
import type { Order, POForm } from '@/types'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { orderId } = await params

  const { data: order } = await supabase
    .from('orders')
    .select('*, order_items(*, vendor:vendors(*)), po_forms(*)')
    .eq('id', orderId)
    .single()

  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const poForm: POForm = order.po_forms?.[0]
  const element = React.createElement(POFormPDF, { order: order as Order, poForm }) as React.ReactElement<{ children?: React.ReactNode }>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const buffer = await renderToBuffer(element as any)

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${order.po_number}-PO.pdf"`,
    },
  })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { orderId } = await params
  const body = await req.json()

  const { data: poForm } = await supabase
    .from('po_forms')
    .select('id')
    .eq('order_id', orderId)
    .single()

  if (!poForm) return NextResponse.json({ error: 'PO form not found' }, { status: 404 })

  const updates: Record<string, unknown> = { ...body }
  if (body.status === 'approved') {
    updates.approved_by = user.id
    updates.approved_at = new Date().toISOString()
  }

  const { data, error } = await supabase
    .from('po_forms')
    .update(updates)
    .eq('id', poForm.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (body.status === 'approved') {
    await supabase
      .from('orders')
      .update({ status: 'po_ready' })
      .eq('id', orderId)
  }

  return NextResponse.json(data)
}
