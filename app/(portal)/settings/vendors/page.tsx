import { createServerSupabaseClient } from '@/lib/supabase-server'
import VendorManager from '@/components/VendorManager'

export default async function VendorsPage() {
  const supabase = await createServerSupabaseClient()
  const { data: vendors } = await supabase
    .from('vendors')
    .select('*')
    .order('name')

  return (
    <div className="space-y-4 max-w-3xl">
      <h1 className="text-xl font-bold text-slate-800">Tedarikçiler</h1>
      <VendorManager initialVendors={vendors ?? []} />
    </div>
  )
}
