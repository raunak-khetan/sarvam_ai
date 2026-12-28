create table if not exists public.learner_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nickname text check (nickname is null or char_length(nickname) <= 30),
  learning_language text not null check (learning_language in ('gu-IN', 'hi-IN', 'bn-IN', 'kn-IN', 'ml-IN', 'mr-IN', 'od-IN', 'pa-IN', 'ta-IN', 'te-IN', 'en-IN')),
  support_language text not null check (support_language in ('en', 'hi')),
  learning_level text not null check (learning_level in ('beginner', 'understands')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.learner_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  progress jsonb not null default '{"completedStories":[],"passedChallenges":[],"completedLevels":[],"attempts":{}}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.learner_profiles enable row level security;
alter table public.learner_progress enable row level security;

create policy "Learners can read their own profile"
  on public.learner_profiles for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Learners can create their own profile"
  on public.learner_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Learners can update their own profile"
  on public.learner_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Learners can read their own progress"
  on public.learner_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Learners can create their own progress"
  on public.learner_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Learners can update their own progress"
  on public.learner_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update on public.learner_profiles to authenticated;
grant select, insert, update on public.learner_progress to authenticated;
