-- Anonymous threads & in-app replies for /ask and /studio
-- Retention policy: rolling 30 days from last_activity_at (delete expired threads via pg_cron or scheduled Edge Function).

create table if not exists public.anonymous_threads (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  topic text,
  reply_contact text,
  status text not null default 'new' check (status in ('new', 'replied', 'video_pick', 'closed')),
  created_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days')
);

create table if not exists public.anonymous_thread_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.anonymous_threads(id) on delete cascade,
  sender text not null check (sender in ('user', 'admin')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists anonymous_threads_expires_at_idx
  on public.anonymous_threads (expires_at);

create index if not exists anonymous_threads_status_activity_idx
  on public.anonymous_threads (status, last_activity_at desc);

create index if not exists anonymous_thread_messages_thread_created_idx
  on public.anonymous_thread_messages (thread_id, created_at asc);

create or replace function public.touch_anonymous_thread_activity()
returns trigger
language plpgsql
as $$
begin
  update public.anonymous_threads
  set last_activity_at = now(),
      expires_at = now() + interval '30 days'
  where id = new.thread_id;
  return new;
end;
$$;

drop trigger if exists anonymous_thread_messages_touch_trigger on public.anonymous_thread_messages;
create trigger anonymous_thread_messages_touch_trigger
after insert on public.anonymous_thread_messages
for each row execute function public.touch_anonymous_thread_activity();

-- Write-only / admin-verified access from the server (service role bypasses RLS).
alter table public.anonymous_threads enable row level security;
alter table public.anonymous_thread_messages enable row level security;
