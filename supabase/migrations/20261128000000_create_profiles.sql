-- One row per account: who they are (student, teacher or parent) and their details.
-- The login itself (username + password) is handled by Supabase Auth in auth.users.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('student', 'teacher', 'parent')),
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  first_name text not null check (char_length(first_name) between 1 and 50),
  last_name text not null check (char_length(last_name) between 1 and 50),
  grade text check (grade in (
    'Kindergarten',
    '1st Grade', '2nd Grade', '3rd Grade', '4th Grade', '5th Grade', '6th Grade',
    '7th Grade', '8th Grade', '9th Grade', '10th Grade', '11th Grade', '12th Grade',
    'College'
  )),
  created_at timestamptz not null default now()
);

-- Security rules: nobody can read or change profiles unless a rule below allows it.
alter table public.profiles enable row level security;

-- A logged-in person can read only their own profile.
create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- Profiles are created automatically when someone signs up (see the trigger below),
-- so there are no insert, update or delete rules for the website.

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role, username, first_name, last_name, grade)
  values (
    new.id,
    new.raw_user_meta_data ->> 'role',
    lower(new.raw_user_meta_data ->> 'username'),
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    nullif(new.raw_user_meta_data ->> 'grade', '')
  );
  return new;
end;
$$;

-- Only the trigger should run this function, not website visitors.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
