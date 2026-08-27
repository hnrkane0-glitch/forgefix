create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  plan text not null default 'free' check (plan in ('free','creator','pro')),
  credits integer not null default 10,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Untitled creation',
  mode text not null default 'Face transformation',
  status text not null default 'processing',
  source_file_name text,
  source_path text,
  output_path text,
  duration_seconds integer not null default 12,
  consent_confirmed boolean not null default false,
  ai_generated boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete set null,
  reporter_id uuid references auth.users(id) on delete set null,
  reason text not null,
  details text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.reports enable row level security;

drop policy if exists "profiles own row" on public.profiles;
create policy "profiles own row" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "projects own rows" on public.projects;
create policy "projects own rows" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "users can report" on public.reports;
create policy "users can report" on public.reports for insert with check (auth.uid() = reporter_id);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name','')); return new; end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

insert into storage.buckets (id, name, public) values ('media', 'media', false) on conflict (id) do nothing;

drop policy if exists "media own upload" on storage.objects;
create policy "media own upload" on storage.objects for insert to authenticated with check (bucket_id='media' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "media own read" on storage.objects;
create policy "media own read" on storage.objects for select to authenticated using (bucket_id='media' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "media own delete" on storage.objects;
create policy "media own delete" on storage.objects for delete to authenticated using (bucket_id='media' and (storage.foldername(name))[1] = auth.uid()::text);

create or replace function public.consume_credit(p_user_id uuid) returns boolean language plpgsql security definer set search_path = public as $$
declare ok boolean; begin if auth.uid() is null or auth.uid() <> p_user_id then return false; end if; update public.profiles set credits=credits-1 where id=p_user_id and credits>0 returning true into ok; return coalesce(ok,false); end; $$;
