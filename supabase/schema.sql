-- ============================================================
-- SAMARTH.DEV PORTFOLIO — SUPABASE POSTGRES SCHEMA & RLS
-- Run this in Supabase SQL Editor (Project -> SQL Editor -> New Query)
-- ============================================================

-- 1. PROFILE SETTINGS
create table if not exists public.profile_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

-- 2. ENGINEERING ARTICLES
create table if not exists public.articles (
  id text primary key,
  tag text not null default 'engineering',
  read_time text not null default '5 min',
  date text not null,
  title text not null,
  excerpt text not null,
  summary text not null,
  points jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. CODE SNIPPETS
create table if not exists public.snippets (
  id text primary key,
  title text not null,
  lang text not null default 'javascript',
  code text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. PORTFOLIO PROJECTS (with multicolor domain accents)
create table if not exists public.projects (
  id text primary key,
  title text not null,
  category text not null default 'web',
  category_label text not null default 'Web App',
  color_hex text not null default '#3b82f6',
  description text not null,
  features jsonb not null default '[]'::jsonb,
  tech jsonb not null default '[]'::jsonb,
  code_sample text not null default '',
  live_url text not null default '',
  github_url text not null default '',
  repo_slug text not null default '',
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. CONTACT MESSAGES (public insert, admin read/update/delete)
create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read')),
  created_at timestamptz not null default now()
);

-- 6. NEWSLETTER SUBSCRIBERS (public insert, admin read/delete)
create table if not exists public.subscribers (
  id bigint generated always as identity primary key,
  email text unique not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Public (anon): read portfolio content + submit contact/subscribe
-- Authenticated Admin: full CRUD across all tables
-- ============================================================
alter table public.profile_settings enable row level security;
alter table public.articles enable row level security;
alter table public.snippets enable row level security;
alter table public.projects enable row level security;
alter table public.contact_messages enable row level security;
alter table public.subscribers enable row level security;

-- Explicit schema & table grants for Supabase Data API
grant usage on schema public to anon, authenticated;
grant select on public.profile_settings, public.articles, public.snippets, public.projects to anon, authenticated;
grant insert on public.contact_messages, public.subscribers to anon, authenticated;
grant all on public.profile_settings, public.articles, public.snippets, public.projects, public.contact_messages, public.subscribers to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Public read access for portfolio tables
drop policy if exists "Public read profile_settings" on public.profile_settings;
create policy "Public read profile_settings" on public.profile_settings
  for select to anon, authenticated using (true);

drop policy if exists "Public read articles" on public.articles;
create policy "Public read articles" on public.articles
  for select to anon, authenticated using (true);

drop policy if exists "Public read snippets" on public.snippets;
create policy "Public read snippets" on public.snippets
  for select to anon, authenticated using (true);

drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects" on public.projects
  for select to anon, authenticated using (true);

-- Public insert access for contact form & newsletter (non-empty validation)
drop policy if exists "Public insert contact_messages" on public.contact_messages;
create policy "Public insert contact_messages" on public.contact_messages
  for insert to anon, authenticated
  with check (
    char_length(trim(name)) > 0
    and char_length(trim(email)) > 2
    and char_length(trim(message)) > 0
  );

drop policy if exists "Public insert subscribers" on public.subscribers;
create policy "Public insert subscribers" on public.subscribers
  for insert to anon, authenticated
  with check (char_length(trim(email)) > 2);

-- Authenticated admin management policies (split by command to avoid multiple permissive SELECT policies)
drop policy if exists "Admin manage profile_settings" on public.profile_settings;
drop policy if exists "Admin insert profile_settings" on public.profile_settings;
drop policy if exists "Admin update profile_settings" on public.profile_settings;
drop policy if exists "Admin delete profile_settings" on public.profile_settings;
create policy "Admin insert profile_settings" on public.profile_settings for insert to authenticated with check (true);
create policy "Admin update profile_settings" on public.profile_settings for update to authenticated using (true) with check (true);
create policy "Admin delete profile_settings" on public.profile_settings for delete to authenticated using (true);

drop policy if exists "Admin manage articles" on public.articles;
drop policy if exists "Admin insert articles" on public.articles;
drop policy if exists "Admin update articles" on public.articles;
drop policy if exists "Admin delete articles" on public.articles;
create policy "Admin insert articles" on public.articles for insert to authenticated with check (true);
create policy "Admin update articles" on public.articles for update to authenticated using (true) with check (true);
create policy "Admin delete articles" on public.articles for delete to authenticated using (true);

drop policy if exists "Admin manage snippets" on public.snippets;
drop policy if exists "Admin insert snippets" on public.snippets;
drop policy if exists "Admin update snippets" on public.snippets;
drop policy if exists "Admin delete snippets" on public.snippets;
create policy "Admin insert snippets" on public.snippets for insert to authenticated with check (true);
create policy "Admin update snippets" on public.snippets for update to authenticated using (true) with check (true);
create policy "Admin delete snippets" on public.snippets for delete to authenticated using (true);

drop policy if exists "Admin manage projects" on public.projects;
drop policy if exists "Admin insert projects" on public.projects;
drop policy if exists "Admin update projects" on public.projects;
drop policy if exists "Admin delete projects" on public.projects;
create policy "Admin insert projects" on public.projects for insert to authenticated with check (true);
create policy "Admin update projects" on public.projects for update to authenticated using (true) with check (true);
create policy "Admin delete projects" on public.projects for delete to authenticated using (true);

drop policy if exists "Admin manage contact_messages" on public.contact_messages;
drop policy if exists "Admin read contact_messages" on public.contact_messages;
drop policy if exists "Admin update contact_messages" on public.contact_messages;
drop policy if exists "Admin delete contact_messages" on public.contact_messages;
create policy "Admin read contact_messages" on public.contact_messages for select to authenticated using (true);
create policy "Admin update contact_messages" on public.contact_messages for update to authenticated using (true) with check (true);
create policy "Admin delete contact_messages" on public.contact_messages for delete to authenticated using (true);

drop policy if exists "Admin manage subscribers" on public.subscribers;
drop policy if exists "Admin read subscribers" on public.subscribers;
drop policy if exists "Admin delete subscribers" on public.subscribers;
create policy "Admin read subscribers" on public.subscribers for select to authenticated using (true);
create policy "Admin delete subscribers" on public.subscribers for delete to authenticated using (true);
