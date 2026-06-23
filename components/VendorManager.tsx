'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Building2, X } from 'lucide-react'
import type { Vendor } from '@/types'

interface Props { initialVendors: Vendor[] }

export default function VendorManager({ initialVendors }: Props) {
  const router = useRouter()
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', address: '', account_number: '' })

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch('/api/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (res.ok) {
      setVendors((prev) => [...prev, data])
      setForm({ name: '', email: '', address: '', account_number: '' })
      setShowForm(false)
    }
    setSaving(false)
    router.refresh()
  }

  return (
    <div className="space-y-4">
      <Button onClick={() => setShowForm((v) => !v)} size="sm" className="gap-1.5">
        <Plus size={14} /> Yeni Tedarikçi
      </Button>

      {showForm && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Tedarikçi Ekle</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>İsim *</Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Ki Mobility"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="orders@kimobility.com"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Adres</Label>
                  <Input
                    value={form.address}
                    onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                    placeholder="123 Main St, City, ST 00000"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Hesap Numarası</Label>
                  <Input
                    value={form.account_number}
                    onChange={(e) => setForm((f) => ({ ...f, account_number: e.target.value }))}
                    placeholder="ACC-12345"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? 'Kaydediliyor...' : 'Kaydet'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowForm(false)}
                >
                  İptal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {vendors.length === 0 && (
          <div className="text-center py-10 text-slate-400 bg-white rounded-lg border border-slate-200">
            <Building2 size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">Henüz tedarikçi eklenmedi</p>
          </div>
        )}
        {vendors.map((v) => (
          <Card key={v.id}>
            <CardContent className="py-3 px-4 flex items-start justify-between">
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-800 text-sm">{v.name}</p>
                {v.email && <p className="text-xs text-slate-400">{v.email}</p>}
                {v.address && <p className="text-xs text-slate-400">{v.address}</p>}
                {v.account_number && (
                  <p className="text-xs text-slate-500 font-mono">Hesap: {v.account_number}</p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
