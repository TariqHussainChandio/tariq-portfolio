-- Portfolio schema: content tables, admin-only writes, public reads of published rows.

-- ───────────── Admin membership ─────────────
-- Admin rights are tied to the auth user id (not email), so changing email keeps access.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "admins read self" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- ───────────── updated_at helper ─────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ───────────── Profile (single row) ─────────────
create table public.profile (
  id smallint primary key default 1 check (id = 1),
  full_name text not null default 'Tariq Hussain',
  headline text not null default '',
  bio text not null default '',
  location text,
  public_email text,
  avatar_path text,
  resume_path text,
  socials jsonb not null default '{}'::jsonb,   -- { "github": "...", "linkedin": "...", ... }
  updated_at timestamptz not null default now()
);
insert into public.profile (id) values (1);

-- ───────────── Projects ─────────────
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  summary text not null default '',
  body text not null default '',               -- markdown
  tech_stack text[] not null default '{}',
  cover_path text,
  gallery_paths text[] not null default '{}',
  repo_url text,
  live_url text,
  featured boolean not null default false,
  published boolean not null default false,
  sort_order int not null default 0,
  started_on date,
  finished_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_published_order_idx on public.projects (published, sort_order);

-- ───────────── Certificates ─────────────
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  issued_on date,
  expires_on date,
  credential_id text,
  credential_url text,
  file_path text,                               -- pdf or image in storage
  thumbnail_path text,
  description text not null default '',
  published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index certificates_published_order_idx on public.certificates (published, sort_order);

-- ───────────── Skills ─────────────
create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'General',
  level smallint check (level between 1 and 5),
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────────── Experience & education timeline ─────────────
create table public.timeline (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('work', 'education')),
  title text not null,                          -- role or degree
  organization text not null,
  location text,
  start_date date not null,
  end_date date,                                -- null = present
  description text not null default '',
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────────── Contact messages (written only by the edge function) ─────────────
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  subject text check (char_length(subject) <= 200),
  body text not null check (char_length(body) between 1 and 5000),
  ip_hash text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index messages_created_idx on public.messages (created_at desc);
create index messages_ip_recent_idx on public.messages (ip_hash, created_at);

-- ───────────── Triggers ─────────────
create trigger profile_updated before update on public.profile for each row execute function public.set_updated_at();
create trigger projects_updated before update on public.projects for each row execute function public.set_updated_at();
create trigger certificates_updated before update on public.certificates for each row execute function public.set_updated_at();
create trigger skills_updated before update on public.skills for each row execute function public.set_updated_at();
create trigger timeline_updated before update on public.timeline for each row execute function public.set_updated_at();

-- ───────────── RLS ─────────────
alter table public.profile enable row level security;
alter table public.projects enable row level security;
alter table public.certificates enable row level security;
alter table public.skills enable row level security;
alter table public.timeline enable row level security;
alter table public.messages enable row level security;

-- Profile: everyone reads, admin updates.
create policy "profile public read" on public.profile for select to anon, authenticated using (true);
create policy "profile admin update" on public.profile for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Content tables: public reads published rows, admin reads/writes all.
do $$
declare t text;
begin
  foreach t in array array['projects', 'certificates', 'skills', 'timeline'] loop
    execute format('create policy "%1$s public read" on public.%1$I for select to anon, authenticated using (published or (select public.is_admin()))', t);
    execute format('create policy "%1$s admin insert" on public.%1$I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "%1$s admin update" on public.%1$I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "%1$s admin delete" on public.%1$I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end $$;

-- Messages: admin only (inserts come from the edge function with the service role).
create policy "messages admin read" on public.messages for select to authenticated using ((select public.is_admin()));
create policy "messages admin update" on public.messages for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "messages admin delete" on public.messages for delete to authenticated using ((select public.is_admin()));

-- ───────────── Storage ─────────────
-- Public bucket: anyone can download by URL; only admin can upload/replace/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio', 'portfolio', true, 20971520,  -- 20 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf']
);

create policy "portfolio admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio' and (select public.is_admin()));
create policy "portfolio admin update" on storage.objects for update to authenticated
  using (bucket_id = 'portfolio' and (select public.is_admin()))
  with check (bucket_id = 'portfolio' and (select public.is_admin()));
create policy "portfolio admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and (select public.is_admin()));
-- Admin needs to list files in the dashboard UI; public reads go through public URLs.
create policy "portfolio admin select" on storage.objects for select to authenticated
  using (bucket_id = 'portfolio' and (select public.is_admin()));
