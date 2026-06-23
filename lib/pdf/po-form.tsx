'use client'
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Line,
  Svg,
} from '@react-pdf/renderer'
import type { Order, POForm } from '@/types'

const COMPANY = {
  name: 'Palmyra 1 Trading LLC',
  dba: 'Medi Depot',
  address1: '2224 NJ-37 E, Suite 3',
  address2: 'Toms River, NJ 08753',
  email: 'support@medidepot.com',
  phone: '(848) 281-3416',
}

const NAVY   = '#0f1f45'
const ACCENT = '#1d6fa4'
const SILVER = '#e8edf3'
const RULE   = '#c8d3de'
const MUTED  = '#64748b'
const WHITE  = '#ffffff'

const s = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#1e293b',
    paddingTop: 0,
    paddingBottom: 36,
    paddingHorizontal: 0,
    backgroundColor: WHITE,
  },

  // ── Header band ────────────────────────────────────────────────
  headerBand: {
    backgroundColor: NAVY,
    paddingHorizontal: 40,
    paddingTop: 28,
    paddingBottom: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  brandBlock: { flex: 1 },
  brandName: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 11,
    color: WHITE,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  brandDba: { fontSize: 8, color: '#94aabf', marginTop: 2 },
  brandContact: { fontSize: 7.5, color: '#7fa3c0', marginTop: 1 },
  titleBlock: { alignItems: 'flex-end' },
  docTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 26,
    color: WHITE,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  docSubtitle: {
    fontSize: 8,
    color: '#94aabf',
    letterSpacing: 2,
    marginTop: 3,
    textTransform: 'uppercase',
  },

  // ── Accent strip ───────────────────────────────────────────────
  accentStrip: { height: 4, backgroundColor: ACCENT },

  // ── Body padding ───────────────────────────────────────────────
  body: { paddingHorizontal: 40, paddingTop: 20 },

  // ── Meta row (date / PO# / status) ────────────────────────────
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 24,
    marginBottom: 18,
  },
  metaCell: { alignItems: 'flex-end' },
  metaLabel: { fontSize: 6.5, color: MUTED, letterSpacing: 1.5, textTransform: 'uppercase' },
  metaValue: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
    color: NAVY,
    marginTop: 1,
  },

  // ── Info panels (Bill To / Ship To / Vendor) ──────────────────
  panelRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  panel: {
    flex: 1,
    backgroundColor: SILVER,
    borderRadius: 3,
    padding: 10,
  },
  panelLabel: {
    fontSize: 6.5,
    fontFamily: 'Helvetica-Bold',
    color: ACCENT,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 6,
    borderBottom: `1pt solid ${RULE}`,
    paddingBottom: 3,
  },
  panelText: { fontSize: 8.5, color: '#1e293b', lineHeight: 1.5 },
  panelBold: { fontFamily: 'Helvetica-Bold', fontSize: 8.5, color: NAVY, lineHeight: 1.5 },
  panelMuted: { fontSize: 7.5, color: MUTED, marginTop: 1 },

  // ── Items table ────────────────────────────────────────────────
  tableWrap: { marginBottom: 14 },
  tableHead: {
    flexDirection: 'row',
    backgroundColor: NAVY,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 2,
  },
  thText: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 7,
    color: WHITE,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottom: `0.5pt solid ${RULE}`,
  },
  tableRowAlt: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottom: `0.5pt solid ${RULE}`,
    backgroundColor: '#f6f9fc',
  },
  tdText: { fontSize: 8.5, color: '#1e293b' },
  tdMuted: { fontSize: 7, color: MUTED, marginTop: 1 },

  colSku:   { width: 80 },
  colDesc:  { flex: 1 },
  colQty:   { width: 42, alignItems: 'center' },
  colPrice: { width: 66, alignItems: 'flex-end' },
  colTotal: { width: 72, alignItems: 'flex-end' },

  emptyRow: {
    flexDirection: 'row',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderBottom: `0.5pt solid ${RULE}`,
  },
  emptyCell: { fontSize: 8, color: '#cbd5e1' },

  // ── Bottom section ─────────────────────────────────────────────
  bottomRow: { flexDirection: 'row', gap: 12, marginTop: 6 },
  commentsPanel: {
    flex: 1,
    backgroundColor: SILVER,
    borderRadius: 3,
    padding: 10,
    minHeight: 80,
  },
  totalsPanel: { width: 210 },
  totalLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
    borderBottom: `0.5pt solid ${RULE}`,
  },
  totalLineGrand: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    backgroundColor: NAVY,
    paddingHorizontal: 8,
    borderRadius: 2,
    marginTop: 4,
  },
  totalLineLabel: { fontSize: 8, color: MUTED },
  totalLineValue: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: NAVY },
  grandLabel: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: WHITE },
  grandValue: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: WHITE },

  // ── Footer ─────────────────────────────────────────────────────
  footerBand: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: NAVY,
    paddingVertical: 8,
    paddingHorizontal: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: { fontSize: 7, color: '#7fa3c0' },
  footerBold: { fontSize: 7, color: WHITE, fontFamily: 'Helvetica-Bold' },
})

function fmt(n: number) {
  return `$${n.toFixed(2)}`
}

function addressLines(addr: Order['shipping_address']) {
  return [
    addr.address1,
    addr.address2 || null,
    `${addr.city}, ${addr.province} ${addr.zip}`,
    addr.country,
  ].filter(Boolean) as string[]
}

interface Props { order: Order; poForm: POForm }

export function POFormPDF({ order, poForm }: Props) {
  const vendor = order.order_items?.[0]?.vendor
  const items  = order.order_items ?? []
  const costSubtotal = items.reduce((s, i) => s + Number(i.cost_price) * i.quantity, 0)
  const handling = Number(poForm?.handling_fee ?? 0)
  const shipping  = Number(poForm?.shipping_fee ?? 0)
  const other     = Number(poForm?.other_fee ?? 0)
  const grandTotal = costSubtotal + handling + shipping + other

  const d = new Date(order.shopify_created_at)
  const dateStr = `${(d.getMonth() + 1).toString().padStart(2,'0')}/${d.getDate().toString().padStart(2,'0')}/${d.getFullYear()}`

  const EMPTY_ROWS = Math.max(0, 6 - items.length)
  const shipLines  = addressLines(order.shipping_address)

  return (
    <Document>
      <Page size="A4" style={s.page}>

        {/* ── Header ── */}
        <View style={s.headerBand}>
          <View style={s.brandBlock}>
            <Text style={s.brandName}>{COMPANY.name}</Text>
            <Text style={s.brandDba}>dba {COMPANY.dba}</Text>
            <Text style={s.brandContact}>{COMPANY.address1}  ·  {COMPANY.address2}</Text>
            <Text style={s.brandContact}>{COMPANY.phone}  ·  {COMPANY.email}</Text>
          </View>
          <View style={s.titleBlock}>
            <Text style={s.docTitle}>PURCHASE</Text>
            <Text style={s.docTitle}>ORDER</Text>
            <Text style={s.docSubtitle}>Dropship</Text>
          </View>
        </View>
        <View style={s.accentStrip} />

        <View style={s.body}>

          {/* ── Meta ── */}
          <View style={s.metaRow}>
            <View style={s.metaCell}>
              <Text style={s.metaLabel}>Date</Text>
              <Text style={s.metaValue}>{dateStr}</Text>
            </View>
            <View style={s.metaCell}>
              <Text style={s.metaLabel}>PO Number</Text>
              <Text style={s.metaValue}>{order.po_number}</Text>
            </View>
          </View>

          {/* ── Bill To / Vendor / Ship To ── */}
          <View style={s.panelRow}>
            {/* Bill To */}
            <View style={s.panel}>
              <Text style={s.panelLabel}>Bill To</Text>
              <Text style={s.panelBold}>{COMPANY.name}</Text>
              <Text style={s.panelText}>{COMPANY.address1}</Text>
              <Text style={s.panelText}>{COMPANY.address2}</Text>
            </View>

            {/* Vendor */}
            <View style={s.panel}>
              <Text style={s.panelLabel}>Vendor</Text>
              <Text style={s.panelBold}>{vendor?.name ?? '—'}</Text>
              {vendor?.address && <Text style={s.panelText}>{vendor.address}</Text>}
              {vendor?.account_number && (
                <Text style={s.panelMuted}>Account: {vendor.account_number}</Text>
              )}
            </View>

            {/* Ship To */}
            <View style={[s.panel, { backgroundColor: '#eaf2fb', borderLeft: `3pt solid ${ACCENT}` }]}>
              <Text style={s.panelLabel}>Customer Ship To</Text>
              <Text style={s.panelBold}>{order.shipping_address.name}</Text>
              {shipLines.map((line, i) => (
                <Text key={i} style={s.panelText}>{line}</Text>
              ))}
              {order.customer_phone && (
                <Text style={s.panelMuted}>{order.customer_phone}</Text>
              )}
            </View>
          </View>

          {/* ── Items Table ── */}
          <View style={s.tableWrap}>
            <View style={s.tableHead}>
              <Text style={[s.thText, s.colSku]}>Item Code</Text>
              <Text style={[s.thText, s.colDesc]}>Description</Text>
              <Text style={[s.thText, s.colQty, { textAlign: 'center' }]}>Qty</Text>
              <Text style={[s.thText, s.colPrice, { textAlign: 'right' }]}>Unit Cost</Text>
              <Text style={[s.thText, s.colTotal, { textAlign: 'right' }]}>Total</Text>
            </View>

            {items.map((item, i) => (
              <View key={item.id} style={i % 2 === 0 ? s.tableRow : s.tableRowAlt}>
                <View style={s.colSku}>
                  <Text style={s.tdText}>{item.sku || '—'}</Text>
                </View>
                <View style={s.colDesc}>
                  <Text style={s.tdText}>{item.name}</Text>
                  {item.variant_title && (
                    <Text style={s.tdMuted}>{item.variant_title}</Text>
                  )}
                </View>
                <View style={s.colQty}>
                  <Text style={[s.tdText, { textAlign: 'center' }]}>{item.quantity}</Text>
                </View>
                <View style={s.colPrice}>
                  <Text style={[s.tdText, { textAlign: 'right' }]}>{fmt(Number(item.cost_price))}</Text>
                </View>
                <View style={s.colTotal}>
                  <Text style={[s.tdText, { fontFamily: 'Helvetica-Bold', textAlign: 'right' }]}>
                    {fmt(Number(item.cost_price) * item.quantity)}
                  </Text>
                </View>
              </View>
            ))}

            {Array.from({ length: EMPTY_ROWS }).map((_, i) => (
              <View key={`e${i}`} style={s.emptyRow}>
                <Text style={[s.emptyCell, s.colSku]}> </Text>
                <Text style={[s.emptyCell, s.colDesc]}> </Text>
                <Text style={[s.emptyCell, s.colQty]}> </Text>
                <Text style={[s.emptyCell, s.colPrice]}> </Text>
                <Text style={[s.emptyCell, s.colTotal]}> </Text>
              </View>
            ))}
          </View>

          {/* ── Comments + Totals ── */}
          <View style={s.bottomRow}>
            {/* Comments */}
            <View style={s.commentsPanel}>
              <Text style={s.panelLabel}>Comments / Special Instructions</Text>
              <Text style={[s.panelText, { lineHeight: 1.6 }]}>
                {poForm?.comments ?? 'DROPSHIP ORDER – Please ship directly to the customer address listed above.'}
              </Text>
            </View>

            {/* Totals */}
            <View style={s.totalsPanel}>
              {[
                ['Subtotal',    fmt(costSubtotal)],
                ['Handling',    fmt(handling)],
                ['Shipping',    fmt(shipping)],
                ['Other',       fmt(other)],
              ].map(([label, val]) => (
                <View key={label} style={s.totalLine}>
                  <Text style={s.totalLineLabel}>{label}</Text>
                  <Text style={s.totalLineValue}>{val}</Text>
                </View>
              ))}
              <View style={s.totalLineGrand}>
                <Text style={s.grandLabel}>TOTAL</Text>
                <Text style={s.grandValue}>{fmt(grandTotal)}</Text>
              </View>
            </View>
          </View>

        </View>

        {/* ── Footer ── */}
        <View style={s.footerBand} fixed>
          <Text style={s.footerText}>
            {COMPANY.name}  ·  {COMPANY.email}  ·  {COMPANY.phone}
          </Text>
          <Text style={s.footerBold}>{order.po_number}</Text>
          <Text style={s.footerText}>
            Generated {dateStr}
          </Text>
        </View>

      </Page>
    </Document>
  )
}
