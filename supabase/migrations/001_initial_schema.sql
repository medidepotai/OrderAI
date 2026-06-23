-- Vendors / Tedarikçiler
create table vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  address text,
  account_number text,
  created_at timestamptz default now()
);

-- Orders
create table orders (
  id uuid primary key default gen_random_uuid(),
  shopify_order_id text unique not null,
  shopify_order_number text not null,
  po_number text not null,
  customer_name text not null,
  customer_email text,
  customer_phone text,
  shipping_address jsonb not null,
  subtotal_price numeric(10,2) not null default 0,
  shipping_price numeric(10,2) not null default 0,
  total_price numeric(10,2) not null default 0,
  status text not null default 'pending'
    check (status in (
      'pending',
      'vendor_contacted',
      'customer_confirmed',
      'po_ready',
      'po_sent',
      'tracking_requested',
      'completed'
    )),
  clickup_task_id text,
  po_sent_at timestamptz,
  shopify_created_at timestamptz not null,
  created_at timestamptz default now()
);

-- Order Items
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  vendor_id uuid references vendors(id) on delete set null,
  shopify_line_item_id text not null,
  sku text not null default '',
  name text not null,
  variant_title text,
  quantity int not null default 1,
  unit_price numeric(10,2) not null default 0,
  cost_price numeric(10,2) not null default 0,
  created_at timestamptz default now()
);

-- PO Forms
create table po_forms (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  vendor_id uuid references vendors(id) on delete set null,
  handling_fee numeric(10,2) not null default 0,
  shipping_fee numeric(10,2) not null default 0,
  other_fee numeric(10,2) not null default 0,
  comments text not null default 'DROPSHIP ORDER - Please ship directly to customer address above.',
  status text not null default 'draft'
    check (status in ('draft','approved','sent')),
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz default now()
);

-- RLS Policies (sadece giriş yapmış kullanıcılar erişebilir)
alter table vendors enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table po_forms enable row level security;

create policy "Authenticated users can read vendors"   on vendors for select using (auth.role() = 'authenticated');
create policy "Authenticated users can insert vendors" on vendors for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update vendors" on vendors for update using (auth.role() = 'authenticated');
create policy "Authenticated users can delete vendors" on vendors for delete using (auth.role() = 'authenticated');

create policy "Authenticated users can read orders"   on orders for select using (auth.role() = 'authenticated');
create policy "Service role can insert orders"        on orders for insert with check (true);
create policy "Authenticated users can update orders" on orders for update using (auth.role() = 'authenticated');

create policy "Authenticated users can read order_items"   on order_items for select using (auth.role() = 'authenticated');
create policy "Service role can insert order_items"        on order_items for insert with check (true);
create policy "Authenticated users can update order_items" on order_items for update using (auth.role() = 'authenticated');

create policy "Authenticated users can read po_forms"   on po_forms for select using (auth.role() = 'authenticated');
create policy "Service role can insert po_forms"        on po_forms for insert with check (true);
create policy "Authenticated users can update po_forms" on po_forms for update using (auth.role() = 'authenticated');
