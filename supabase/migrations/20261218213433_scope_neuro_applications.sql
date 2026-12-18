create table public.scope_neuro_applications (
  id uuid primary key default gen_random_uuid(),
  submitted_at timestamptz not null default now(),
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  background text not null check (char_length(trim(background)) between 1 and 600),
  interests text not null check (char_length(trim(interests)) between 1 and 2000),
  availability text not null check (char_length(trim(availability)) between 1 and 160),
  work_url text check (char_length(work_url) <= 1024 and work_url ~* '^https?://')
);

alter table public.scope_neuro_applications enable row level security;
revoke all on public.scope_neuro_applications from public, anon, authenticated, service_role;
grant insert on public.scope_neuro_applications to service_role;
