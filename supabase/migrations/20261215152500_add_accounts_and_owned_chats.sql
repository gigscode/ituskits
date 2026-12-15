create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin', 'super_admin')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;
revoke all on table public.user_roles from public, anon, authenticated;
revoke insert, update, delete, truncate, references, trigger on table public.user_roles from service_role;
grant select on table public.user_roles to service_role;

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
  add column if not exists user_id uuid;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.anonymous_threads'::regclass
      and conname = 'anonymous_threads_user_id_fkey'
  ) then
    alter table public.anonymous_threads
      add constraint anonymous_threads_user_id_fkey
      foreign key (user_id) references auth.users(id) on delete cascade;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.anonymous_threads'::regclass
      and conname = 'anonymous_threads_access_owner_check'
  ) then
    alter table public.anonymous_threads
      add constraint anonymous_threads_access_owner_check
      check (
        (token_hash is not null and user_id is null)
        or (token_hash is null and user_id is not null)
      );
  end if;
end;
$$;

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

grant select, insert, update, delete on table public.anonymous_threads, public.anonymous_thread_messages to service_role;

notify pgrst, 'reload schema';
