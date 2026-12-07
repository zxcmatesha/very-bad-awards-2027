-- VERY BAD AWARDS 2027 — update v2
-- Run this AFTER the original supabase_setup.sql. Do NOT rerun the original seed script.
-- Adds private email profiles and admin-only vote history. Passwords are never copied here.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

drop policy if exists "users and admins can read limited profile emails" on public.profiles;
create policy "users and admins can read limited profile emails"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

create or replace function public.sync_award_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, created_at, updated_at)
  values (new.id, new.email, coalesce(new.created_at, now()), now())
  on conflict (id) do update
    set email = excluded.email,
        updated_at = now();
  return new;
end;
$$;
revoke all on function public.sync_award_profile_from_auth() from public, anon, authenticated;

drop trigger if exists sync_award_profile_after_insert on auth.users;
create trigger sync_award_profile_after_insert
after insert on auth.users
for each row execute function public.sync_award_profile_from_auth();

drop trigger if exists sync_award_profile_after_email_update on auth.users;
create trigger sync_award_profile_after_email_update
after update of email on auth.users
for each row execute function public.sync_award_profile_from_auth();

-- Backfill the administrator account and any users who already registered.
insert into public.profiles (id, email, created_at, updated_at)
select id, email, coalesce(created_at, now()), now()
from auth.users
on conflict (id) do update
  set email = excluded.email,
      updated_at = now();

-- Enforce one vote per account in each nomination (idempotent).
create unique index if not exists votes_one_vote_per_user_nomination_idx
on public.votes (user_id, nomination_id);

-- An append-only audit log records vote creation, changes, and cancellations.
-- It stores email/name snapshots for administrators, but never stores passwords.
create table if not exists public.vote_history (
  id bigint generated always as identity primary key,
  source_vote_id uuid not null,
  action text not null check (action in ('cast', 'changed', 'cancelled')),
  user_id uuid not null,
  email text,
  nomination_id uuid,
  nomination_title text not null,
  candidate_id uuid,
  candidate_name text not null,
  previous_candidate_name text,
  created_at timestamptz not null default now()
);

alter table public.vote_history enable row level security;
revoke all on public.vote_history from anon, authenticated;
grant select on public.vote_history to authenticated;
drop policy if exists "admins can read vote history" on public.vote_history;
create policy "admins can read vote history"
on public.vote_history for select to authenticated
using ((select public.is_admin()));

create index if not exists vote_history_created_at_idx on public.vote_history (created_at desc);
create unique index if not exists vote_history_initial_cast_once_idx
on public.vote_history (source_vote_id) where action = 'cast';

create or replace function public.capture_award_vote_history()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_nomination_id uuid;
  v_candidate_id uuid;
  v_email text;
  v_nomination_title text;
  v_candidate_name text;
  v_previous_candidate_name text;
  v_action text;
  v_source_vote_id uuid;
begin
  if tg_op = 'DELETE' then
    v_user_id := old.user_id;
    v_nomination_id := old.nomination_id;
    v_candidate_id := old.candidate_id;
    v_source_vote_id := old.id;
    v_action := 'cancelled';
  elsif tg_op = 'UPDATE' then
    if old.user_id is not distinct from new.user_id
       and old.nomination_id is not distinct from new.nomination_id
       and old.candidate_id is not distinct from new.candidate_id then
      return new;
    end if;
    v_user_id := new.user_id;
    v_nomination_id := new.nomination_id;
    v_candidate_id := new.candidate_id;
    v_source_vote_id := new.id;
    v_action := 'changed';
    select c.display_name into v_previous_candidate_name
      from public.candidates c where c.id = old.candidate_id;
  else
    v_user_id := new.user_id;
    v_nomination_id := new.nomination_id;
    v_candidate_id := new.candidate_id;
    v_source_vote_id := new.id;
    v_action := 'cast';
  end if;

  select coalesce(p.email, u.email) into v_email
    from auth.users u
    left join public.profiles p on p.id = u.id
    where u.id = v_user_id;
  select n.title into v_nomination_title
    from public.nominations n where n.id = v_nomination_id;
  select c.display_name into v_candidate_name
    from public.candidates c where c.id = v_candidate_id;

  if v_nomination_title is null then v_nomination_title := 'Удалённая номинация'; end if;
  if v_candidate_name is null then v_candidate_name := 'Удалённый кандидат'; end if;

  insert into public.vote_history (
    source_vote_id, action, user_id, email, nomination_id, nomination_title,
    candidate_id, candidate_name, previous_candidate_name, created_at
  ) values (
    v_source_vote_id, v_action, v_user_id, v_email, v_nomination_id, v_nomination_title,
    v_candidate_id, v_candidate_name, v_previous_candidate_name, now()
  );

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.capture_award_vote_history() from public, anon, authenticated;

drop trigger if exists award_vote_history_after_insert on public.votes;
create trigger award_vote_history_after_insert
after insert on public.votes
for each row execute function public.capture_award_vote_history();

drop trigger if exists award_vote_history_after_update on public.votes;
create trigger award_vote_history_after_update
after update on public.votes
for each row execute function public.capture_award_vote_history();

drop trigger if exists award_vote_history_after_delete on public.votes;
create trigger award_vote_history_after_delete
after delete on public.votes
for each row execute function public.capture_award_vote_history();

-- Record any votes that existed before this migration, without duplicating them if rerun.
insert into public.vote_history (
  source_vote_id, action, user_id, email, nomination_id, nomination_title,
  candidate_id, candidate_name, previous_candidate_name, created_at
)
select
  v.id, 'cast', v.user_id, coalesce(p.email, u.email), v.nomination_id,
  coalesce(n.title, 'Удалённая номинация'), v.candidate_id,
  coalesce(c.display_name, 'Удалённый кандидат'), null, v.created_at
from public.votes v
left join auth.users u on u.id = v.user_id
left join public.profiles p on p.id = v.user_id
left join public.nominations n on n.id = v.nomination_id
left join public.candidates c on c.id = v.candidate_id
where not exists (
  select 1 from public.vote_history h
  where h.source_vote_id = v.id and h.action = 'cast'
);

-- This RPC exposes the audit log only to an authenticated admin.
drop function if exists public.admin_vote_history(integer, integer);
create function public.admin_vote_history(
  p_limit integer default 1000,
  p_offset integer default 0
)
returns table (
  event_id bigint,
  source_vote_id uuid,
  action text,
  user_id uuid,
  email text,
  nomination_id uuid,
  nomination_title text,
  candidate_id uuid,
  candidate_name text,
  previous_candidate_name text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not coalesce(public.is_admin(), false) then
    raise exception 'Только администратор может просматривать историю голосов'
      using errcode = '42501';
  end if;

  return query
  select
    h.id, h.source_vote_id, h.action, h.user_id, h.email,
    h.nomination_id, h.nomination_title, h.candidate_id,
    h.candidate_name, h.previous_candidate_name, h.created_at
  from public.vote_history h
  order by h.created_at desc, h.id desc
  limit greatest(1, least(coalesce(p_limit, 1000), 5000))
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;
revoke all on function public.admin_vote_history(integer, integer) from public, anon;
grant execute on function public.admin_vote_history(integer, integer) to authenticated;

-- Make sure authenticated admins can read the votes table through the existing RLS policy.
-- The original supabase_setup.sql already creates this policy. Recreate it safely here.
drop policy if exists "users read own votes admins read all" on public.votes;
create policy "users read own votes admins read all"
on public.votes for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Public visitors may read active nominations and candidates; writes remain admin-only.
-- Existing policies from the original setup are retained for these tables.

-- Public bucket reads do not allow uploads. Only admins in admin_users can write media.
drop policy if exists "award admins can list media" on storage.objects;
drop policy if exists "award admins can upload media" on storage.objects;
drop policy if exists "award admins can update media" on storage.objects;
drop policy if exists "award admins can delete media" on storage.objects;
create policy "award admins can list media"
on storage.objects for select to authenticated
using (bucket_id in ('nominee-photos', 'nominee-videos1') and (select public.is_admin()));
create policy "award admins can upload media"
on storage.objects for insert to authenticated
with check (bucket_id in ('nominee-photos', 'nominee-videos1') and (select public.is_admin()));
create policy "award admins can update media"
on storage.objects for update to authenticated
using (bucket_id in ('nominee-photos', 'nominee-videos1') and (select public.is_admin()))
with check (bucket_id in ('nominee-photos', 'nominee-videos1') and (select public.is_admin()));
create policy "award admins can delete media"
on storage.objects for delete to authenticated
using (bucket_id in ('nominee-photos', 'nominee-videos1') and (select public.is_admin()));

select 'VERY BAD AWARDS update v2 installed' as status;
