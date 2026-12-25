-- Run in Supabase after tasks.sql. Safe to run again.
create table if not exists public.notification_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  before_task boolean not null default true,
  minutes_before int not null default 15 check (minutes_before between 0 and 1440),
  deadline boolean not null default false,
  deadline_time text not null default '18:00',
  morning boolean not null default false,
  morning_time text not null default '08:00',
  timezone text not null default 'Asia/Jerusalem',
  lang text not null default 'he'
);

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  p256dh text not null,
  auth text not null
);

-- Server only: the sending keys, and what was already sent.
create table if not exists public.push_keys (
  id int primary key check (id = 1),
  public_key text,
  private_key text,
  cron_secret text not null default gen_random_uuid()::text
);
insert into public.push_keys (id) values (1) on conflict do nothing;

create table if not exists public.sent_reminders (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.notification_settings enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.push_keys enable row level security;
alter table public.sent_reminders enable row level security;

drop policy if exists "own settings" on public.notification_settings;
create policy "own settings" on public.notification_settings for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own subscriptions" on public.push_subscriptions;
create policy "own subscriptions" on public.push_subscriptions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.notification_settings, public.push_subscriptions, public.push_keys, public.sent_reminders from anon;
revoke all on public.push_keys, public.sent_reminders from authenticated;
grant select, insert, update, delete on public.notification_settings, public.push_subscriptions to authenticated;
grant select, insert, update, delete on
  public.notification_settings, public.push_subscriptions, public.push_keys, public.sent_reminders, public.tasks
  to service_role;
