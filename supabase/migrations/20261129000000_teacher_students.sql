-- Teachers can add students. Each student remembers which teacher added them.

alter table public.profiles
  add column teacher_id uuid references public.profiles (id) on delete set null;

create index profiles_teacher_id_idx on public.profiles (teacher_id);

-- Reading profiles: you can read your own, and a teacher can also read their students.
-- (One combined rule instead of two, which is faster for the database.)
drop policy "Users can read their own profile" on public.profiles;

create policy "Users can read their own profile and teachers their students"
  on public.profiles
  for select
  to authenticated
  using (
    (select auth.uid()) = id
    or teacher_id = (select auth.uid())
  );

-- Fill in the profile when an account is created.
-- teacher_id is only kept when the account is a student and it points to a real teacher.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_teacher_text text := new.raw_user_meta_data ->> 'teacher_id';
  requested_teacher uuid := null;
begin
  if new.raw_user_meta_data ->> 'role' = 'student'
    and requested_teacher_text ~ '^[0-9a-fA-F-]{36}$' then
    select p.id into requested_teacher
    from public.profiles p
    where p.id = requested_teacher_text::uuid
      and p.role = 'teacher';
  end if;

  insert into public.profiles (id, role, username, first_name, last_name, grade, teacher_id)
  values (
    new.id,
    new.raw_user_meta_data ->> 'role',
    lower(new.raw_user_meta_data ->> 'username'),
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    nullif(new.raw_user_meta_data ->> 'grade', ''),
    requested_teacher
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
