-- Year-End Flash Sale orders & UTM funnel tracking for /ai-animation
create table if not exists public.flash_sale_orders (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254),
  whatsapp text not null check (char_length(whatsapp) between 7 and 30),
  product_name text not null default 'AI Animation Starter',
  amount_ngn integer not null check (amount_ngn in (10000, 20000)),
  currency text not null default 'NGN',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'cancelled')),
  payment_provider text not null default 'paystack',
  bachs_session_id text unique,
  payment_reference text unique,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  referrer text,
  email_sent_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists flash_sale_orders_status_created_idx
  on public.flash_sale_orders (status, created_at desc);

create index if not exists flash_sale_orders_utm_source_idx
  on public.flash_sale_orders (utm_source, status);

create table if not exists public.flash_sale_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('page_view', 'cta_click', 'checkout_started', 'payment_completed')),
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  referrer text,
  order_id uuid references public.flash_sale_orders(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists flash_sale_events_type_source_idx
  on public.flash_sale_events (event_type, utm_source, created_at desc);

-- All reads/writes go through verified server actions, webhooks, and super_admin studio queries.
alter table public.flash_sale_orders enable row level security;
alter table public.flash_sale_events enable row level security;
alter table public.flash_sale_orders alter column payment_provider set default 'paystack';

grant select, insert, update on table public.flash_sale_orders to service_role;
grant select, insert on table public.flash_sale_events to service_role;

notify pgrst, 'reload schema';
