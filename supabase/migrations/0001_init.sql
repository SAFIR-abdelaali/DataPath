-- DataPath initial schema. Content (modules, questions, cases) lives in the repo; these tables
-- store per-user state and reference content by stable text ids.

create extension if not exists pgcrypto;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)));
  insert into public.streaks (user_id) values (new.id);
  return new;
end;
$$;

-- ---------- progress ----------
create type public.module_status as enum ('not_started', 'in_progress', 'completed');

create table public.module_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  module_id text not null,
  status public.module_status not null default 'in_progress',
  progress_pct smallint not null default 0 check (progress_pct between 0 and 100),
  updated_at timestamptz not null default now(),
  primary key (user_id, module_id)
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mode text not null check (mode in ('learn', 'timed', 'drill', 'mixed', 'weak-spots', 'module')),
  track text check (track in ('foundations', 'data-scientist', 'data-engineer')),
  score integer not null default 0,
  max_score integer not null default 0,
  meta jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id, started_at desc);

create table public.question_responses (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null,
  selected jsonb not null,
  correct boolean not null,
  partial real not null default 0 check (partial between 0 and 1),
  time_ms integer,
  points integer not null default 0,
  created_at timestamptz not null default now()
);
create index question_responses_user_q_idx on public.question_responses (user_id, question_id);

create table public.case_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  case_id text not null,
  answers jsonb not null default '{}'::jsonb,
  self_scores jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'submitted')),
  updated_at timestamptz not null default now(),
  unique (user_id, case_id)
);

create table public.srs_cards (
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_id text not null,
  ease real not null default 2.5 check (ease >= 1.3),
  interval_days integer not null default 0,
  repetitions integer not null default 0,
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  primary key (user_id, item_id)
);
create index srs_cards_due_idx on public.srs_cards (user_id, due_at);

create table public.topic_mastery (
  user_id uuid not null references public.profiles (id) on delete cascade,
  tag text not null,
  rating real not null default 1000,
  attempts integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, tag)
);

create table public.bookmarks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_type text not null check (item_type in ('module', 'question', 'case', 'model')),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

create table public.streaks (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  current integer not null default 0,
  longest integer not null default 0,
  last_active date
);

create table public.content_flags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  item_id text not null,
  reason text not null check (reason in ('wrong-answer', 'unclear', 'typo', 'outdated', 'other')),
  note text check (char_length(note) <= 2000),
  created_at timestamptz not null default now()
);

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- row-level security ----------
alter table public.profiles enable row level security;
alter table public.module_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.question_responses enable row level security;
alter table public.case_submissions enable row level security;
alter table public.srs_cards enable row level security;
alter table public.topic_mastery enable row level security;
alter table public.bookmarks enable row level security;
alter table public.streaks enable row level security;
alter table public.content_flags enable row level security;

create policy "own profile" on public.profiles
  for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- One owner-only policy per user table.
do $$
declare t text;
begin
  foreach t in array array['module_progress','quiz_attempts','question_responses','case_submissions',
                           'srs_cards','topic_mastery','bookmarks','streaks']
  loop
    execute format(
      'create policy "own rows" on public.%I for all to authenticated
         using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Flags: signed-in users can file and read their own; moderation uses the service role.
create policy "insert own flags" on public.content_flags
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "read own flags" on public.content_flags
  for select to authenticated using (user_id = (select auth.uid()));

-- A response must belong to one of the user's own attempts.
create policy "response attempt ownership" on public.question_responses
  as restrictive for insert to authenticated
  with check (exists (select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())));
