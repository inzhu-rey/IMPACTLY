create extension if not exists "pgcrypto";

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organization text,
  description text,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending',
  created_at timestamptz default now()
);

create table public.evidence (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  file_path text not null,
  description text,
  created_at timestamptz default now()
);

create table public.impact_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  created_at timestamptz default now()
);

alter table public.teams enable row level security;
alter table public.activities enable row level security;
alter table public.evidence enable row level security;
alter table public.impact_reports enable row level security;

create policy "Users can view own teams"
on public.teams for select
using (auth.uid() = owner_id);

create policy "Users can create own teams"
on public.teams for insert
with check (auth.uid() = owner_id);

create policy "Users can view own activities"
on public.activities for select
using (auth.uid() = user_id);

create policy "Users can create own activities"
on public.activities for insert
with check (auth.uid() = user_id);

create policy "Users can view own evidence"
on public.evidence for select
using (auth.uid() = user_id);

create policy "Users can upload own evidence"
on public.evidence for insert
with check (auth.uid() = user_id);

create policy "Users can view own reports"
on public.impact_reports for select
using (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('evidence', 'evidence', false)
on conflict (id) do nothing;

create policy "Users can upload own evidence files"
on storage.objects for insert
with check (
  bucket_id = 'evidence'
  and auth.uid()::text = (storage.foldername(name))[1]
);create policy "Users can create own reports"
on public.impact_reports
for insert
with check (auth.uid() = user_id);