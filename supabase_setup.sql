-- VERY BAD AWARDS 2027 — начальная схема базы данных Supabase
-- Вставь ВЕСЬ файл в Supabase → SQL Editor → New query → Run.
-- Скрипт создаёт таблицы, права доступа, начальные номинации и кандидатов.
-- ВАЖНО: этот SQL не содержит секретных ключей.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.nominations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  icon_key text not null default 'award',
  is_main boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  nomination_id uuid not null references public.nominations(id) on delete cascade,
  display_name text not null,
  candidate_type text not null default 'player'
    check (candidate_type in ('player','video','tournament','pair','team')),
  avatar_url text,
  video_url text,
  is_active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (nomination_id, display_name)
);

create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  voting_open boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id, voting_open)
values (1, false)
on conflict (id) do nothing;

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nomination_id uuid not null references public.nominations(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, nomination_id)
);
create index if not exists votes_nomination_idx on public.votes(nomination_id);
create index if not exists votes_candidate_idx on public.votes(candidate_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from public.admin_users a
    where a.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.validate_award_vote()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    if not exists (select 1 from public.site_settings s where s.id = 1 and s.voting_open = true) then
      raise exception 'Голосование сейчас закрыто';
    end if;
    if not exists (
      select 1 from public.candidates c
      join public.nominations n on n.id = c.nomination_id
      where c.id = new.candidate_id
        and c.nomination_id = new.nomination_id
        and c.is_active = true
        and n.is_active = true
    ) then
      raise exception 'Кандидат не относится к этой активной номинации';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists validate_award_vote_trigger on public.votes;
create trigger validate_award_vote_trigger
before insert or update on public.votes
for each row execute function public.validate_award_vote();

alter table public.admin_users enable row level security;
alter table public.nominations enable row level security;
alter table public.candidates enable row level security;
alter table public.site_settings enable row level security;
alter table public.votes enable row level security;

revoke all on public.admin_users, public.nominations, public.candidates, public.site_settings, public.votes from anon, authenticated;
grant select on public.nominations, public.candidates, public.site_settings to anon, authenticated;
grant select on public.admin_users to authenticated;
grant insert, update, delete on public.nominations, public.candidates, public.site_settings to authenticated;
grant select, insert, update, delete on public.votes to authenticated;

-- Remove policies first so this setup can be safely re-run.
drop policy if exists "admins can read own admin row" on public.admin_users;
drop policy if exists "public can read active nominations and admins all" on public.nominations;
drop policy if exists "admins manage nominations" on public.nominations;
drop policy if exists "public can read active candidates and admins all" on public.candidates;
drop policy if exists "admins manage candidates" on public.candidates;
drop policy if exists "public can read site settings" on public.site_settings;
drop policy if exists "admins update site settings" on public.site_settings;
drop policy if exists "users read own votes admins read all" on public.votes;
drop policy if exists "users insert own vote while open" on public.votes;
drop policy if exists "users update own vote admins update all" on public.votes;
drop policy if exists "users delete own vote admins delete all" on public.votes;

create policy "admins can read own admin row"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

create policy "public can read active nominations and admins all"
on public.nominations for select to anon, authenticated
using (is_active = true or (select public.is_admin()));
create policy "admins manage nominations"
on public.nominations for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "public can read active candidates and admins all"
on public.candidates for select to anon, authenticated
using (is_active = true or (select public.is_admin()));
create policy "admins manage candidates"
on public.candidates for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "public can read site settings"
on public.site_settings for select to anon, authenticated
using (true);
create policy "admins update site settings"
on public.site_settings for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "users read own votes admins read all"
on public.votes for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "users insert own vote while open"
on public.votes for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.site_settings s where s.id = 1 and s.voting_open = true)
  and exists (
    select 1 from public.candidates c
    join public.nominations n on n.id = c.nomination_id
    where c.id = votes.candidate_id and c.nomination_id = votes.nomination_id
      and c.is_active = true and n.is_active = true
  )
);
create policy "users update own vote admins update all"
on public.votes for update to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()))
with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "users delete own vote admins delete all"
on public.votes for delete to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Storage: публичное чтение уже обеспечивается Public Bucket.
-- Загружать, заменять и удалять файлы смогут только пользователи из admin_users.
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

-- Initial nominations
insert into public.nominations (slug, title, description, icon_key, is_main, is_active, sort_order)
values
('genius-of-year', 'ГЕНИЙ ГОДА 2027', 'За интеллект, игровые решения и самые выдающиеся выступления в течение года.', 'crown', true, true, 1),
('highlight-of-year', 'ХАЙЛАЙТ ГОДА', 'За самый яркий и зрелищный игровой момент, который хочется пересматривать.', 'highlight', false, true, 2),
('nt-of-year', 'НТ ГОДА', 'За самый обидный момент, когда победа была почти в руках, но игрок проиграл ситуацию.', 'nt', false, true, 3),
('lowtab-of-year', 'ЛОУТАБ ГОДА', 'За игрока, который чаще всего оказывался в самом низу таблицы результатов.', 'lowtab', false, true, 4),
('instability-of-year', 'НЕСТАБИЛЬНОСТЬ ГОДА', 'За самые непредсказуемые результаты: от великолепной игры до полного провала.', 'unstable', false, true, 5),
('edit-of-year', 'ЭДИТ ГОДА', 'За лучший монтаж, самый стильный эдит и запоминающийся ролик по CS2.', 'edit', false, true, 6),
('awp-of-year', 'АВП ГОДА', 'За лучшую игру с AWP, точность и самые впечатляющие снайперские раунды.', 'awp', false, true, 7),
('ak47-of-year', 'АК-47 ГОДА', 'За лучшую игру с калашом, контроль стрельбы и красивые фраги.', 'ak', false, true, 8),
('deagle-of-year', 'ДИГЛ ГОДА', 'За самые эффектные выстрелы, хедшоты и красивые моменты с Desert Eagle.', 'deagle', false, true, 9),
('tournament-of-year', 'ТУРНИР ГОДА', 'За самый интересный, запоминающийся и значимый турнир года.', 'trophy', false, true, 10),
('breakthrough-of-year', 'ПРОРЫВ ГОДА', 'За игрока, который сильнее всех прогрессировал и неожиданно вышел на новый уровень.', 'rocket', false, true, 11),
('duo-of-year', 'ПАРА ГОДА', 'За самую сыгранную, эффективную и запоминающуюся пару игроков.', 'heart', false, true, 12)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  icon_key = excluded.icon_key,
  is_main = excluded.is_main,
  sort_order = excluded.sort_order,
  updated_at = now();

-- Initial candidates and the four existing Edit of the Year videos.
insert into public.candidates (nomination_id, display_name, candidate_type, avatar_url, video_url, is_active, sort_order)
select n.id, x.display_name, x.candidate_type, x.avatar_url, x.video_url, true, x.sort_order
from (values
('genius-of-year','Gh0ste1337','player',null::text,null::text,1),
('genius-of-year','Meloy','player',null,null,2),
('genius-of-year','царь','player',null,null,3),
('genius-of-year','faDICK','player','https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-photos/players/faDICK.jpg',null,4),
('genius-of-year','MateSh','player',null,null,5),
('genius-of-year','howmadeit','player',null,null,6),
('lowtab-of-year','Hotl','player',null,null,1),
('lowtab-of-year','faDICK','player','https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-photos/players/faDICK.jpg',null,2),
('lowtab-of-year','NEKKI4','player',null,null,3),
('lowtab-of-year','Meloy','player',null,null,4),
('lowtab-of-year','Ekoz','player',null,null,5),
('instability-of-year','Gh0ste1337','player',null,null,1),
('instability-of-year','царь','player',null,null,2),
('instability-of-year','faDICK','player','https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-photos/players/faDICK.jpg',null,3),
('instability-of-year','MateSh','player',null,null,4),
('edit-of-year','ЭДИТ #1','video',null,'https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-videos1/edits/0520%20%281%29.mp4',1),
('edit-of-year','ЭДИТ #2','video',null,'https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-videos1/edits/0527%282%29.mp4',2),
('edit-of-year','ЭДИТ #3','video',null,'https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-videos1/edits/0826%20%281%29.mp4',3),
('edit-of-year','ЭДИТ #4','video',null,'https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-videos1/edits/0920%281%29.mp4',4),
('awp-of-year','Gh0ste1337','player',null,null,1),
('awp-of-year','howmadeit','player',null,null,2),
('awp-of-year','ЦАРЬ','player',null,null,3),
('ak47-of-year','ЦАРЬ','player',null,null,1),
('ak47-of-year','howmadeit','player',null,null,2),
('ak47-of-year','MateSh','player',null,null,3),
('ak47-of-year','hotl','player',null,null,4),
('deagle-of-year','Meloy','player',null,null,1),
('deagle-of-year','faDICK','player','https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-photos/players/faDICK.jpg',null,2),
('deagle-of-year','MateSh','player',null,null,3),
('tournament-of-year','Astryx CUP','tournament',null,null,1),
('tournament-of-year','ARXMAJOR','tournament',null,null,2),
('tournament-of-year','SVINIE-KOPITOCHKI-MAJOR','tournament',null,null,3),
('breakthrough-of-year','Meloy','player',null,null,1),
('breakthrough-of-year','Ekoz','player',null,null,2),
('breakthrough-of-year','царь','player',null,null,3),
('breakthrough-of-year','Hotl','player',null,null,4),
('breakthrough-of-year','NEKKI4','player',null,null,5),
('duo-of-year','АЛИСА + faDICK','pair',null,null,1),
('duo-of-year','АЛИСА + Meloy','pair',null,null,2),
('duo-of-year','АЛИСА + howmadeit','pair',null,null,3)
) as x(slug, display_name, candidate_type, avatar_url, video_url, sort_order)
join public.nominations n on n.slug = x.slug
on conflict (nomination_id, display_name) do update set
  candidate_type = excluded.candidate_type,
  avatar_url = coalesce(excluded.avatar_url, public.candidates.avatar_url),
  video_url = coalesce(excluded.video_url, public.candidates.video_url),
  sort_order = excluded.sort_order,
  updated_at = now();

-- После создания пользователя администратора добавь его UUID отдельным SQL из файла ADD_FIRST_ADMIN.sql.
