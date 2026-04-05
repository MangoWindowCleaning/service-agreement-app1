-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)

create table agreements (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  status text default 'pending' check (status in ('pending', 'approved')),
  version text default 'v1',
  customer_name text,
  phone text,
  address text,
  service_date text,
  arrival_window text,
  services jsonb default '[]',
  selected_plan text,
  base_price numeric default 0,
  discount numeric default 0,
  tax numeric default 0,
  total numeric default 0,
  signature_data text,
  approved_at timestamp with time zone,
  company_name text default '[Your Company Name]'
);

-- Allow public read/write (since there's no auth, we use the anon key)
-- In production you'd want row-level security, but for a solo operation this is fine
alter table agreements enable row level security;

create policy "Allow all operations" on agreements
  for all
  using (true)
  with check (true);
