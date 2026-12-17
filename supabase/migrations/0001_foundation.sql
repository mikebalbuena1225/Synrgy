-- SYNRGY platform foundation (proposal; do not execute against production without review)
-- Requires Supabase auth.users and pgcrypto UUID support.
create extension if not exists pgcrypto;

create type public.staff_role as enum ('owner','admin','technician');
create type public.service_tier as enum ('energy_checkup','performance_assessment','advanced_diagnostics','optimization_verification');
create type public.request_status as enum ('new','contacted','scheduled','closed');
create type public.assessment_status as enum ('draft','scheduled','in_progress','review','complete');
create type public.report_status as enum ('draft','review','published');

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table public.staff_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.staff_role not null,
  created_at timestamptz not null default now()
);
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);
create table public.customer_users (
  customer_id uuid not null references public.customers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (customer_id,user_id)
);
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  nickname text,
  address_line1 text,
  city text,
  region text,
  postal_code text,
  created_at timestamptz not null default now(),
  unique (id, customer_id)
);
create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id),
  property_id uuid references public.properties(id),
  tier public.service_tier not null,
  status public.request_status not null default 'new',
  notes text,
  created_at timestamptz not null default now()
);
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id),
  tier public.service_tier not null,
  status public.assessment_status not null default 'draft',
  assigned_to uuid references auth.users(id),
  scheduled_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id),
  title text not null,
  status public.report_status not null default 'draft',
  private_object_key text not null,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- Security-definer functions must not be user-editable. They read only trusted membership rows.
create function public.is_staff()
returns boolean language sql stable security definer
set search_path = '' as $$
  select exists (select 1 from public.staff_members s where s.user_id = (select auth.uid()))
$$;
create function public.owns_customer(target_customer uuid)
returns boolean language sql stable security definer
set search_path = '' as $$
  select exists (select 1 from public.customer_users cu
    where cu.customer_id = target_customer and cu.user_id = (select auth.uid()))
$$;
revoke all on function public.is_staff() from public;
revoke all on function public.owns_customer(uuid) from public;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.owns_customer(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.staff_members enable row level security;
alter table public.customers enable row level security;
alter table public.customer_users enable row level security;
alter table public.properties enable row level security;
alter table public.service_requests enable row level security;
alter table public.assessments enable row level security;
alter table public.reports enable row level security;

create policy "read own profile" on public.profiles for select to authenticated using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "read staff directory" on public.staff_members for select to authenticated using ((select public.is_staff()));
create policy "read customers" on public.customers for select to authenticated using ((select public.is_staff()) or (select public.owns_customer(id)));
create policy "read own customer links" on public.customer_users for select to authenticated using ((select public.is_staff()) or user_id = (select auth.uid()));
create policy "read properties" on public.properties for select to authenticated using ((select public.is_staff()) or (select public.owns_customer(customer_id)));
create policy "read requests" on public.service_requests for select to authenticated using ((select public.is_staff()) or (customer_id is not null and (select public.owns_customer(customer_id))));
create policy "read assessments" on public.assessments for select to authenticated using (
  (select public.is_staff()) or exists (
    select 1 from public.properties p where p.id = property_id and (select public.owns_customer(p.customer_id))
  )
);
create policy "read published reports" on public.reports for select to authenticated using (
  (select public.is_staff()) or (
    status = 'published' and exists (
      select 1 from public.assessments a join public.properties p on p.id = a.property_id
      where a.id = assessment_id and (select public.owns_customer(p.customer_id))
    )
  )
);
-- Deliberately no direct INSERT/UPDATE/DELETE policies yet.
-- Mutations must be designed and tested with trusted server actions and audit events.
-- Private storage authorization and signed download endpoints are separate and REQUIRED.
