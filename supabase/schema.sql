-- Run this SQL in your Supabase Project -> SQL Editor

create table if not exists portfolio_profile (
  id integer primary key default 1,
  name text not null,
  short_name text not null,
  title text not null,
  location text not null,
  email text not null,
  resume_path text not null,
  availability_text text not null,
  education_institution text not null,
  education_degree text not null,
  education_duration text not null,
  social_github text not null,
  social_linkedin text not null,
  social_leetcode text not null,
  social_codeforces text not null,
  hero_headline text not null,
  hero_intro text not null,
  hero_supporting text not null,
  about_paragraphs text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists portfolio_experiences (
  id text primary key,
  sort_order integer not null default 0,
  company text not null,
  monogram text not null,
  logo_url text,
  role text not null,
  kind text not null default 'work',
  duration text not null,
  location text not null,
  accent text not null default 'from-neutral-700 to-neutral-900',
  responsibilities text[] not null default '{}'
);

create table if not exists portfolio_projects (
  id text primary key,
  sort_order integer not null default 0,
  is_featured boolean not null default true,
  title text not null,
  subtitle text not null default '',
  description text not null,
  project_date text not null,
  date_label text not null,
  categories text[] not null default '{}',
  languages text[] not null default '{}',
  tech_stack text[] not null default '{}',
  features text[] not null default '{}',
  github_url text,
  live_url text,
  is_live boolean not null default false,
  accent text not null default 'blue'
);

create table if not exists portfolio_skill_categories (
  id text primary key,
  sort_order integer not null default 0,
  label text not null,
  skills text[] not null default '{}'
);

create table if not exists portfolio_achievements (
  id text primary key,
  sort_order integer not null default 0,
  platform text not null,
  metric text not null,
  badge text not null,
  highlights text[] not null default '{}',
  profile_url text,
  profile_label text
);

create table if not exists portfolio_custom_sections (
  id text primary key,
  sort_order integer not null default 0,
  eyebrow text not null,
  title text not null,
  description text not null default ''
);

create table if not exists portfolio_custom_section_items (
  id text primary key,
  section_id text not null references portfolio_custom_sections(id) on delete cascade,
  sort_order integer not null default 0,
  title text not null,
  subtitle text,
  badge text,
  description text not null default '',
  tags text[] not null default '{}',
  link_url text,
  link_label text
);

create table if not exists portfolio_section_custom_tabs (
  id text primary key,
  sort_order integer not null default 0,
  section_id text not null,
  label text not null
);

create table if not exists portfolio_section_custom_tab_items (
  id text primary key,
  tab_id text not null references portfolio_section_custom_tabs(id) on delete cascade,
  sort_order integer not null default 0,
  title text not null,
  subtitle text,
  badge text,
  description text not null default '',
  tags text[] not null default '{}',
  link_url text,
  link_label text
);

create table if not exists portfolio_settings (
  id integer primary key default 1,
  hidden_sections text[] not null default '{}',
  admin_secret_code text not null default 'saurabh-admin-2026'
);

alter table portfolio_settings
  add column if not exists admin_secret_code text not null default 'saurabh-admin-2026';

-- Lock down direct public/anon access; server routes use service_role key
alter table portfolio_profile enable row level security;
alter table portfolio_experiences enable row level security;
alter table portfolio_projects enable row level security;
alter table portfolio_skill_categories enable row level security;
alter table portfolio_achievements enable row level security;
alter table portfolio_custom_sections enable row level security;
alter table portfolio_custom_section_items enable row level security;
alter table portfolio_section_custom_tabs enable row level security;
alter table portfolio_section_custom_tab_items enable row level security;
alter table portfolio_settings enable row level security;
