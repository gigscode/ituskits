create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin', 'super_admin')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;
revoke all on table public.user_roles from public, anon, authenticated;
grant all on table public.user_roles to service_role;

insert into public.user_roles (user_id, role)
select id, 'user'
from auth.users
on conflict (user_id) do nothing;

create or replace function public.assign_default_user_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists auth_user_default_role_trigger on auth.users;
create trigger auth_user_default_role_trigger
after insert on auth.users
for each row execute function public.assign_default_user_role();

alter table public.anonymous_threads
  alter column token_hash drop not null;

alter table public.anonymous_threads
  add column user_id uuid references auth.users(id) on delete cascade;

alter table public.anonymous_threads
  add constraint anonymous_threads_access_owner_check
  check (
    (token_hash is not null and user_id is null)
    or (token_hash is null and user_id is not null)
  );

create index if not exists anonymous_threads_user_activity_idx
  on public.anonymous_threads (user_id, last_activity_at desc)
  where user_id is not null;

create extension if not exists pg_cron with schema pg_catalog;

select cron.unschedule(jobid)
from cron.job
where jobname = 'ituskits-delete-expired-threads';

select cron.schedule(
  'ituskits-delete-expired-threads',
  '0 * * * *',
  $$delete from public.anonymous_threads where expires_at <= now()$$
);
