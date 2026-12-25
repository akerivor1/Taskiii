-- Run once in Supabase: SQL Editor -> New query -> Run.
create table if not exists public.tasks (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) <= 500),
  done boolean not null default false,
  created_at bigint not null,
  due text not null default '',
  category text not null default '' check (char_length(category) <= 100),
  color text not null default '#ffffff' check (char_length(color) <= 20)
);

create index if not exists tasks_user_id on public.tasks (user_id);

-- Row Level Security: every account reaches its own rows and nothing else.
alter table public.tasks enable row level security;

drop policy if exists "own tasks" on public.tasks;
create policy "own tasks" on public.tasks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.tasks from anon;
grant select, insert, update, delete on public.tasks to authenticated;

-- When the task is planned, as local "YYYY-MM-DDTHH:mm", or '' when it is not.
alter table public.tasks add column if not exists scheduled text not null default '';

-- When the task was marked done, in milliseconds, or 0 when open or unknown.
alter table public.tasks add column if not exists completed_at bigint not null default 0;
